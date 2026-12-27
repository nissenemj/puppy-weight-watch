import {
  StoryButton,
  type StorySource,
} from "@/features/growth-story/StoryButton";
import {
  useId,
  useMemo,
  useState,
  useEffect,
  useSyncExternalStore,
} from "react";
import {
  ArrowLeftRight,
  ChevronLeft,
  ChevronRight,
  Eye,
  EyeOff,
  Pause,
  Play,
  Scale,
  X,
} from "lucide-react";
import { motion } from "framer-motion";
import { formatDay } from "@/features/annual-book/model";
import { GrowthPlot } from "./GrowthPlot";
import {
  changeLabel,
  estimateText,
  kgText,
  referenceAt,
  timeline,
  type Period,
  type Reading,
  type Reference,
} from "./explorer";
import { GrowthPicture } from "./GrowthPicture";
import {
  growthMeasurements,
  growthBaseline,
  MAX_REFERENCE_AGE,
} from "./growthReference";
import { localDay } from "@/utils/localDay";
import type { WeightMeasurement } from "./measurements";
import "./growth.css";

interface Props {
  entries: Reading[];
  reference?: Reference | null;
  name?: string;
  inspectDay?: string;
  storySource?: StorySource;
  demo?: boolean;
  onClose?: () => void;
  onWeigh?: () => void;
  summary?: boolean;
  title?: string;
}

const motionQuery = "(prefers-reduced-motion: reduce)";
const reduced = () => window.matchMedia?.(motionQuery).matches ?? false;
function listen(fn: () => void) {
  const mq = window.matchMedia?.(motionQuery);
  mq?.addEventListener?.("change", fn);
  return () => mq?.removeEventListener?.("change", fn);
}

const daysText = (n: number) => (n === 1 ? "1 päivä" : n + " päivää");

