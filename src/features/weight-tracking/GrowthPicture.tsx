import { useEffect, useRef, useState } from "react";
import { Download, ImagePlus } from "lucide-react";
import {
  Dialog,
  DialogTrigger,
  DialogContent,
  DialogDescription,
  DialogTitle,
} from "@/components/ui/dialog";
import { formatDay } from "@/features/annual-book/model";
import { draw, type Content } from "./drawGrowth";

function Editor({ entries, name: initial, demo }: Content) {
  const [name, setName] = useState(initial.slice(0, 28));
  const [photo, setPhoto] = useState<HTMLImageElement | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [url, setUrl] = useState("");
  const canvas = useRef<HTMLCanvasElement>(null);
  const input = useRef<HTMLInputElement>(null);
  const request = useRef(0);
  useEffect(() => {
    let active = true,
      objectUrl = "";
    const el = canvas.current;
    if (!el) return;
    setUrl("");
    try {
      draw(el, { name, entries, demo }, photo);
      el.toBlob((blob) => {
        if (!active) return;
        if (!blob) {
          setError("Kuvan tallennus ei onnistunut.");
          return;
        }
        objectUrl = URL.createObjectURL(blob);
        setUrl(objectUrl);
      }, "image/png");
    } catch {
      setError("Kuvan luonti ei onnistunut.");
    }
    return () => {
      active = false;
      if (objectUrl) URL.revokeObjectURL(objectUrl);
    };
  }, [entries, name, photo, demo]);
  useEffect(
    () => () => {
      request.current++;
    },
    [],
  );
  async function loadPhoto(file: File) {
    const id = ++request.current;
    setError("");
    setLoading(false);
    if (
      !["image/jpeg", "image/png", "image/webp"].includes(file.type) ||
      file.size > 20 * 1024 * 1024
    ) {
      setError("Valitse enintään 20 Mt:n JPG-, PNG- tai WebP-kuva.");
      return;
    }
    const src = URL.createObjectURL(file);
    try {
      setLoading(true);
      const img = new Image();
      img.src = src;
      await img.decode();
      if (id === request.current) setPhoto(img);
    } catch {
      if (id === request.current)
        setError("Kuvan avaaminen ei onnistunut. Kokeile toista kuvaa.");
    } finally {
      URL.revokeObjectURL(src);
      if (id === request.current) setLoading(false);
    }
  }
  return (
    <>
      <DialogTitle>Kasvukuva</DialogTitle>
      <DialogDescription>
        {demo ? "Kuvitteelliset esimerkkipainot. " : ""}
        {entries.length === 1
          ? formatDay(entries[0].date)
          : formatDay(entries[0].date) +
            " – " +
            formatDay(entries[entries.length - 1].date)}{" "}
        · Kuva syntyy omassa selaimessasi.
      </DialogDescription>
      <canvas
        ref={canvas}
        width="1080"
        height="1350"
        role="img"
        aria-label="Kasvukuvan esikatselu"
      />
      {!demo && (
        <>
          <label>
            Nimi kuvassa
            <input
              value={name}
              onChange={(event) => setName(event.target.value)}
              placeholder="Pentuni"
              maxLength={28}
              autoComplete="off"
            />
          </label>
          <input
            hidden
            ref={input}
            type="file"
            accept="image/jpeg,image/png,image/webp"
            aria-label="Valitse koiran kuva"
            onChange={(event) => {
              const file = event.target.files?.[0];
              event.target.value = "";
              if (file) void loadPhoto(file);
            }}
          />
          <div>
            <button
              type="button"
              disabled={loading}
              onClick={() => input.current?.click()}
            >
              <ImagePlus size={18} aria-hidden />
              {loading
                ? "Avataan kuvaa…"
                : photo
                  ? "Vaihda kuva"
                  : "Lisää oma kuva"}
            </button>
            {photo && (
              <button
                type="button"
                disabled={loading}
                onClick={() => {
                  setPhoto(null);
                  setError("");
                }}
              >
                Poista kuva
              </button>
            )}
          </div>
        </>
      )}
      {error && <p role="alert">{error}</p>}
      {url && !loading && (
        <a
          href={url}
          download={demo ? "esimerkki-kasvukuva.png" : "kasvukuva.png"}
        >
          <Download size={18} aria-hidden />
          Lataa kasvukuva (PNG)
        </a>
      )}
    </>
  );
}

export function GrowthPicture({
  onOpen,
  ...props
}: Content & { onOpen: () => void }) {
  return (
    <Dialog
      onOpenChange={(open) => {
        if (open) onOpen();
      }}
    >
      <DialogTrigger asChild>
        <button type="button">
          <ImagePlus size={18} aria-hidden />
          Tee kasvukuva
        </button>
      </DialogTrigger>
      <DialogContent
        className="gx-picture"
        onOpenAutoFocus={(event) => {
          event.preventDefault();
          (event.currentTarget as HTMLElement).focus();
        }}
      >
        <Editor {...props} />
      </DialogContent>
    </Dialog>
  );
}
