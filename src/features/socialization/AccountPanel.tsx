import { useState, type FormEvent } from "react";
import { Link } from "react-router-dom";
import {
  Cloud,
  CloudOff,
  BookOpen,
  Footprints,
  RefreshCw,
  ArrowUpFromLine,
  ArrowRight,
  Check,
} from "lucide-react";
import { motion, useReducedMotion } from "framer-motion";
import { formatDay } from "@/features/annual-book/model";
import { Sheet } from "./Elements";
import { useAccount, profileLabel, type Account } from "./useGuideAccount";
import { bookUrl } from "./observations";
import { exerciseFor, outcomes } from "./field";
import { finishMove, type RecordEntry } from "./log";
import { reach } from "./scroll";

export function Confirmed() {
  const quiet = useReducedMotion();
  return quiet ? (
    <Check size={19} aria-hidden />
  ) : (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden>
      <motion.path
        stroke="currentColor"
        strokeWidth="2.4"
        strokeLinecap="round"
        strokeLinejoin="round"
        d="M3 12l6 6 12-13"
        initial={{ pathLength: 0 }}
        animate={{ pathLength: 1 }}
        transition={{ type: "tween", duration: 0.19, ease: "easeOut" }}
      />
    </svg>
  );
}

function FirstDog({ account }: { account: Account }) {
  const [id] = useState(() => crypto.randomUUID());
  const [name, setName] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  async function submit(e: FormEvent) {
    e.preventDefault();
    if (busy || !name.trim()) return;
    setBusy(true);
    setError("");
    try {
      await account.createDog(name, id);
    } catch {
      setError(
        "Koiran tallennusta ei voitu vahvistaa. Tarkista yhteys ja yritä uudelleen.",
      );
    } finally {
      setBusy(false);
    }
  }
  return (
    <form className="so-enroll so-form" onSubmit={submit}>
      <p>
        Lisää koira tilillesi, niin voit jatkaa päiväkirjaa myös toisella
        laitteella.
      </p>
      <label>
        Koiran nimi
        <input
          required
          maxLength={40}
          autoComplete="off"
          disabled={busy}
          value={name}
          onChange={(e) => setName(e.target.value)}
        />
      </label>
      <button className="so-main" type="submit" disabled={busy || !name.trim()}>
        {busy ? "Lisätään…" : "Lisää koira tilille"}
      </button>
      {error && <p role="alert">{error}</p>}
    </form>
  );
}

export function ProfileBar({ onSwitch }: { onSwitch: () => void }) {
  const a = useAccount();
  if (!a) return null;
  const { profiles, dogs, dog, log } = a;
  return (
    <div id="oma-koira" className="so-account" tabIndex={-1}>
      {profiles.isPending ? (
        <p role="status">Haetaan koiria…</p>
      ) : profiles.isError && !dogs.length ? (
        <p role="alert">
          Koiria ei saatu haettua.{" "}
          <button
            type="button"
            className="so-plain"
            onClick={() => void profiles.refetch()}
          >
            Hae uudelleen
          </button>
        </p>
      ) : !dogs.length ? (
        <FirstDog account={a} />
      ) : (
        <>
          <div className="so-account-line">
            <label>
              <span>Oma koira</span>
              <select
                aria-label="Oma koira"
                value={dog?.id ?? ""}
                onChange={(e) => {
                  if (dog) onSwitch();
                  a.choose(e.target.value);
                }}
              >
                {!dog && (
                  <option value="" disabled>
                    Valitse koira
                  </option>
                )}
                {dogs.map((d) => (
                  <option key={d.id} value={d.id}>
                    {profileLabel(d, dogs)}
                  </option>
                ))}
              </select>
            </label>
            {dog && (
              <button
                type="button"
                className="so-update"
                aria-label="Päivitä havainnot"
                disabled={log.fetching}
                onClick={() => {
                  void log.refresh();
                  void profiles.refetch();
                  void a.library.refetch();
                }}
              >
                {!log.online || log.failed ? (
                  <CloudOff size={19} aria-hidden />
                ) : (
                  <Cloud size={19} aria-hidden />
                )}
                <span>
                  {!log.online
                    ? "Ei yhteyttä"
                    : log.failed
                      ? "Yritä uudelleen"
                      : log.loading
                        ? "Haetaan…"
                        : "Tilillä"}
                </span>
                <RefreshCw size={14} aria-hidden />
              </button>
            )}
          </div>
          {!dog && (
            <p>
              {a.unavailable ? "Valittua koiraa ei löytynyt tililtäsi. " : ""}
              Valitse koira, jolle haluat kirjata havaintoja.
            </p>
          )}
          {dog && (
            <p aria-live="polite">
              {!log.online || log.failed || profiles.isError
                ? "Yhteys katkesi. Päiväkirjasta voi puuttua havaintoja. Tarkista yhteys ja päivitä tiedot."
                : a.book
                  ? "Havainnot näkyvät saman koiran pentukirjassa ja kasvutarinassa."
                  : "Havainnot tallentuvat tilillesi. Voit avata pentukirjan päiväkirjasta."}
            </p>
          )}
        </>
      )}
    </div>
  );
}
export function JumpToDog() {
  return (
    <button
      type="button"
      className="so-plain"
      onClick={() => {
        reach("oma-koira");
        document
          .querySelector<HTMLElement>("#oma-koira select, #oma-koira input")
          ?.focus({ preventScroll: true });
      }}
    >
      Valitse koira
    </button>
  );
}
export function BookLinks() {
  const a = useAccount();
  const [id] = useState(() => crypto.randomUUID());
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  if (!a?.dog) return null;
  const { book, books, library } = a;
  if (library.isPending) return <p role="status">Tarkistetaan pentukirjaa…</p>;
  if (library.isError)
    return (
      <p role="alert">
        Kirjoja ei voitu avata.{" "}
        <button
          type="button"
          className="so-plain"
          onClick={() => void library.refetch()}
        >
          Hae kirjat uudelleen
        </button>
      </p>
    );
  if (!book)
    return (
      <div className="so-new-book">
        <p>
          Havainnot säilyvät koiran omassa päiväkirjassa. Luo yksityinen
          pentukirja, niin saat ne myös aikajanalle ja kasvutarinaan.
        </p>
        <button
          type="button"
          className="so-main"
          disabled={busy}
          onClick={async () => {
            setBusy(true);
            setError("");
            try {
              await a.createBook(id);
            } catch {
              setError(
                "Kirjan luontia ei voitu vahvistaa. Tarkista yhteys ja yritä uudelleen.",
              );
            } finally {
              setBusy(false);
            }
          }}
        >
          <BookOpen size={18} aria-hidden />
          {busy ? "Luodaan…" : "Luo pentukirja"}
        </button>
        {error && <p role="alert">{error}</p>}
      </div>
    );
  return (
    <div className="so-book-links">
      {books.length > 1 && (
        <label>
          Valitse pentukirja
          <select value={book.id} onChange={(e) => a.setBook(e.target.value)}>
            {books.map((b) => (
              <option key={b.id} value={b.id}>
                {b.title}
              </option>
            ))}
          </select>
        </label>
      )}
      <Link to={bookUrl(book.id, "aikajana")}>
        <BookOpen size={17} aria-hidden />
        Pentukirjan aikajana
      </Link>
      <Link to={bookUrl(book.id, "kasvu", a.log.rows[0]?.id)}>
        <Footprints size={17} aria-hidden />
        Kasvutarina <ArrowRight size={15} aria-hidden />
      </Link>
    </div>
  );
}

