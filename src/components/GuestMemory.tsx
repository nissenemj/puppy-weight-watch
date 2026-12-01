import { useEffect, useRef, useState, type FormEvent } from "react";
import { Button } from "@/components/ui/button";
import { Link } from "react-router-dom";
import { BookOpen, Plus } from "lucide-react";
import { formatDay } from "@/features/annual-book/model";
import { encodeBookImage } from "@/features/annual-book/imageEncoding";
import {
  isPersonalMemory,
  SCRAPBOOK_TOPICS,
  newScrapbookDraft,
  newScrapbookPage,
  type ScrapbookPage,
} from "@/features/annual-book/scrapbook";
import {
  readScrapbook,
  ScrapbookConflict,
  writeScrapbook,
} from "@/features/annual-book/scrapbookStorage";
import {
  PUPPY_IMAGE_ACCEPT,
  validatePuppyImage,
} from "@/services/puppyBookStorage";
import { localDay } from "@/utils/localDay";

const bookUrl = "/puppy-book-landing#kokeile-kantta";

async function readPhoto(file: File) {
  const invalid = validatePuppyImage(file);
  if (invalid) throw new Error(invalid);
  const url = URL.createObjectURL(file);
  try {
    const image = new Image();
    image.src = url;
    await image.decode().catch(() => {
      throw new Error("Kuvaa ei voitu avata. Valitse toinen kuva.");
    });
    return encodeBookImage(image);
  } finally {
    URL.revokeObjectURL(url);
  }
}

async function appendMemory(page: ScrapbookPage) {
  for (let attempt = 0; ; attempt++) {
    const saved = await readScrapbook();
    const draft = saved?.draft ?? newScrapbookDraft();
    const first = draft.pages[0];
    const empty =
      draft.pages.length === 1 &&
      first.topic === "moment" &&
      first.title === SCRAPBOOK_TOPICS.moment.title &&
      first.layout === "polaroid" &&
      first.sticker === "none" &&
      !first.image &&
      !first.caption &&
      !first.quote &&
      !first.date &&
      !first.imageDescription;
    if (!empty && draft.pages.length >= 24) {
      throw new Error(
        "Kirjan kaikki 24 sivua ovat käytössä. Avaa kirja ja vapauta sivu uudelle muistolle.",
      );
    }
    const pages = empty ? [page] : [...draft.pages, page];
    try {
      await writeScrapbook(
        { ...draft, selectedPageId: page.id, pages },
        saved?.revision ?? 0,
      );
      return;
    } catch (error) {
      if (!(error instanceof ScrapbookConflict) || attempt >= 1) throw error;
    }
  }
}

export function GuestMemory({
  onHasMemory,
}: {
  onHasMemory: (value: boolean) => void;
}) {
  const [last, setLast] = useState<ScrapbookPage>();
  const [open, setOpen] = useState(false);
  const [caption, setCaption] = useState("");
  const [photo, setPhoto] = useState<File>();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [status, setStatus] = useState("");
  const lock = useRef(false);
  const trigger = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    let active = true;
    const refresh = async () => {
      const record = await readScrapbook().catch(() => null);
      if (!active || lock.current) return;
      const latest = record?.draft.pages.reduce<ScrapbookPage | undefined>(
        (previous, page) =>
          isPersonalMemory(page) && (!previous || page.date >= previous.date)
            ? page
            : previous,
        undefined,
      );
      setLast(latest);
      onHasMemory(Boolean(latest));
    };
    void refresh();
    window.addEventListener("focus", refresh);
    return () => {
      active = false;
      window.removeEventListener("focus", refresh);
    };
  }, [onHasMemory]);

  function close() {
    setOpen(false);
    setCaption("");
    setPhoto(undefined);
    setError("");
    requestAnimationFrame(() =>
      trigger.current?.focus({ preventScroll: true }),
    );
  }
  async function save(event: FormEvent) {
    event.preventDefault();
    if (lock.current || (!caption.trim() && !photo)) return;
    lock.current = true;
    setBusy(true);
    setError("");
    try {
      const page = {
        ...newScrapbookPage(),
        date: localDay(),
        caption: caption.trim(),
        image: photo ? await readPhoto(photo) : undefined,
      };
      await appendMemory(page);
      setLast(page);
      onHasMemory(true);
      close();
      setStatus("Muisto tallennettu pentukirjaan.");
    } catch (cause) {
      setError(
        cause instanceof Error
          ? cause.message
          : "Tallennus epäonnistui. Yritä uudelleen.",
      );
    } finally {
      lock.current = false;
      setBusy(false);
    }
  }
  return (
    <div className="guest-memory mt-3">
      {last && (
        <div className="flex items-center gap-3 border-t py-3">
          {last.image && last.imageSource === "own" && (
            <img
              className="h-16 w-16 shrink-0 rounded object-cover"
              width="64"
              height="64"
              src={last.image}
              alt={last.imageDescription || "Viimeisin oma muistokuva"}
            />
          )}
          <div className="min-w-0">
            <strong>Viimeisin muisto</strong>
            {last.date && (
              <>
                {" "}
                · <time dateTime={last.date}>{formatDay(last.date)}</time>
              </>
            )}
            <div className="break-words">
              {last.caption || last.quote || last.title}
            </div>
            <Link className="site-link" to={bookUrl}>
              Jatka omaa kirjaa <BookOpen size={16} aria-hidden="true" />
            </Link>
          </div>
        </div>
      )}
      <button
        ref={trigger}
        type="button"
        className="site-link min-h-11"
        aria-expanded={open}
        onClick={() => {
          if (open) close();
          else {
            setOpen(true);
            setStatus("");
          }
        }}
        disabled={busy}
      >
        <Plus size={16} aria-hidden="true" /> Lisää päivän muisto
      </button>
      {open && (
        <form
          className="grid gap-3 rounded border bg-white/70 p-4"
          onSubmit={save}
          aria-label="Päivän muisto"
        >
          <p>
            Yksi lause tai kuva riittää. Muisto tallentuu tämän selaimen
            pentukirjaan.
          </p>
          <label className="grid gap-1">
            Mitä haluat muistaa?
            <textarea
              autoFocus
              maxLength={140}
              rows={2}
              className="w-full rounded border p-2"
              value={caption}
              disabled={busy}
              onChange={(e) => setCaption(e.target.value)}
            />
          </label>
          <label className="grid gap-1">
            Lisää kuva
            <input
              className="min-w-0 max-w-full"
              type="file"
              accept={PUPPY_IMAGE_ACCEPT}
              disabled={busy}
              onChange={(e) => {
                setPhoto(e.target.files?.[0]);
                setError("");
              }}
            />
          </label>
          {error && (
            <p role="alert">
              {error}{" "}
              <Link className="site-link" to={bookUrl}>
                Avaa pentukirja
              </Link>
            </p>
          )}
          <div className="flex flex-wrap gap-3">
            <Button
              type="submit"
              className="editorial-primary"
              disabled={busy || (!caption.trim() && !photo)}
            >
              {busy ? "Tallennetaan…" : "Tallenna pentukirjaan"}
            </Button>
            <button
              type="button"
              className="site-link"
              disabled={busy}
              onClick={close}
            >
              Peruuta
            </button>
          </div>
        </form>
      )}
      <p className="text-sm" role="status">
        {status}
      </p>
    </div>
  );
}
