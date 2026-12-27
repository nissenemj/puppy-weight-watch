import { useObservations } from "@/features/socialization/useObservations";
import { asMoment, guideUrl } from "@/features/socialization/observations";
import { bookDog } from "./sources";
import { useEffect, useState, useMemo } from "react";
import { Link } from "react-router-dom";
import { BookOpen, ImagePlus, Scale } from "lucide-react";
import { useUser } from "@/contexts/UserContext";
import { listBooks, readStory, type Book } from "./sources";
import { StoryView } from "./StoryView";
import type { StoryInput } from "./story";

type Scope = {
  owner: string;
  dog?: string;
  book?: string;
  initialDate?: string;
  observation?: string;
  addPhoto?: () => void;
  onDay?: (day: string) => void;
};
export default function OwnerStory(props: Scope) {
  const { user, loading } = useUser();
  if (loading) return <p role="status">Avataan pentukirjaa…</p>;
  if (!user || user.id !== props.owner)
    return <p role="alert">Kirjaudu uudelleen nähdäksesi oman tarinasi.</p>;
  return (
    <Books key={[props.owner, props.dog, props.book].join("/")} {...props} />
  );
}
function Books({
  owner,
  dog,
  book,
  initialDate,
  observation,
  addPhoto,
  onDay,
}: Scope) {
  const [books, setBooks] = useState<Book[] | null>(null);
  const [selected, setSelected] = useState(0);
  const [failed, setFailed] = useState(false);
  const [attempt, setAttempt] = useState(0);
  useEffect(() => {
    const c = new AbortController();
    listBooks(owner, { dog, book }, c.signal)
      .then((result) => {
        if (!c.signal.aborted) setBooks(result);
      })
      .catch(() => {
        if (!c.signal.aborted) setFailed(true);
      });
    return () => c.abort();
  }, [attempt, owner, dog, book]);
  if (failed)
    return (
      <div className="gs-empty">
        <p role="alert">Kirjaa ei voitu avata.</p>
        <button
          type="button"
          onClick={() => {
            setFailed(false);
            setAttempt((n) => n + 1);
          }}
        >
          Yritä uudelleen
        </button>
      </div>
    );
  if (!books) return <p role="status">Avataan omia kirjoja…</p>;
  const active = books[selected];
  if (!active)
    return (
      <div className="gs-empty">
        <p>
          Tälle koiralle ei löytynyt omaa pentukirjaa. Valitse kirjaa luodessasi
          sama koira kuin painonseurannassa.
        </p>
        <Link to="/puppy-book">Avaa pentukirja</Link>
      </div>
    );
  return (
    <>
      {books.length > 1 && (
        <label className="gs-select">
          Pentukirja
          <select
            value={selected}
            onChange={(e) => setSelected(Number(e.target.value))}
          >
            {books.map((b, i) => (
              <option key={b.id} value={i}>
                {b.title}
              </option>
            ))}
          </select>
        </label>
      )}
      <BookStory
        key={active.id}
        book={active}
        initialDate={initialDate}
        observation={observation}
        onDay={onDay}
      />
      <div className="gs-actions">
        {addPhoto ? (
          <button type="button" onClick={addPhoto}>
            <ImagePlus size={18} aria-hidden /> Lisää kuva
          </button>
        ) : (
          <Link
            to={`/puppy-book?osio=muistot&kirja=${encodeURIComponent(active.id)}`}
          >
            <BookOpen size={17} aria-hidden /> Avaa kirjan muistot
          </Link>
        )}
        {book && (
          <Link to="/weight-tracker#kasvukayra">
            <Scale size={17} aria-hidden /> Avaa painonseuranta
          </Link>
        )}
      </div>
    </>
  );
}
function BookStory({
  book,
  initialDate,
  observation,
  onDay,
}: {
  book: Book;
  initialDate?: string;
  observation?: string;
  onDay?: (day: string) => void;
}) {
  const [base, setInput] = useState<StoryInput>();
  const dogId = bookDog(book);
  const diary = useObservations(book.owner_id, dogId ?? "");
  const input = useMemo(
    () =>
      base && {
        ...base,
        memories: [...base.memories, ...diary.rows.map(asMoment)],
      },
    [base, diary.rows],
  );
  const [failed, setFailed] = useState(false);
  const [attempt, setAttempt] = useState(0);
  useEffect(() => {
    const c = new AbortController();
    readStory(book, c.signal)
      .then((result) => {
        if (!c.signal.aborted) setInput(result);
      })
      .catch(() => {
        if (!c.signal.aborted) setFailed(true);
      });
    return () => c.abort();
  }, [book, attempt]);
  if (failed)
    return (
      <div className="gs-empty">
        <p role="alert">
          Muistoja tai punnituksia ei voitu ladata. Tarkista yhteys ja yritä
          uudelleen.
        </p>
        <button
          type="button"
          onClick={() => {
            setFailed(false);
            setAttempt((n) => n + 1);
          }}
        >
          Yritä uudelleen
        </button>
      </div>
    );
  if (!input || diary.loading)
    return <p role="status">Kootaan kuvia ja punnituksia…</p>;
  return (
    <>
      <p className="gs-name">{input.name}</p>
      {diary.enabled && (diary.failed || !diary.online) && (
        <p role="alert" className="gs-tip">
          Sosiaalistamishavainnot eivät ehkä ole ajan tasalla.{" "}
          <button type="button" onClick={() => void diary.refresh()}>
            Yritä uudelleen
          </button>
        </p>
      )}
      <StoryView
        input={input}
        initialDate={initialDate}
        observation={observation}
        onDay={onDay}
      />
      {dogId && (
        <div className="gs-actions">
          <Link to={guideUrl(dogId)}>
            Sosiaalistamispäiväkirja ({diary.rows.length})
          </Link>
          <Link to={guideUrl(dogId, "harjoitus")}>Kirjaa havainto</Link>
        </div>
      )}
      {input.memories.some((m) => m.added) && (
        <p className="gs-tip">
          Jos tapahtumapäivä puuttuu, käytämme muiston lisäyspäivää. Päivää voi
          tarkentaa{" "}
          <Link
            to={`/puppy-book?osio=vuosikirja&kirja=${encodeURIComponent(book.id)}`}
          >
            Oma kirja -osiossa
          </Link>
          .
        </p>
      )}
    </>
  );
}
