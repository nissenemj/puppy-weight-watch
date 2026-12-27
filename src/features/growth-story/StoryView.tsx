import {
  memo,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  useSyncExternalStore,
} from "react";
import { animate, motion } from "framer-motion";
import {
  ArrowRight,
  ChartSpline,
  Footprints,
  BookOpen,
  Check,
  ChevronLeft,
  ChevronRight,
  Columns2,
  Expand,
  ImageOff,
  Images,
  Minimize2,
  Pause,
  Play,
  Scale,
  ChevronsLeftRight,
} from "lucide-react";
import { Link } from "react-router-dom";
import { formatDay } from "@/features/annual-book/model";
import { usePuppyBookImage } from "@/hooks/usePuppyBookImage";
import {
  changeLabel,
  kgText,
  shortDate,
} from "@/features/weight-tracking/explorer";
import {
  buildStory,
  type StoryImage,
  type StoryInput,
  type Story,
  type Frame,
} from "./story";
import { StoryPlot } from "./StoryPlot";
import "./story.css";

const reduce = "(prefers-reduced-motion: reduce)";
function listen(fn: () => void) {
  const m = window.matchMedia(reduce);
  m.addEventListener("change", fn);
  return () => m.removeEventListener("change", fn);
}
function Picture({
  image,
  small = false,
}: {
  image: StoryImage;
  small?: boolean;
}) {
  if (image.kind === "private")
    return <SignedPicture image={image} small={small} />;
  return <Photo src={image.src} alt={small ? "" : image.alt} small={small} />;
}
function SignedPicture({
  image,
  small,
}: {
  image: StoryImage;
  small: boolean;
}) {
  const { signedUrl, isLoading } = usePuppyBookImage(image.src);
  if (isLoading)
    return <span className="gs-no-photo">{!small && "Kuva latautuu…"}</span>;
  return <Photo src={signedUrl} alt={small ? "" : image.alt} small={small} />;
}
function Photo({
  src,
  alt,
  small,
}: {
  src?: string;
  alt: string;
  small: boolean;
}) {
  const [failed, setFailed] = useState<string>();
  if (!src || src === failed)
    return (
      <span className="gs-no-photo">
        <ImageOff aria-hidden size={22} />
        {!small && "Kuva ei ole saatavilla"}
      </span>
    );
  return (
    <img
      src={src}
      draggable={false}
      referrerPolicy="no-referrer"
      alt={alt}
      loading={small ? "lazy" : "eager"}
      onError={() => setFailed(src)}
    />
  );
}

function title(f: Frame) {
  return f.moment?.title || "Punnituspäivä";
}
const pad = (i: number) => String(i).padStart(2, "0");
const days = (n: number) => (n === 1 ? "1 päivä" : n + " päivää");

