import "./story.css";
import { lazy, Suspense, useRef, useState } from "react";
import { Images } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogTrigger,
  DialogDescription,
  DialogTitle,
} from "@/components/ui/dialog";
import type { ScrapbookDraft } from "@/features/annual-book/scrapbook";

const LocalStory = lazy(() => import("./LocalStory"));
const OwnerStory = lazy(() => import("./OwnerStory"));
export type StorySource =
  | { owner: string; dog: string }
  | { draft?: ScrapbookDraft };
export function StoryButton({
  source,
  initialDate,
  onOpen,
  onDay,
}: {
  source: StorySource;
  initialDate?: string;
  onOpen?: () => void;
  onDay?: (day: string) => void;
}) {
  const [open, setOpen] = useState(false);
  const returnToPlot = useRef(false);
  const close = () => setOpen(false);
  const focus = (date: string) => {
    returnToPlot.current = true;
    onDay?.(date);
    close();
  };
  const common = { initialDate, onDay: onDay ? focus : undefined };
  return (
    <Dialog
      open={open}
      onOpenChange={(v) => {
        if (v) onOpen?.();
        setOpen(v);
      }}
    >
      <DialogTrigger asChild>
        <button type="button" className="gs-open">
          <Images size={18} aria-hidden /> Avaa kasvutarina
        </button>
      </DialogTrigger>
      <DialogContent
        className="gs-dialog"
        onCloseAutoFocus={(e) => {
          if (!returnToPlot.current) return;
          returnToPlot.current = false;
          const plot = document.getElementById("kasvukayra");
          if (!plot) return;
          e.preventDefault();
          plot.focus({ preventScroll: true });
          plot.scrollIntoView?.({ block: "start" });
        }}
        onOpenAutoFocus={(e) => {
          e.preventDefault();
          (e.currentTarget as HTMLElement).focus();
        }}
      >
        <DialogTitle>Kasvutarina</DialogTitle>
        <DialogDescription className="sr-only">
          Pentukirjan kuvat, muistot ja painot päivämäärän mukaan.
        </DialogDescription>
        <Suspense fallback={<p role="status">Avataan kasvutarinaa…</p>}>
          {"owner" in source ? (
            <OwnerStory {...source} {...common} />
          ) : (
            <LocalStory {...source} {...common} close={close} />
          )}
        </Suspense>
      </DialogContent>
    </Dialog>
  );
}
