import {
  useSyncExternalStore,
  useRef,
  type ReactNode,
  type KeyboardEvent,
} from "react";
import * as Dialog from "@radix-ui/react-dialog";
import { motion } from "framer-motion";
import { X } from "lucide-react";
const reduce = "(prefers-reduced-motion: reduce)";
function listen(fn: () => void) {
  const match = window.matchMedia(reduce);
  match.addEventListener("change", fn);
  return () => match.removeEventListener("change", fn);
}
function useQuiet() {
  return useSyncExternalStore(
    listen,
    () => window.matchMedia(reduce).matches,
    () => true,
  );
}
// One tab stop, a visible selection and no motion on first paint.
export function Choices({
  label,
  items,
  current,
  onPick,
  illustrated = false,
}: {
  label: string;
  items: readonly string[];
  current: number;
  onPick: (index: number) => void;
  illustrated?: boolean;
}) {
  const quiet = useQuiet();
  const el = useRef<HTMLDivElement>(null);
  function key(e: KeyboardEvent<HTMLButtonElement>, i: number) {
    const choices: Record<string, number> = {
      ArrowRight: i + 1,
      ArrowDown: i + 1,
      ArrowLeft: i - 1,
      ArrowUp: i - 1,
      Home: 0,
      End: items.length - 1,
    };
    if (!Object.prototype.hasOwnProperty.call(choices, e.key)) return;
    e.preventDefault();
    const next = (choices[e.key] + items.length) % items.length;
    onPick(next);
    const buttons = el.current?.querySelectorAll("button");
    buttons?.[next]?.focus({ preventScroll: true });
  }
  return (
    <div
      ref={el}
      role="radiogroup"
      aria-label={label}
      className={illustrated ? "so-choices so-portraits" : "so-choices"}
    >
      {items.map((item, i) => (
        <button
          type="button"
          key={item}
          role="radio"
          aria-checked={current === i}
          tabIndex={current === i ? 0 : -1}
          onClick={() => onPick(i)}
          onKeyDown={(e) => key(e, i)}
        >
          {illustrated && (
            <span className={"so-drawing so-posture-" + i} aria-hidden />
          )}
          <span>{item}</span>
        </button>
      ))}
      <motion.span
        aria-hidden
        className="so-track"
        style={{ width: 100 / items.length + "%" }}
        initial={false}
        animate={{ x: 100 * current + "%" }}
        transition={{
          type: "tween",
          duration: quiet ? 0 : 0.19,
          ease: "easeOut",
        }}
      />
    </div>
  );
}

export function Sheet({
  title,
  description,
  trigger,
  children,
  open,
  onOpenChange,
  afterClose,
}: {
  title: string;
  description: string;
  trigger: ReactNode;
  children: ReactNode;
  open: boolean;
  onOpenChange: (value: boolean) => void;
  afterClose?: () => boolean;
}) {
  return (
    <Dialog.Root open={open} onOpenChange={onOpenChange}>
      <Dialog.Trigger asChild>{trigger}</Dialog.Trigger>
      <Dialog.Portal>
        <Dialog.Overlay className="so-dim">
          <Dialog.Content
            className="so-sheet"
            onOpenAutoFocus={(e) => {
              e.preventDefault();
              (e.currentTarget as HTMLElement).focus();
            }}
            onCloseAutoFocus={(e) => {
              if (afterClose?.()) e.preventDefault();
            }}
          >
            <div className="so-sheet-title">
              <Dialog.Title>{title}</Dialog.Title>
              <Dialog.Close aria-label="Sulje">
                <X aria-hidden size={22} />
              </Dialog.Close>
            </div>
            <Dialog.Description>{description}</Dialog.Description>
            {children}
          </Dialog.Content>
        </Dialog.Overlay>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