const Thumb = memo(function Thumb({
  frame,
  i,
  current,
}: {
  frame: Frame;
  i: number;
  current: boolean;
}) {
  const element = useRef<HTMLButtonElement>(null);
  const [visible, setVisible] = useState(false);
  const image = frame.moment?.image;
  useEffect(() => {
    if (!image || !element.current) return;
    if (!window.IntersectionObserver) {
      setVisible(true);
      return;
    }
    const ob = new IntersectionObserver(
      ([entry]) => setVisible(entry.isIntersecting),
      { root: element.current.parentElement, rootMargin: "80px" },
    );
    ob.observe(element.current);
    return () => ob.disconnect();
  }, [image]);
  return (
    <button
      type="button"
      ref={element}
      data-item={i}
      tabIndex={current ? 0 : -1}
      aria-pressed={current}
      aria-label={`Hetki ${i + 1}, ${formatDay(frame.date)}, ${title(frame)}`}
    >
      {image ? (
        current || visible ? (
          <Picture image={image} small />
        ) : null
      ) : (
        <>
          {frame.moment?.observation ? (
            <Footprints size={17} aria-hidden />
          ) : frame.moment ? (
            <BookOpen size={17} aria-hidden />
          ) : (
            <Scale size={17} aria-hidden />
          )}
          <span>{shortDate(frame.date)}</span>
        </>
      )}
    </button>
  );
});
type Controls = {
  story: Story;
  index: number;
  choose: (n: number) => void;
  quiet: boolean;
};
function Film({ story, index, choose, quiet }: Controls) {
  const rail = useRef<HTMLDivElement>(null);
  const { frames } = story;
  useLayoutEffect(() => {
    const el = rail.current;
    if (!el) return;
    const it = el.children[index] as HTMLElement | undefined;
    if (!it) return;
    const target = Math.min(
      el.scrollWidth - el.clientWidth,
      Math.max(0, it.offsetLeft - (el.clientWidth - it.offsetWidth) / 2),
    );
    if (quiet || Math.abs(el.scrollLeft - target) > el.clientWidth) {
      el.scrollLeft = target;
      return;
    }
    const motion = animate(el.scrollLeft, target, {
      duration: 0.19,
      ease: "easeOut",
      onUpdate: (x) => {
        el.scrollLeft = x;
      },
    });
    return () => motion.stop();
  }, [index, quiet]);
  return (
    <div className="gs-film" role="group" aria-label="Tarinan hetket">
      <button
        type="button"
        className="gs-round"
        aria-label="Edellinen hetki"
        disabled={index <= 0}
        onClick={() => choose(index - 1)}
      >
        <ChevronLeft aria-hidden />
      </button>
      <div
        ref={rail}
        className="gs-rail"
        onClick={(e) => {
          const btn = (e.target as HTMLElement).closest("button");
          if (btn) choose(Number(btn.dataset.item));
        }}
        onKeyDown={(e) => {
          const next =
            e.key === "ArrowLeft"
              ? index - 1
              : e.key === "ArrowRight"
                ? index + 1
                : e.key === "Home"
                  ? 0
                  : e.key === "End"
                    ? frames.length - 1
                    : -1;
          if (next >= 0 && next < frames.length) {
            e.preventDefault();
            choose(next);
            (rail.current?.children[next] as HTMLElement)?.focus({
              preventScroll: true,
            });
          }
        }}
      >
        {frames.map((frame, i) => (
          <Thumb key={frame.id} i={i} frame={frame} current={i === index} />
        ))}
      </div>
      <button
        type="button"
        className="gs-round"
        aria-label="Seuraava hetki"
        disabled={index >= frames.length - 1}
        onClick={() => choose(index + 1)}
      >
        <ChevronRight aria-hidden />
      </button>
    </div>
  );
}

function MomentPhoto({
  story,
  index,
  choose,
  quiet,
  playing,
  toggle,
  stop,
}: Controls & { playing: boolean; toggle: () => void; stop: () => void }) {
  const frame = story.frames[index];
  const [fullId, setFull] = useState<string>();
  const full = fullId === frame.id;
  const touch = useRef<{ x: number; y: number; id: number } | null>(null);
  const photo = frame.photo;
  return (
    <div
      className={"gs-stage" + (full ? " gs-full" : "")}
      onPointerDown={(e) => {
        if (
          e.button !== 0 ||
          !e.isPrimary ||
          (e.target as Element).closest("button")
        )
          return;
        touch.current = { x: e.clientX, y: e.clientY, id: e.pointerId };
        e.currentTarget.setPointerCapture?.(e.pointerId);
      }}
      onPointerUp={(e) => {
        const start = touch.current;
        touch.current = null;
        if (!start || start.id !== e.pointerId) return;
        const dx = e.clientX - start.x,
          dy = e.clientY - start.y;
        if (Math.abs(dx) > 32 && Math.abs(dx) > Math.abs(dy) * 1.3)
          choose(index + (dx > 0 ? -1 : 1));
      }}
      onPointerCancel={() => {
        touch.current = null;
      }}
    >
      {photo?.image ? (
        <motion.div
          key={photo.id}
          className="gs-image"
          initial={quiet ? false : { opacity: 0.74 }}
          animate={{ opacity: 1 }}
          transition={{ duration: quiet ? 0 : 0.19 }}
        >
          <Picture image={photo.image} />
        </motion.div>
      ) : (
        <div className="gs-paper" aria-hidden>
          {frame.moment?.observation ? (
            <Footprints />
          ) : frame.moment ? (
            <BookOpen />
          ) : (
            <Scale />
          )}
        </div>
      )}
      <div className="gs-toolbar">
        {!quiet && story.frames.length > 1 && (
          <button
            type="button"
            className="gs-play"
            onClick={toggle}
            aria-label={playing ? "Keskeytä tarina" : "Toista tarina"}
          >
            {playing ? (
              <Pause size={17} fill="currentColor" aria-hidden />
            ) : (
              <Play size={16} fill="currentColor" aria-hidden />
            )}
            {playing ? "Tauko" : "Toista"}
          </button>
        )}
        {photo?.image && (
          <button
            type="button"
            aria-label={full ? "Rajaa kuva" : "Näytä koko kuva"}
            onClick={() => {
              stop();
              setFull(full ? undefined : frame.id);
            }}
          >
            {full ? (
              <Minimize2 size={19} aria-hidden />
            ) : (
              <Expand size={18} aria-hidden />
            )}
          </button>
        )}
      </div>
      {!full && (
        <div className="gs-overlay">
          <div>
            <time dateTime={frame.date}>{formatDay(frame.date)}</time>
            {frame.moment?.added && " · Lisäyspäivä"}
            {frame.age != null && (
              <span>
                {" "}
                · {Math.floor(frame.age / 7)} vko{" "}
                {frame.age % 7 ? (frame.age % 7) + " pv" : ""}
              </span>
            )}
          </div>
          <h3>
            {title(frame).length > 45
              ? frame.moment?.image
                ? "Kuvahetki"
                : "Kirjan muisto"
              : title(frame)}
          </h3>
          {photo && photo.date !== frame.date && (
            <span className="gs-earlier">Kuva {formatDay(photo.date)}</span>
          )}
        </div>
      )}
    </div>
  );
}

