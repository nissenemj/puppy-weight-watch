import { useAccount } from "./useGuideAccount";
import { BookLinks, JumpToDog, MoveEntries } from "./AccountPanel";
import { bookUrl } from "./observations";
import { useState, useEffect, type FormEvent } from "react";
import { Link } from "react-router-dom";
import {
  ArrowRight,
  Images,
  Trash2,
  RotateCcw,
  Plus,
  ChevronDown,
} from "lucide-react";
import { exerciseFor, followUp, outcomes, type ExerciseId } from "./field";
import { forget, type RecordEntry } from "./log";
import { formatDay } from "@/features/annual-book/model";
import {
  readScrapbook,
  writeScrapbook,
  type SavedScrapbook,
} from "@/features/annual-book/scrapbookStorage";
import {
  newScrapbookDraft,
  newScrapbookPage,
} from "@/features/annual-book/scrapbook";
import { Sheet } from "./Elements";
import { reach } from "./scroll";
import { withMemory } from "@/features/annual-book/withMemory";

function BookCopy({ entry }: { entry: RecordEntry }) {
  const [book, setBook] = useState<SavedScrapbook | null>();
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState(false);
  const [error, setError] = useState("");
  const [image, setImage] = useState<File>();
  const [text, setText] = useState(
    entry.note || outcomes[entry.response] + ".",
  );
  const [alt, setAlt] = useState("");
  const duplicate = book?.draft.pages.some((p) => p.id === entry.id);
  const link = (
    <Link to="/puppy-book-landing#kokeile-kantta">
      Avaa kokeilukirja <ArrowRight size={17} aria-hidden />
    </Link>
  );
  useEffect(() => {
    let active = true;
    readScrapbook()
      .then((b) => {
        if (active) setBook(b);
      })
      .catch(() => {
        if (active) setError("Kirjaa ei voitu avata. Sitä ei muutettu.");
      });
    return () => {
      active = false;
    };
  }, []);
  async function submit(e: FormEvent) {
    e.preventDefault();
    if (
      busy ||
      book === undefined ||
      duplicate ||
      done ||
      (!image && !text.trim())
    )
      return;
    setBusy(true);
    setError("");
    try {
      const draft = book?.draft ?? {
        ...newScrapbookDraft(),
        puppyName: entry.name || "Oma pentu",
      };
      const photo = image
        ? await (
            await import("@/features/annual-book/readPhoto")
          ).readPhoto(image)
        : undefined;
      const page = {
        ...newScrapbookPage("poster"),
        id: entry.id,
        date: entry.date,
        title: exerciseFor(entry.activity).title,
        caption: text.trim(),
        image: photo,
        imageDescription: photo
          ? alt.trim() || exerciseFor(entry.activity).title
          : "",
      };
      await writeScrapbook(withMemory(draft, page), book?.revision ?? 0);
      setDone(true);
    } catch (cause) {
      setError(
        cause instanceof Error
          ? cause.message
          : "Sivua ei voitu lisätä. Päiväkirjasi säilyi.",
      );
    } finally {
      setBusy(false);
    }
  }
  if (duplicate || done)
    return (
      <div className="so-book-done">
        <p role="status">
          {duplicate
            ? "Tämä hetki on jo kokeilukirjassa."
            : "Sivu on nyt kokeilukirjassa ja sen kasvutarinassa."}
        </p>
        {link}
      </div>
    );
  if (book === undefined)
    return <p role="status">{error || "Avataan kirjaa…"}</p>;
  return (
    <form className="so-form" onSubmit={submit}>
      <p>
        {book ? "Sivu lisätään kirjaan" : "Uuden kirjan nimi on"}{" "}
        <strong>
          {book
            ? book.draft.puppyName || "Nimetön kirja"
            : entry.name || "Oma pentu"}
        </strong>
        . Tarkista, että valitsit oikean pennun.
      </p>
      <label>
        Omat sanat
        <textarea
          maxLength={140}
          rows={3}
          value={text}
          onChange={(e) => setText(e.target.value)}
        />
      </label>
      <label>
        Lisää oma kuva (valinnainen)
        <input
          type="file"
          accept="image/png,image/jpeg,image/webp"
          onChange={(e) => setImage(e.target.files?.[0])}
        />
      </label>
      {image && (
        <label>
          Kuvan kuvaus (valinnainen)
          <input
            maxLength={180}
            value={alt}
            onChange={(e) => setAlt(e.target.value)}
            placeholder="Mitä kuvassa näkyy?"
          />
        </label>
      )}
      <p>
        Kirjaan kopioidaan otsikko, päivä, nämä sanat ja mahdollinen kuva
        kuvauksineen. Kopio säilyy, vaikka poistaisit päiväkirjamerkinnän.
      </p>
      {error && <p role="alert">{error}</p>}
      <button
        className="so-main"
        type="submit"
        disabled={busy || (!text.trim() && !image)}
      >
        {busy ? "Lisätään…" : "Lisää sivu kokeilukirjaan"}
      </button>
      {error && link}
    </form>
  );
}