export function MoveEntries({
  local,
  refresh,
}: {
  local: RecordEntry[];
  refresh: () => void;
}) {
  const a = useAccount();
  const [open, setOpen] = useState(false);
  const [selected, setSelected] = useState<string[]>([]);
  const [busy, setBusy] = useState(false);
  const [status, setStatus] = useState("");
  const [error, setError] = useState("");
  if (!a?.dog || (!local.length && !open)) return null;
  const moving = local.filter((r) => selected.includes(r.id));
  async function move() {
    if (!a?.dog || !moving.length || busy) return;
    setBusy(true);
    setStatus("");
    setError("");
    const done = new Set<string>();
    try {
      for (const row of moving) {
        await a.log.save(row);
        finishMove(row);
        done.add(row.id);
      }
    } catch {
      setError(
        "Kaikkia siirtoja ei voitu vahvistaa. Siirtämättä jääneet merkinnät säilyvät tässä selaimessa. Tarkista yhteys ja valittu koira.",
      );
    } finally {
      setSelected((keys) => keys.filter((k) => !done.has(k)));
      setBusy(false);
      refresh();
      if (done.size)
        setStatus(
          "Siirretty tilille " + done.size + " / " + moving.length + ".",
        );
    }
  }
  return (
    <Sheet
      title="Siirrä selaimesta"
      description={"Koiran päiväkirja · " + a.label}
      trigger={
        <button type="button" className="so-plain">
          <ArrowUpFromLine size={17} aria-hidden />
          Siirrä selaimesta ({local.length})
        </button>
      }
      open={open}
      onOpenChange={(v) => {
        if (busy) return;
        setOpen(v);
        setSelected([]);
        setError("");
        setStatus("");
      }}
    >
      <div className="so-move">
        {local.length > 0 && (
          <>
            <p>
              Valitse vain tämän koiran havainnot. Siirto poistaa paikallisen
              merkinnän vasta, kun se on tallessa tilillä. Kokeilukirjan kuvat
              ja sivut jäävät selaimeen.
            </p>
            <fieldset disabled={busy}>
              <legend className="sr-only">Selaimen havainnot</legend>
              {local.map((row) => (
                <label key={row.id}>
                  <input
                    type="checkbox"
                    checked={selected.includes(row.id)}
                    onChange={(e) => {
                      const checked = e.target.checked;
                      setSelected((s) =>
                        checked
                          ? [...s, row.id]
                          : s.filter((k) => k !== row.id),
                      );
                    }}
                  />
                  <span>
                    <b>
                      {row.name || "Nimetön"} · {formatDay(row.date)}
                    </b>
                    <span>
                      {exerciseFor(row.activity).title} ·{" "}
                      {outcomes[row.response]}
                    </span>
                    {row.note && <span>{row.note}</span>}
                  </span>
                </label>
              ))}
            </fieldset>
            <button
              type="button"
              className="so-main"
              disabled={!moving.length || busy}
              onClick={move}
            >
              {busy
                ? "Siirretään…"
                : "Siirrä valitut (" + moving.length + ") · " + a.label}
            </button>
          </>
        )}
        {status && <p role="status">{status}</p>}
        {error && <p role="alert">{error}</p>}
        {status && (
          <button
            type="button"
            className="so-plain"
            onClick={() => setOpen(false)}
          >
            Palaa päiväkirjaan
          </button>
        )}
      </div>
    </Sheet>
  );
}