function Reveal({ pair }: { pair: [Frame, Frame] }) {
  const [split, setSplit] = useState(50);
  return (
    <div className="gs-reveal">
      <div className="gs-image">
        <Picture key={pair[1].id} image={pair[1].moment!.image!} />
      </div>
      <div
        className="gs-image"
        style={{ clipPath: `inset(0 ${100 - split}% 0 0)` }}
      >
        <Picture key={pair[0].id} image={pair[0].moment!.image!} />
      </div>
      <div className="gs-split" style={{ left: split + "%" }}>
        <ChevronsLeftRight size={20} aria-hidden />
      </div>
      <span>Silloin</span>
      <span>Nyt</span>
      <input
        type="range"
        min="0"
        max="100"
        step="1"
        value={split}
        aria-label="Pyyhkäise kuvien rajaa"
        aria-valuetext={`Aiempi kuva ${split} %, myöhempi kuva ${100 - split} %`}
        onChange={(e) => setSplit(Number(e.target.value))}
      />
    </div>
  );
}

function Weight({ frame, pair }: { frame: Frame; pair?: [Frame, Frame] }) {
  const { reading, previous, date } = frame;
  if (pair) {
    const [a, b] = pair;
    const first = a.reading?.date === a.date ? a.reading : null;
    const last = b.reading?.date === b.date ? b.reading : null;
    return (
      <div className="gs-readout">
        <div>
          <span>Kuvien välissä</span>
          <strong>{days(b.day - a.day)}</strong>
        </div>
        {first && last && (
          <div>
            <span>Painon muutos</span>
            <strong>{changeLabel(first.weight, last.weight)}</strong>
          </div>
        )}
      </div>
    );
  }
  return (
    <div className="gs-readout">
      {reading ? (
        <div>
          <span>
            {reading.date === date ? "Punnittu" : "Edellinen punnitus"}{" "}
            {formatDay(reading.date)}
          </span>
          <strong>{kgText(reading.weight)}</strong>
        </div>
      ) : (
        <div>
          <span>{formatDay(date)}</span>
          <b>Ei vielä punnitusta</b>
        </div>
      )}
      {reading && previous && reading.date === date && (
        <div>
          <span>Edellisestä</span>
          <strong>{changeLabel(previous.weight, reading.weight)}</strong>
        </div>
      )}
    </div>
  );
}

