import { useAccount } from "./useGuideAccount";
import { Confirmed, JumpToDog, ProfileBar } from "./AccountPanel";
import { bookUrl } from "./observations";
import { Link } from "react-router-dom";
import { useRef, useState, type FormEvent } from "react";
import {
  ArrowDown,
  ArrowRight,
  ChevronDown,
  Check,
  CornerUpLeft,
  Footprints,
  Pause,
  PenLine,
  ShieldCheck,
  SlidersHorizontal,
} from "lucide-react";
import { Choices, Sheet } from "./Elements";
import { reach, showResult } from "./scroll";
import {
  type Session,
  openPractice,
  exercises,
  exerciseFor,
  followUp,
  groups,
  outcomes,
  type ExerciseId,
  type ResponseId,
} from "./field";
import { localDay } from "@/utils/localDay";
import { day } from "@/features/annual-book/model";
import { addEntry } from "./log";

type Props = {
  session: Session;
  onChange: (s: Session) => void;
  pose: number;
  names: string[];
  onSave: (name: string) => void;
};

function Picker({
  active,
  choose,
}: {
  active: ExerciseId;
  choose: (id: ExerciseId) => void;
}) {
  const [open, setOpen] = useState(false);
  const [group, setGroup] = useState(exerciseFor(active).group);
  const chosen = useRef(false);
  return (
    <Sheet
      title="Valitse harjoitus"
      description="Valitse yksi tämän päivän tilanteeseen sopiva asia. Kaikkea ei tarvitse käydä läpi."
      trigger={
        <button type="button" className="so-plain">
          <SlidersHorizontal size={17} aria-hidden />
          Vaihda harjoitusta
        </button>
      }
      open={open}
      onOpenChange={(v) => {
        if (v) {
          setGroup(exerciseFor(active).group);
          chosen.current = false;
        }
        setOpen(v);
      }}
      afterClose={() => {
        if (chosen.current) reach("harjoitus");
        return chosen.current;
      }}
    >
      <div role="group" aria-label="Harjoituksen aihe" className="so-groups">
        {groups.map((g) => (
          <button
            type="button"
            key={g}
            aria-pressed={group === g}
            onClick={() => setGroup(g)}
          >
            {g}
          </button>
        ))}
      </div>
      <div className="so-pick">
        {exercises
          .filter((t) => t.group === group)
          .map((t) => (
            <button
              type="button"
              key={t.id}
              aria-current={active === t.id ? "true" : undefined}
              onClick={() => {
                choose(t.id);
                chosen.current = true;
                setOpen(false);
              }}
            >
              {t.title}
              {active === t.id ? (
                <Check aria-hidden size={19} />
              ) : (
                <ArrowRight size={19} aria-hidden />
              )}
            </button>
          ))}
      </div>
    </Sheet>
  );
}