function EntryActions({
  entry,
  restart,
  refresh,
}: {
  entry: RecordEntry;
  restart: (easy: boolean) => void;
  refresh: () => void;
}) {
  const account = useAccount();
  const [deleting, setDeleting] = useState(false);
  const [book, setBook] = useState(false);
  const [confirm, setConfirm] = useState(false);
  const [error, setError] = useState("");
  const result = followUp(entry.activity, entry.response, entry.easy);
  return (
    <>
      <p className="so-next">
        <strong>Seuraavaksi</strong> {result.next}
      </p>
      <div className="so-buttons">
        {!result.pause && (
          <button
            type="button"
            className="so-plain"
            onClick={() => restart(entry.easy || entry.response !== 0)}
          >
            <RotateCcw aria-hidden size={16} />{" "}
            {entry.response === 1 ? "Katso helpompi tapa" : "Avaa harjoitus"}
          </button>
        )}
        {account ? (
          account.book && (
            <Link to={bookUrl(account.book.id, "kasvu", entry.id)}>
              Näytä kasvutarinassa <ArrowRight size={16} aria-hidden />
            </Link>
          )
        ) : (
          <Sheet
            open={book}
            onOpenChange={setBook}
            title="Sivu kokeilukirjaan"
            description={
              exerciseFor(entry.activity).title +
              " · " +
              formatDay(entry.date) +
              " · Vain tässä selaimessa"
            }
            trigger={
              <button type="button" className="so-plain">
                <Images size={17} aria-hidden />
                Tee kirjasivu
              </button>
            }
          >
            <BookCopy entry={entry} />
          </Sheet>
        )}
        <Sheet
          open={confirm}
          onOpenChange={(v) => {
            if (!deleting) {
              setConfirm(v);
              setError("");
            }
          }}
          title="Poistetaanko merkintä?"
          description={
            formatDay(entry.date) +
            " · " +
            exerciseFor(entry.activity).title +
            (account
              ? " · " +
                account.label +
                ". Tämä poistaa havainnon tililtä, aikajanalta ja kasvutarinasta kaikilla laitteilla. Poistoa ei voi perua."
              : ". Mahdollinen kirjasivu säilyy. Poistoa ei voi perua.")
          }
          trigger={
            <button type="button" className="so-plain">
              <Trash2 size={16} aria-hidden />
              Poista
            </button>
          }
        >
          <div className="so-buttons">
            <button
              type="button"
              className="so-main"
              disabled={deleting}
              onClick={() => setConfirm(false)}
            >
              Peruuta
            </button>
            <button
              type="button"
              className="so-plain"
              disabled={deleting}
              onClick={async () => {
                if (deleting) return;
                setDeleting(true);
                try {
                  if (account) await account.log.remove(entry.id);
                  else forget(entry.id);
                  setConfirm(false);
                  refresh();
                  requestAnimationFrame(() => reach("merkinnat"));
                } catch {
                  setError(
                    account
                      ? "Poistoa ei voitu vahvistaa. Päivitä tiedot ja tarkista verkkoyhteys."
                      : "Poisto ei onnistunut. Tarkista selaimen asetukset.",
                  );
                } finally {
                  setDeleting(false);
                }
              }}
            >
              Poista merkintä
            </button>
          </div>
          {error && <p role="alert">{error}</p>}
        </Sheet>
      </div>
    </>
  );
}