function Reader({
  story,
  input,
  initialDate,
  observation,
  onDay,
}: {
  story: Story;
  input: StoryInput;
  initialDate?: string;
  observation?: string;
  onDay?: (d: string) => void;
}) {
  const { frames, pictures, points } = story;
  const quiet = useSyncExternalStore(
    listen,
    () => window.matchMedia(reduce).matches,
    () => true,
  );
  // Keep the moment in view if another device inserts an earlier observation.
  const [chosen, setChosen] = useState<string>();
  const initial = observation
    ? frames.find((f) => f.moment?.observation === observation)
    : frames.find((f) => f.date === initialDate);
  const index = Math.max(
    0,
    frames.findIndex((f) => f.id === (chosen ?? initial?.id ?? frames[0].id)),
  );
  const nextId = frames[index + 1]?.id;
  const [playing, setPlaying] = useState(false);
  const [positions, setPositions] = useState<[number, number] | null>(null);
  const pair: [Frame, Frame] | undefined = positions
    ? [pictures[positions[0]], pictures[positions[1]]]
    : undefined;
  const frame = frames[index];
  const last = frames.length - 1;
  const stop = () => setPlaying(false);
  const choose = (i: number) => {
    stop();
    setChosen(frames[Math.max(0, Math.min(last, i))].id);
  };
  useEffect(() => {
    if (!playing) return;
    if (quiet || index >= last) {
      setPlaying(false);
      return;
    }
    const hide = () => {
      if (document.hidden) setPlaying(false);
    };
    const id = window.setTimeout(() => setChosen(nextId), 4000);
    document.addEventListener("visibilitychange", hide);
    return () => {
      window.clearTimeout(id);
      document.removeEventListener("visibilitychange", hide);
    };
  }, [quiet, index, last, playing, nextId]);
  const toggle = () => {
    if (index === last) setChosen(frames[0].id);
    setPlaying(!playing);
  };
  const options = { story, index, quiet, choose };
  const photoPage = frame.moment?.page;
  const count = pad(index + 1) + " / " + pad(frames.length);
  const inlineObservation =
    !pair && !points.length && !!frame.moment?.observation;
  const caption = !pair && (
    <div className="gs-caption">
      <div className="gs-stamp">
        <time dateTime={frame.date}>{formatDay(frame.date)}</time>
        {frame.moment?.observation && (
          <small className="gs-observed">
            <Footprints size={15} aria-hidden /> Sosiaalistaminen
          </small>
        )}
        {frame.moment?.added ? (
          <small>Kuvan tai muiston lisäyspäivä</small>
        ) : null}
      </div>
      <div>
        {title(frame).length > 45 && frame.moment?.text && (
          <strong>{title(frame)}</strong>
        )}
        <p>
          {frame.moment?.text ||
            (frame.moment
              ? title(frame)
              : "Punnitus " + kgText(frame.reading!.weight))}
        </p>
        {onDay && frame.reading && (
          <button type="button" onClick={() => onDay(frame.reading!.date)}>
            <ChartSpline size={17} aria-hidden /> Näytä{" "}
            {formatDay(frame.reading.date)} käyrällä
          </button>
        )}
        {photoPage && input.demo && (
          <Link to={photoPage}>
            Avaa kirjan sivu <ArrowRight size={16} aria-hidden />
          </Link>
        )}
      </div>
    </div>
  );
  return (
    <>
      {observation && !initial && (
        <p role="status" className="gs-tip">
          Valittua havaintoa ei löytynyt tämän kirjan kasvutarinasta. Tarkista
          päiväkirja ja kirjan syntymäaika.
        </p>
      )}
      <div className="gs-album">
        {pair ? (
          <Reveal pair={pair} />
        ) : (
          <MomentPhoto
            {...options}
            playing={playing}
            toggle={toggle}
            stop={stop}
          />
        )}
        <div className="gs-panel">
          <div className="gs-plot-head">
            <span>{pair ? "Kuvavertailu" : "Hetki " + count}</span>
            {pictures.length >= 2 && (
              <button
                className="gs-compare"
                type="button"
                aria-pressed={!!pair}
                onClick={() => {
                  stop();
                  setPositions(pair ? null : [0, pictures.length - 1]);
                }}
              >
                {pair ? (
                  <Check size={16} aria-hidden />
                ) : (
                  <Columns2 size={16} aria-hidden />
                )}
                {pair ? "Palaa tarinaan" : "Silloin ja nyt"}
              </button>
            )}
          </div>
          {inlineObservation ? (
            <div aria-live={playing ? "off" : "polite"} aria-atomic="true">
              {caption}
            </div>
          ) : (
            <>
              <div
                className="gs-value"
                aria-live={playing ? "off" : "polite"}
                aria-atomic="true"
              >
                <span className="sr-only">
                  {!pair
                    ? formatDay(frame.date) + " " + title(frame)
                    : "Vertailu"}
                </span>
                {points.length || pair ? (
                  <Weight frame={frame} pair={pair} />
                ) : (
                  <div className="gs-without">
                    <h3>{title(frame)}</h3>
                    <span>{formatDay(frame.date)}</span>
                  </div>
                )}
              </div>
              {points.length > 0 ? (
                <>
                  <StoryPlot {...options} pair={pair} />
                  <div className="gs-key">
                    <span>Paino (kg)</span>
                    {pictures.length > 0 && <span>Kuvapäivä</span>}
                  </div>
                </>
              ) : (
                <p className="gs-first">
                  Ensimmäinen punnitus tuo kasvukäyrän kuvien rinnalle.
                </p>
              )}
            </>
          )}
        </div>
        {positions && pair ? (
          <div className="gs-picks">
            {positions.map((n, k) => {
              const label = k ? "Myöhempi kuva" : "Aiempi kuva";
              const shot = pair[k];
              return (
                <label key={k}>
                  <span>{label}</span>
                  <select
                    aria-label={label}
                    value={n}
                    onChange={(e) => {
                      const next = Number(e.target.value);
                      setPositions(
                        k ? [positions[0], next] : [next, positions[1]],
                      );
                    }}
                  >
                    {pictures.map(
                      (photo, j) =>
                        (k ? j > positions[0] : j < positions[1]) && (
                          <option key={photo.id} value={j}>
                            {formatDay(photo.date)}
                            {(pictures[j - 1]?.date === photo.date ||
                              pictures[j + 1]?.date === photo.date) &&
                              " · " + (j + 1)}
                          </option>
                        ),
                    )}
                  </select>
                  <span>
                    {shot.reading?.date === shot.date
                      ? kgText(shot.reading.weight)
                      : "Ei punnitusta kuvapäivänä"}
                  </span>
                </label>
              );
            })}
          </div>
        ) : (
          frames.length > 1 && <Film {...options} />
        )}
      </div>
      {pair ? (
        <p className="gs-tip">
          Vedä kuvien välistä rajaa. Paino näkyy, jos koira punnittiin kuvan
          päivänä.
        </p>
      ) : (
        <>
          {!inlineObservation && caption}
          {frames.length > 1 && (
            <p className="gs-tip">
              {points.length
                ? "Kosketa käyrää tai pyyhkäise kuvaa."
                : "Selaa hetkiä pyyhkäisemällä kuvaa."}{" "}
              {points.length > 0 &&
                pictures.length > 0 &&
                "Kuvapäivän kohdalla näkyy viimeisin siihen mennessä mitattu paino."}
            </p>
          )}
        </>
      )}
    </>
  );
}