export function GrowthExplorer({
  entries,
  reference = null,
  name,
  inspectDay,
  storySource,
  demo,
  onClose,
  onWeigh,
  summary,
  title,
}: Props) {
  const layoutId = useId();
  const quiet = useSyncExternalStore(listen, reduced, () => true);
  const [period, setPeriod] = useState<Period>(0);
  const [selection, setSelection] = useState<number | null>(() => {
    const i = inspectDay
      ? entries.findIndex((entry) => entry.date === inspectDay)
      : -1;
    return i < 0 ? null : i;
  });
  const [onlyOwn, setOnlyOwn] = useState(() =>
    Boolean(
      reference &&
        selection !== null &&
        entries[selection]?.ageDays > MAX_REFERENCE_AGE,
    ),
  );
  const [start, setStart] = useState<number | null>(null);
  const [playing, setPlaying] = useState(false);
  const ref = onlyOwn ? null : reference;
  const model = useMemo(
    () => timeline(entries, ref, period),
    [entries, ref, period],
  );
  const { visible, span } = model;
  const last = visible.length - 1;
  const index = Math.min(selection ?? last, last);
  const current = visible[index];
  const pinned = start !== null && start < index ? start : null;
  const minimum = (pinned ?? -1) + 1;
  const before = visible[pinned ?? index - 1];
  const elapsed = current && before ? current.day - before.day : 0;
  const daily = ref && current ? referenceAt(ref, current.day) : null;
  const hasRef = Boolean(ref && model.data.some((p) => p.interval));
  const hasExpected = hasRef && model.data.some((p) => p.expected != null);
  const ownTitle = title ?? "Kasvukäyrä omista painomittauksista";
  const active = playing && !quiet && index < last;
  useEffect(() => {
    if (!active) return;
    const timer = window.setTimeout(() => {
      setSelection(index + 1);
      if (index + 1 === last) setPlaying(false);
    }, 1000);
    const stop = () => {
      if (document.hidden) setPlaying(false);
    };
    document.addEventListener("visibilitychange", stop);
    return () => {
      window.clearTimeout(timer);
      document.removeEventListener("visibilitychange", stop);
    };
  }, [active, index, last]);
  useEffect(() => {
    if (quiet) setPlaying(false);
  }, [quiet]);

  function choose(i: number) {
    setPlaying(false);
    setSelection(Math.min(last, Math.max(minimum, i)));
  }
  function reset() {
    setPlaying(false);
    setStart(null);
    setSelection(null);
  }
  function toggleComparison() {
    setPlaying(false);
    if (pinned !== null) setStart(null);
    else {
      setStart(0);
      if (!index) setSelection(last);
    }
  }
  const measurement = demo
    ? "Esimerkkipunnitus"
    : current && current.date === entries.at(-1)?.date
      ? "Viimeisin mitattu paino"
      : "Valittu punnitus";
  const comparable = visible.length > 1;
  const selectedRef = daily?.expected ?? daily?.median;
  const nameText = name && name !== "Pentuni" ? name : "";
  return (
    <section
      className={summary ? "gx gx-summary" : "gx"}
      aria-label={demo ? "Esimerkkikäyrä" : "Punnitusten tarkastelu"}
    >
      {demo && (
        <div className="gx-demo">
          <span>
            <strong>Esimerkki · Paju</strong> Kuvitteelliset painot
          </span>
          <button type="button" onClick={onClose}>
            <X size={16} aria-hidden /> Sulje esimerkki
          </button>
        </div>
      )}
      <div className="gx-instrument">
        <header className="gx-top">
          <h2>
            {nameText && !demo ? (
              <span>
                {nameText} <i>·</i>{" "}
              </span>
            ) : null}
            {title ? "Painokäyrä" : "Kasvukäyrä"}
          </h2>
          {span > 28 && (
            <div
              className="gx-ranges"
              role="group"
              aria-label="Aika viimeisestä punnituksesta taaksepäin"
            >
              {([0, 12, 4] as const)
                .filter((n) => n * 7 < span)
                .map((n) => (
                  <button
                    type="button"
                    key={n}
                    aria-pressed={period === n}
                    onClick={() => {
                      reset();
                      setPeriod(n);
                    }}
                  >
                    {period === n && (
                      <motion.span
                        layoutId={quiet ? undefined : layoutId}
                        initial={false}
                        transition={{
                          type: "tween",
                          duration: quiet ? 0 : 0.19,
                          ease: [0.2, 0, 0, 1],
                        }}
                        aria-hidden
                      />
                    )}
                    <b>{n ? n + " vko" : "Kaikki"}</b>
                  </button>
                ))}
            </div>
          )}
        </header>
        {current ? (
          <div
            className="gx-readout"
            aria-live={active ? "off" : "polite"}
            aria-atomic="true"
          >
            <div>
              <p>
                {measurement} <span>({formatDay(current.date)})</span>
              </p>
              <strong>{kgText(current.weight)}</strong>
            </div>
            {before && (
              <div className="gx-change">
                <p>
                  {pinned === null ? "Edellisestä" : "Valitulla välillä"}{" "}
                  <span className="gx-days">{elapsed} pv</span>
                </p>
                <strong>{changeLabel(before.weight, current.weight)}</strong>
              </div>
            )}
          </div>
        ) : (
          <p className="gx-empty-ref">
            Vertailuryhmän painot iän mukaan.{" "}
            {entries.length
              ? "Kaikki punnitukset ovat viitealueen iän jälkeen."
              : "Lisää ensimmäinen punnitus, niin näet sen käyrällä."}
          </p>
        )}
        <GrowthPlot
          model={model}
          reference={Boolean(ref)}
          index={index}
          start={pinned}
          reduced={quiet}
          choose={choose}
          title={
            demo
              ? "Pajun esimerkkikäyrä"
              : hasRef
                ? "Kasvukäyrä ja viitealue"
                : ownTitle
          }
        />
        <div className="gx-scale">
          <span>Paino (kg)</span>
          <span>
            {ref
              ? model.to - model.from < 7
                ? "Ikä (päivää)"
                : "Ikä (viikkoa)"
              : "Punnituspäivä"}
          </span>
        </div>
        {comparable && (
          <div className="gx-controls">
            <button
              type="button"
              aria-label="Edellinen punnitus"
              disabled={index <= minimum}
              onClick={() => choose(index - 1)}
            >
              <ChevronLeft size={20} aria-hidden />
            </button>
            <span className="gx-counter">
              {index + 1} / {visible.length}
            </span>
            <button
              type="button"
              aria-label="Seuraava punnitus"
              disabled={index >= last}
              onClick={() => choose(index + 1)}
            >
              <ChevronRight size={20} aria-hidden />
            </button>
            {!quiet && pinned === null && (
              <button
                type="button"
                className="gx-play"
                onClick={() => {
                  if (index === last) setSelection(0);
                  setPlaying(!active);
                }}
                aria-label={active ? "Pysäytä toisto" : "Toista kasvu"}
              >
                {active ? (
                  <Pause size={15} aria-hidden />
                ) : (
                  <Play size={15} aria-hidden />
                )}
                <span>{active ? "Tauko" : "Toista"}</span>
              </button>
            )}
            <button
              type="button"
              className="gx-compare"
              aria-pressed={pinned !== null}
              onClick={toggleComparison}
            >
              <ArrowLeftRight aria-hidden size={16} />
              {pinned !== null ? "Lopeta vertailu" : "Vertaa"}
            </button>
          </div>
        )}
        {pinned !== null && current && before && (
          <div className="gx-pair">
            <label>
              Alkupunnitus
              <select
                value={pinned}
                onChange={(event) => {
                  const i = Number(event.target.value);
                  setStart(i);
                  if (index <= i) setSelection(last);
                }}
              >
                {visible.slice(0, -1).map((entry, i) => (
                  <option value={i} key={entry.date}>
                    {formatDay(entry.date)}
                  </option>
                ))}
              </select>
              <span>Alussa {kgText(before.weight)}</span>
            </label>
            <label>
              Loppupunnitus
              <select
                value={index}
                onChange={(event) => choose(Number(event.target.value))}
              >
                {visible.map((entry, i) =>
                  i > pinned ? (
                    <option value={i} key={entry.date}>
                      {formatDay(entry.date)}
                    </option>
                  ) : null,
                )}
              </select>
              <span>Lopussa {kgText(current.weight)}</span>
            </label>
            <p>
              Muutos {changeLabel(before.weight, current.weight)} ·{" "}
              {daysText(elapsed)} punnitusten välillä
            </p>
          </div>
        )}
        {hasRef && (
          <div className="gx-legend">
            {current && (
              <span className="gx-key-measured">
                {demo ? "Esimerkkipainot" : "Omat punnitukset"}
              </span>
            )}
            {hasExpected && (
              <span className="gx-key-expected">Odotettu kasvukäyrä</span>
            )}
            <span className="gx-key-median">Ryhmän mediaani</span>
            <span className="gx-key-band">9.–91. persentiili</span>
          </div>
        )}
      </div>
      {storySource && (
        <div className="gs-entry">
          <StoryButton
            source={storySource}
            initialDate={current?.date}
            onOpen={() => setPlaying(false)}
            onDay={(date) => {
              const i = entries.findIndex((e) => e.date === date);
              if (i < 0) return;
              reset();
              setPeriod(0);
              setOnlyOwn(
                onlyOwn ||
                  Boolean(reference && entries[i].ageDays > MAX_REFERENCE_AGE),
              );
              setSelection(i);
            }}
          />
          <span>Kuvat ja punnitukset yhdessä</span>
        </div>
      )}
      {current && (
        <div className="gx-notes">
          {Number.isFinite(current.ageDays) && (
            <span>
              Punnitusikä {Math.floor(current.ageDays / 7)} vko{" "}
              {current.ageDays % 7 ? (current.ageDays % 7) + " pv" : ""}
            </span>
          )}
          {selectedRef != null && (
            <span>
              {daily?.expected != null ? "Odotuspaino" : "Ryhmän mediaani"}{" "}
              samana päivänä noin {estimateText(selectedRef)}
            </span>
          )}
          {comparable ? (
            <span>Liu'uta sormea käyrällä tai käytä nuolia.</span>
          ) : (
            <span>
              {entries.length > 1
                ? "Tällä aikavälillä on yksi punnitus."
                : "Toinen punnitus eri päivänä piirtää viivan."}
            </span>
          )}
        </div>
      )}
      {!summary && (
        <div className="gx-actions">
          {reference && entries.length > 0 && (
            <button
              type="button"
              aria-pressed={onlyOwn}
              onClick={() => {
                reset();
                setPeriod(0);
                setOnlyOwn(!onlyOwn);
              }}
            >
              {onlyOwn ? (
                <Eye size={17} aria-hidden />
              ) : (
                <EyeOff size={17} aria-hidden />
              )}
              {onlyOwn
                ? "Näytä viitealue"
                : demo
                  ? "Piilota viitealue"
                  : "Vain omat"}
            </button>
          )}
          {!demo && onWeigh && (
            <button type="button" onClick={onWeigh}>
              <Scale aria-hidden size={17} /> Lisää punnitus
            </button>
          )}
          {current && (
            <GrowthPicture
              key={period + ":" + pinned + ":" + index}
              demo={demo}
              name={demo ? "Paju" : nameText}
              entries={
                pinned === null ? visible : visible.slice(pinned, index + 1)
              }
              onOpen={() => setPlaying(false)}
            />
          )}
        </div>
      )}
      {reference && !onlyOwn && model.available.length < entries.length && (
        <p className="gx-message">
          Käyrällä näkyvät punnitukset 104 viikon ikään asti. Valitse Vain omat
          nähdäksesi myös myöhemmät punnitukset.
        </p>
      )}
      {demo && (
        <p className="gx-message">
          Paju on kuvitteellinen narttupentu. Vertailuryhmä on 15–alle 30 kg.
          Kokeilu ei muuta omia tietojasi.
        </p>
      )}
    </section>
  );
}