function Save({
  session,
  names,
  onSave,
}: Pick<Props, "session" | "names" | "onSave">) {
  const [open, setOpen] = useState(false);
  const [error, setError] = useState("");
  const account = useAccount();
  const [id] = useState(() => crypto.randomUUID());
  const [busy, setBusy] = useState(false);
  const [saved, setSaved] = useState(false);
  const [note, setNote] = useState("");
  const [date, setDate] = useState(localDay);
  const [who, setWho] = useState(session.name);
  const title = exerciseFor(session.id).title;
  async function submit(e: FormEvent) {
    e.preventDefault();
    if (busy || saved || session.feedback === null || (account && !account.dog))
      return;
    const valid = day.safeParse(date);
    if (!valid.success || date > localDay()) {
      setError(
        "Tarkista päivä. Voit kirjata tämän päivän tai aiemman havainnon.",
      );
      return;
    }
    try {
      setError("");
      setBusy(true);
      const data = {
        activity: session.id,
        easy: session.easy,
        response: session.feedback,
        note: note.trim(),
        date,
      };
      if (account) await account.log.save({ ...data, id });
      else addEntry({ ...data, name: who });
      setSaved(true);
      setOpen(false);
      onSave(who.trim());
      requestAnimationFrame(() =>
        document
          .querySelector<HTMLAnchorElement>(".so-confirm a")
          ?.focus({ preventScroll: true }),
      );
    } catch (cause) {
      setError(
        account
          ? (cause instanceof Error
              ? cause.message
              : "Tallennus ei onnistunut.") + " Teksti säilyy tässä ikkunassa."
          : "Tallennus ei onnistunut. Tarkista selaimen tallennustila. Kirjoittamasi teksti on tallella tässä ikkunassa.",
      );
    } finally {
      setBusy(false);
    }
  }
  if (account && !account.dog) return <JumpToDog />;
  if (
    saved &&
    account &&
    !account.log.loading &&
    !account.log.fetching &&
    !account.log.failed &&
    !account.log.rows.some((row) => row.id === id)
  )
    return <p role="status">Havainto on poistettu päiväkirjasta.</p>;
  if (saved)
    return (
      <div className="so-confirm" role="status">
        <Confirmed />
        {account
          ? "Tallennettu tilille · " + account.label
          : "Havainto tallennettu."}
        {account?.book && (
          <Link to={bookUrl(account.book.id, "kasvu", id)}>
            Näytä kasvutarinassa
          </Link>
        )}
        <a href="#merkinnat">
          Avaa päiväkirja <ArrowDown size={16} aria-hidden />
        </a>
      </div>
    );
  return (
    <Sheet
      title="Kirjaa havainto"
      description={title + " · " + outcomes[session.feedback!]}
      open={open}
      onOpenChange={(v) => {
        if (busy) return;
        setOpen(v);
        setError("");
      }}
      trigger={
        <button type="button" className="so-main">
          <PenLine size={17} aria-hidden />
          Kirjaa havainto
        </button>
      }
    >
      <form className="so-form" onSubmit={submit}>
        {account && (
          <p className="so-target">
            Oma koira <strong>{account.label}</strong>
          </p>
        )}
        <label>
          Päivä
          <input
            required
            type="date"
            disabled={busy}
            value={date}
            onChange={(e) => setDate(e.target.value)}
            max={localDay()}
          />
        </label>
        {!account && (
          <>
            <label>
              Pennun nimi (valinnainen)
              <input
                autoComplete="off"
                maxLength={40}
                value={who}
                list="so-pets"
                onChange={(e) => setWho(e.target.value)}
                placeholder="Oma pentu"
              />
            </label>
            <datalist id="so-pets">
              {names.filter(Boolean).map((n) => (
                <option key={n} value={n} />
              ))}
            </datalist>
          </>
        )}
        <label>
          Mikä auttoi? (valinnainen)
          <textarea
            disabled={busy}
            rows={3}
            maxLength={140}
            value={note}
            onChange={(e) => setNote(e.target.value)}
            placeholder="Esim. Pensasaidan takana pentu rentoutui."
          />
        </label>
        {!account && (
          <p>
            Tallentuu vain tähän selaimeen. Muut saman selaimen käyttäjät voivat
            nähdä merkinnän.
          </p>
        )}
        {error && <p role="alert">{error}</p>}
        <button type="submit" className="so-main" disabled={busy}>
          {busy
            ? "Tallennetaan…"
            : account
              ? "Tallenna tilille"
              : "Tallenna päiväkirjaan"}{" "}
          <Check size={18} aria-hidden />
        </button>
      </form>
    </Sheet>
  );
}
export function Practice({ session, onChange, pose, names, onSave }: Props) {
  const { id, feedback, easy, name } = session;
  const account = useAccount();
  const item = exerciseFor(id);
  const result = feedback !== null ? followUp(id, feedback, easy) : null;
  const select = (next: ExerciseId) =>
    onChange(openPractice(next, name, pose !== 0));
  return (
    <section
      className="so-practice"
      id="harjoitus"
      tabIndex={-1}
      aria-labelledby="so-today"
    >
      <ProfileBar onSwitch={() => onChange(openPractice(id, "", easy))} />
      <div className="so-lesson-head">
        <h2 id="so-today">{pose === 0 ? "Kokeile tänään" : "Ensi kerralla"}</h2>
        <Picker active={id} choose={select} />
      </div>
      {pose !== 0 && (
        <p className="so-rest">
          <Pause size={18} aria-hidden />{" "}
          {pose === 2
            ? "Jos pentu pelkää nyt, lähtekää suojaan. Säästä tämä harjoitus toiselle päivälle."
            : "Jos pentu epäröi nyt, lopeta ja anna tilaa. Palaa harjoitukseen vasta pennun rentouduttua."}
        </p>
      )}
      <div className="so-lesson">
        <div>
          <p className="so-kicker">
            <Footprints aria-hidden size={17} />
            {item.group}
            {name && !account && " · " + name}
          </p>
          <h3 aria-live="polite">{item.title}</h3>
          <Choices
            label="Harjoituksen vaikeus"
            items={["Perustapa", "Helpompi tapa"]}
            current={Number(easy)}
            onPick={(i) => {
              if (Boolean(i) !== easy)
                onChange({ ...session, easy: Boolean(i), feedback: null });
            }}
          />
          {item.outside && (
            <p className="so-caution">
              <ShieldCheck size={18} aria-hidden />
              <span>
                Jos rokotussuoja on kesken, kysy eläinlääkäriltä sopiva paikka
                ja ajankohta.{" "}
                <a href="#turvallisuuden-varmistaminen">
                  Rokotukset ja tartuntariski
                </a>
              </span>
            </p>
          )}
        </div>
        <ol aria-live="polite" aria-atomic="true" className="so-steps">
          <li>{easy ? item.easy : item.start}</li>
          <li>
            {easy
              ? "Jää niin kauas, että pentu voi liikkua rennosti. Anna sen kääntyä pois ilman houkuttelua."
              : item.watch}
          </li>
          <li>
            Päätä hetki rauhassa. Jos pentu jännittyy tai pyrkii pois, keskeytä
            heti ja auta se kauemmas.
          </li>
        </ol>
      </div>
      <div className="so-record">
        <h3>Miten kävi?</h3>
        <div className="so-results" role="group" aria-label="Pennun reaktio">
          {outcomes.map((item, i) => (
            <button
              type="button"
              key={item}
              aria-pressed={feedback === i}
              onClick={(e) => {
                onChange({ ...session, feedback: i as ResponseId });
                showResult(e.currentTarget.closest(".so-record"));
              }}
            >
              <span>{feedback === i && <Check size={15} aria-hidden />}</span>
              {item}
            </button>
          ))}
        </div>
        {result && (
          <div className="so-advice">
            <div role="status">
              <p>
                <b>Juuri nyt</b> {result.now}
              </p>
              <p>
                <b>Ensi kerralla</b> {result.next}
              </p>
            </div>
            <div className="so-answer-actions">
              <Save
                key={[id, easy, feedback, name, account?.dog?.id].join("-")}
                session={session}
                names={names}
                onSave={onSave}
              />
              <button
                type="button"
                className="so-plain"
                onClick={() => {
                  onChange({ ...session, feedback: null });
                  reach("harjoitus");
                }}
              >
                <CornerUpLeft size={16} aria-hidden />
                Uusi havainto
              </button>
            </div>
          </div>
        )}
        {!result && (
          <p className="so-muted">
            Valitse lähin kuvaus, niin saat ehdotuksen seuraavaa kertaa varten.
            Tallennat vain halutessasi.
          </p>
        )}
      </div>
      <details className="so-trouble">
        <summary>
          Entä jos pentu ei reagoi? <ChevronDown size={18} aria-hidden />
        </summary>
        <p>
          Katso kehoa. Jos pentu puuhailee rennosti, tilanne voi olla sille
          yhdentekevä. Jähmettyminen ja kireä keho voivat kertoa pelosta. Jos
          olet epävarma, anna pennulle tilaa ja lopeta harjoitus.
        </p>
      </details>
    </section>
  );
}