export function StoryView({
  input,
  initialDate,
  observation,
  onDay,
}: {
  input: StoryInput;
  initialDate?: string;
  observation?: string;
  onDay?: (d: string) => void;
}) {
  const story = useMemo(() => buildStory(input), [input]);
  return (
    <section aria-label="Kasvutarina" className="gs-view">
      {story.frames.length > 0 ? (
        <Reader
          key={(observation ?? initialDate ?? "") + "-" + story.pictures.length}
          observation={observation}
          input={input}
          story={story}
          initialDate={initialDate}
          onDay={onDay}
        />
      ) : (
        <p className="gs-empty">
          Tarinan ensimmäinen hetki voi olla kuva, muisto tai punnitus. Lisää
          sille päivämäärä.
        </p>
      )}
      {!story.pictures.length && story.frames.length > 0 && (
        <p className="gs-tip">
          <Images size={17} aria-hidden /> Lisää pentukirjaan oma kuva ja
          päivämäärä, niin se näkyy tässä.
        </p>
      )}
      {story.omitted > 0 && (
        <p className="gs-tip">
          Tarkista puuttuvat ja virheelliset päivämäärät. Tarinassa näkyy yksi
          paino päivää kohden ja vain jo tapahtuneet hetket.
        </p>
      )}
      {input.notes?.map((n) => (
        <p className="gs-tip" key={n}>
          {n}
        </p>
      ))}
    </section>
  );
}
