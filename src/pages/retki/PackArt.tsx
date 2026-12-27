import { motion } from "framer-motion";
import pack from "@/assets/retki/pack.svg";
import type { ReactNode } from "react";

type Props = { packed: string[]; moving: boolean };

export function PackArt({ packed, moving }: Props) {
  function gear(ids: string[], children: ReactNode) {
    const present = ids.some((id) => packed.includes(id));
    return (
      <motion.g
        initial={false}
        animate={{ opacity: present ? 1 : 0, y: present ? 0 : -12 }}
        transition={{ duration: moving ? 0.19 : 0, ease: [0.2, 0, 0, 1] }}
      >
        {children}
      </motion.g>
    );
  }
  return (
    <svg
      viewBox="0 0 174 148"
      aria-hidden="true"
      className="pack-art"
      fill="none"
    >
      <ellipse cx="89" cy="135" rx="72" ry="7" fill="#081e19" opacity=".4" />
      {gear(
        ["break"],
        <>
          <rect
            x="21"
            y="7"
            width="130"
            height="27"
            rx="13"
            fill="#db995a"
            stroke="#573724"
            strokeWidth="2"
          />
          <ellipse
            cx="139"
            cy="20"
            rx="11"
            ry="12"
            fill="#f3bf83"
            stroke="#573724"
            strokeWidth="2"
          />
          <path
            d="M139 21c-6-4 4-9 5-2s-11 11-11 0"
            stroke="#94502f"
            strokeWidth="2"
          />
          <path d="M51 7v24m57-24v24" stroke="#543228" strokeWidth="8" />
        </>,
      )}
      {gear(
        ["rain"],
        <path
          d="M114 42q34-4 39 15l7 61-28 4-10-47-10-22"
          fill="#e0b342"
          stroke="#664032"
          strokeWidth="2"
        />,
      )}
      {gear(
        ["water", "water2"],
        <>
          <g transform="rotate(-8 33 88)">
            <path
              d="M23 51h14v9l6 8v45H16V68l7-8Z"
              fill="#97ccca"
              stroke="#244553"
              strokeWidth="2"
            />
            <path d="M21 50h18v7H21z" fill="#fcce79" />
            <path
              d="M21 71v25"
              stroke="#e1ffed"
              strokeWidth="3"
              strokeLinecap="round"
            />
            <path d="M16 91h26l-2 23H21Z" fill="#526346" />
          </g>
        </>,
      )}
      {gear(
        ["car", "car2"],
        <path
          d="M118 33q27 3 35 33l-4 15-12-9-12-31Z"
          fill="#e57f46"
          stroke="#56271f"
          strokeWidth="2"
        />,
      )}
      <image href={pack} x="27" y="17" width="119" height="121" />
      {gear(
        ["leash", "leash2"],
        <>
          <path
            d="M127 72c50 52-13 69 5 7m-2-2c54 69-30 47-8 7"
            stroke="#763c24"
            strokeWidth="7"
            strokeLinecap="round"
          />
          <path
            d="M127 72c50 52-13 69 5 7m-2-2c54 69-30 47-8 7"
            stroke="#f08e48"
            strokeWidth="4"
            strokeLinecap="round"
          />
          <rect
            x="120"
            y="67"
            width="15"
            height="14"
            rx="4"
            stroke="#fff1ba"
            strokeWidth="3"
          />
        </>,
      )}
      {gear(
        ["bags"],
        <>
          <circle cx="54" cy="94" r="7" stroke="#e2bb70" strokeWidth="3" />
          <rect
            x="43"
            y="98"
            width="21"
            height="26"
            rx="9"
            fill="#83b58a"
            stroke="#244c37"
            strokeWidth="2"
          />
          <circle cx="53.5" cy="111" r="4" fill="#244c37" />
        </>,
      )}
      {gear(
        ["light"],
        <>
          <path
            d="M70 56h34"
            stroke="#343332"
            strokeWidth="13"
            strokeLinecap="round"
          />
          <circle
            cx="87"
            cy="56"
            r="11"
            stroke="#efb956"
            strokeWidth="4"
            fill="#fff5c3"
          />
          <circle cx="87" cy="56" r="18" fill="#ffda84" opacity=".25" />
        </>,
      )}
    </svg>
  );
}