export function HistoryPlot({
  weights,
  adult,
}: {
  weights: WeightMeasurement[];
  adult: boolean;
}) {
  const entries = useMemo(
    () => growthMeasurements(weights, "", localDay(new Date())),
    [weights],
  );
  return entries.length ? (
    <GrowthExplorer
      key={entries.length + ":" + entries.at(-1)?.date}
      entries={entries}
      summary
      title={adult ? "Painokäyrä omista mittauksista" : undefined}
    />
  ) : (
    <p>Ei kelvollisia punnituksia.</p>
  );
}

const sample = growthMeasurements(
  [
    ["2026-03-01", 4.1],
    ["2026-03-15", 5.2],
    ["2026-03-29", 6.18],
    ["2026-04-12", 7.6],
    ["2026-04-26", 9.1],
    ["2026-05-10", 10.05],
    ["2026-05-24", 11.87],
    ["2026-06-07", 12.6],
    ["2026-06-21", 13.65],
    ["2026-07-12", 15.1],
    ["2026-07-26", 15.3],
    ["2026-08-16", 16.7],
    ["2026-08-30", 17.1],
    ["2026-09-20", 18.1],
    ["2026-10-04", 18.35],
  ].map(([date, weight]) => ({
    id: String(date),
    date: String(date),
    weight: Number(weight),
  })),
  "2026-01-04",
  "2026-10-04",
);
const sampleBase = growthBaseline(sample, "female", 3);
const sampleReference: Reference = {
  sex: "female",
  group: 3,
  ageToday: sample.at(-1)!.ageDays,
  baseline:
    sampleBase.status === "ready"
      ? { position: sampleBase.position, from: sampleBase.first.ageDays }
      : undefined,
};
export function Example({ close }: { close: () => void }) {
  return (
    <GrowthExplorer
      demo
      entries={sample}
      reference={sampleReference}
      onClose={close}
    />
  );
}