type DiaryProps = {
  rows: RecordEntry[];
  local: RecordEntry[];
  names: string[];
  current: string | null;
  filter: (name: string | null) => void;
  refresh: () => void;
  start: (id: ExerciseId, name: string, easy: boolean) => void;
  blocked: boolean;
  skipped: boolean;
  open: boolean;
  onOpen: () => void;
};
export function Diary({
  rows,
  local,
  names,
  current,
  filter,
  refresh,
  start,
  blocked,
  skipped,
  open,
  onOpen,
}: DiaryProps) {
  const account = useAccount();
  const [count, setCount] = useState(5);
  const active = current !== null && names.includes(current) ? current : null;
  const list = active === null ? rows : rows.filter((r) => r.name === active);
  const [response, setResponse] = useState("all");
  const [activity, setActivity] = useState("all");
  const options = [...new Set(list.map((r) => r.activity))];
  const visible = options.find((id) => id === activity) ?? "all";
  useEffect(() => {
    setResponse("all");
    setActivity("all");
    setCount(5);
  }, [rows.length]);
  const shown = list.filter(
    (r) =>
      (visible === "all" || r.activity === visible) &&
      (response === "all" || String(r.response) === response),
  );
  return (
    <section
      id="merkinnat"
      tabIndex={-1}
      aria-labelledby="so-diary"
      className="so-diary"
    >
      <h2 id="so-diary">
        <button
          type="button"
          aria-expanded={open}
          aria-controls="so-log"
          onClick={() => {
            setResponse("all");
            setActivity("all");
            onOpen();
          }}
        >
          Päiväkirja <span>{rows.length}</span>
          <ChevronDown size={21} aria-hidden />
        </button>
      </h2>
      <div hidden={!open} id="so-log">
        {account ? (
          <div className="so-cloud-info">
            {account.dog ? (
              <>
                <div className="so-account-line">
                  <strong>{account.label}</strong>
                  <JumpToDog />
                </div>
                {!account.log.online || account.log.failed ? (
                  <p role="alert">
                    Havaintojen päivitys ei onnistunut. Näkymä voi olla
                    vanhentunut.{" "}
                    <button
                      className="so-plain"
                      type="button"
                      onClick={() => void account.log.refresh()}
                    >
                      Päivitä päiväkirja
                    </button>
                  </p>
                ) : account.log.loading ? (
                  <p role="status">Haetaan havaintoja…</p>
                ) : (
                  <p className="so-muted">
                    Päiväkirja päivittyy automaattisesti, kun olet kirjautunut
                    samalle tilille.
                  </p>
                )}
                <BookLinks />
                <MoveEntries local={local} refresh={refresh} />
              </>
            ) : (
              <JumpToDog />
            )}
          </div>
        ) : (
          <>
            <p className="so-muted">
              Merkinnät säilyvät tässä selaimessa, kunnes poistat ne tai
              tyhjennät sivuston tiedot. Voit kopioida hetken erikseen
              kokeilukirjaan.
            </p>
            <Link className="so-login" to="/login?next=socialization">
              Kirjaudu ja jatka toisella laitteella{" "}
              <ArrowRight size={17} aria-hidden />
            </Link>
          </>
        )}
        {blocked && !account && (
          <p role="alert">
            Selain estää päiväkirjan käytön. Voit silti tehdä harjoituksia.
          </p>
        )}
        {skipped && (
          <p role="status">Osa merkinnöistä ei avautunut. Niitä ei muutettu.</p>
        )}
        {rows.length > 0 ? (
          <>
            <div className="so-filters">
              {names.length > 1 && (
                <label>
                  Pentu
                  <select
                    value={
                      active === null ? "all" : String(names.indexOf(active))
                    }
                    onChange={(e) => {
                      setActivity("all");
                      filter(
                        e.target.value === "all"
                          ? null
                          : names[Number(e.target.value)],
                      );
                      setCount(5);
                    }}
                  >
                    <option value="all">Kaikki pennut</option>
                    {names.map((n, i) => (
                      <option key={n} value={i}>
                        {n || "Nimetön"}
                      </option>
                    ))}
                  </select>
                </label>
              )}
              {options.length > 1 && (
                <label>
                  Harjoitus
                  <select
                    value={visible}
                    onChange={(e) => {
                      setActivity(e.target.value);
                      setCount(5);
                    }}
                  >
                    <option value="all">Kaikki harjoitukset</option>
                    {options.map((id) => (
                      <option key={id} value={id}>
                        {exerciseFor(id).title}
                      </option>
                    ))}
                  </select>
                </label>
              )}
              <label>
                Reaktio
                <select
                  value={response}
                  onChange={(e) => {
                    setResponse(e.target.value);
                    setCount(5);
                  }}
                >
                  <option value="all">Kaikki reaktiot</option>
                  {outcomes.map((item, i) => (
                    <option key={item} value={i}>
                      {item}
                    </option>
                  ))}
                </select>
              </label>
            </div>
            <div role="status">
              {!shown.length
                ? "Valinnalla ei löytynyt havaintoja."
                : rows.length > 1
                  ? "Havaintoja " + shown.length + " / " + rows.length
                  : ""}
            </div>
            <ol className="so-history">
              {shown.slice(0, count).map((row) => (
                <li key={row.id}>
                  <div>
                    <p className="so-kicker">
                      <time dateTime={row.date}>{formatDay(row.date)}</time>
                      {row.name && " · " + row.name}
                    </p>
                    <h3>{exerciseFor(row.activity).title}</h3>
                    <p>
                      {outcomes[row.response]}
                      {row.easy && " · Helpompi tapa"}
                    </p>
                    {row.note && <blockquote>{row.note}</blockquote>}
                  </div>
                  <div>
                    <EntryActions
                      entry={row}
                      refresh={refresh}
                      restart={(easy) => start(row.activity, row.name, easy)}
                    />
                  </div>
                </li>
              ))}
            </ol>
            {count < shown.length && (
              <button
                type="button"
                className="so-plain"
                onClick={() => setCount((c) => c + 5)}
              >
                Näytä vanhempia merkintöjä <Plus size={16} aria-hidden />
              </button>
            )}
          </>
        ) : (
          (account
            ? account.dog && !account.log.loading && !account.log.failed
            : !blocked) && (
            <p>
              Aloita valitsemalla{" "}
              <a href="#harjoitus">harjoitus ja pennun reaktio</a>. Lyhyt huomio
              toimivasta etäisyydestä auttaa seuraavalla kerralla.
            </p>
          )
        )}
      </div>
    </section>
  );
}
