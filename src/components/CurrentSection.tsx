import { motion, useReducedMotion } from "framer-motion";

export function CurrentSection({ bar }: { bar: "header" | "mobile" }) {
  const reduced = useReducedMotion();
  return (
    <motion.span
      data-active-indicator
      aria-hidden="true"
      className={`current-section current-section--${bar}`}
      initial={false}
      layoutId={reduced ? undefined : `section-${bar}`}
      transition={{
        type: "tween",
        duration: reduced ? 0 : 0.2,
        ease: [0.2, 0, 0, 1],
      }}
    />
  );
}
