import {
  memo,
  useId,
  useLayoutEffect,
  useRef,
  useState,
  type PointerEvent,
} from "react";
import { motion } from "framer-motion";
import { formatDay } from "@/features/annual-book/model";
import {
  kgText,
  nearestDay,
  shortDate,
} from "@/features/weight-tracking/explorer";
import type { Frame, Story } from "./story";

const top = 12,
  bottom = 121,
  height = 148;
const number = new Intl.NumberFormat("fi-FI", { maximumFractionDigits: 3 });
function geometry(story: Story, width: number) {
  const span = story.frames.at(-1)!.day;
  const high = story.points.reduce((m, p) => Math.max(m, p.weight), 0);
  const d = 10 ** Math.floor(Math.log10(Math.max(0.001, high) / 3));
  const step =
    ([1, 1.5, 2, 2.5, 3, 4, 5, 6, 8, 10].find((i) => d * i * 3 >= high) ?? 10) *
    d;
  const max = step * 3;
  const left = Math.max(
    32,
    number.format(step).length * 8 + 9,
    number.format(max).length * 8 + 9,
  );
  const years =
    story.frames[0].date.slice(0, 4) !== story.frames.at(-1)!.date.slice(0, 4);
  const right = width - (years ? 31 : 21);
  const x = (day: number) =>
    span ? left + ((right - left) * day) / span : (left + right) / 2;
  const y = (kg: number) => bottom - ((bottom - top) * kg) / max;
  return { left, right, x, y, step, span, years };
}
const PathLayer = memo(function PathLayer({
  story,
  width,
  id,
}: {
  story: Story;
  width: number;
  id: string;
}) {
  const { left, right, x, y, step, years } = geometry(story, width);
  const { points, stops, frames } = story;
  const line = points
    .map((p, i) => (i ? "L" : "M") + x(p.day) + " " + y(p.weight))
    .join(" ");
  const labels: Frame[] = [];
  const gap = years ? 67 : 54;
  for (const stop of stops) {
    const f = frames[stop.index];
    if (stop !== stops.at(-1) && x(stops.at(-1)!.day) - x(stop.day) < gap)
      continue;
    if (
      !labels.length ||
      x(f.day) - x(labels.at(-1)!.day) >= Math.max(gap, (right - left) / 5)
    )
      labels.push(f);
  }
  return (
    <>
      <defs>
        <linearGradient id={id} x1="0" x2="0" y1="0" y2="1">
          <stop stopColor="#fcd88d" stopOpacity=".24" />
          <stop offset="1" stopColor="#fcd88d" stopOpacity="0" />
        </linearGradient>
      </defs>
      {[0, 1, 2, 3].map((i) => (
        <g key={i}>
          <text x={left - 9} y={y(step * i) + 4} textAnchor="end">
            {number.format(step * i)}
          </text>
          <line
            x1={left}
            x2={right}
            y1={y(step * i)}
            y2={y(step * i)}
            stroke="#baddcf"
            opacity={i ? 0.22 : 0.5}
            strokeDasharray={i ? "2 4" : undefined}
          />
        </g>
      ))}
      {labels.map((f) => (
        <text key={f.id} x={x(f.day)} y="142" textAnchor="middle">
          {shortDate(f.date)}
          {years && f.date.slice(2, 4)}
        </text>
      ))}
      {story.pictures.map((p) => (
        <line
          key={p.id}
          stroke="#a3d8c9"
          strokeWidth="2"
          x1={x(p.day)}
          x2={x(p.day)}
          y1={bottom - 3}
          y2={bottom + 3}
        />
      ))}
      {points.length > 1 && (
        <>
          <path
            d={line + " V" + bottom + " H" + x(points[0].day) + " Z"}
            fill={"url(#" + id + ")"}
          />
          <path
            d={line}
            fill="none"
            stroke="#ffd589"
            strokeWidth="2.6"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </>
      )}
      {points.map((p) => (
        <circle
          key={p.date}
          cx={x(p.day)}
          cy={y(p.weight)}
          r={points.length > 55 ? 1.6 : 4.2}
          fill="#143d34"
          stroke="#ffdc90"
          strokeWidth="1.8"
        />
      ))}
    </>
  );
});

type Props = {
  story: Story;
  index: number;
  choose: (i: number) => void;
  quiet: boolean;
  pair?: [Frame, Frame];
};
export function StoryPlot({ story, index, choose, quiet, pair }: Props) {
  const node = useRef<HTMLDivElement>(null);
  const [width, setWidth] = useState(310);
  const [moving, setMoving] = useState(false);
  const start = useRef<{ x: number; y: number; id: number } | null>(null);
  const id = useId().replace(/:/g, "");
  useLayoutEffect(() => {
    const el = node.current;
    if (!el) return;
    const update = () => {
      if (el.clientWidth) setWidth(el.clientWidth);
    };
    const obs = new ResizeObserver(update);
    obs.observe(el);
    update();
    return () => obs.disconnect();
  }, []);
  const { frames, stops } = story;
  const frame = frames[index];
  const { left, right, x, y, span } = geometry(story, width);
  const selected = pair ?? [frame];
  const seek = (e: PointerEvent<HTMLDivElement>) => {
    const dx = e.clientX - e.currentTarget.getBoundingClientRect().left;
    const target = ((dx - left) * span) / (right - left);
    const closest = stops[nearestDay(stops, target)];
    choose(closest.day === frame.day ? index : closest.index);
  };
  const release = () => {
    start.current = null;
    setMoving(false);
  };
  const tween = {
    type: "tween" as const,
    duration: quiet || moving ? 0 : 0.18,
    ease: "easeOut" as const,
  };
  const interactive = !pair && frames.length > 1;
  const exact = frame.reading?.date === frame.date;
  return (
    <div ref={node} className="gs-plot">
      <svg
        aria-hidden="true"
        viewBox={`0 0 ${width} ${height}`}
        width={width}
        height={height}
      >
        <PathLayer story={story} width={width} id={id} />
        {pair && (
          <rect
            x={x(pair[0].day)}
            y={top}
            width={x(pair[1].day) - x(pair[0].day)}
            height={bottom - top}
            fill="#ffefc2"
            opacity=".09"
          />
        )}
        {selected.map((f, i) => {
          const same = f.reading?.date === f.date;
          const color = same ? "#ffdb93" : "#abecdb";
          return (
            <motion.g
              key={i}
              initial={false}
              animate={{ x: x(f.day) }}
              transition={tween}
            >
              <line
                y1="2"
                y2={bottom}
                stroke={color}
                strokeWidth="1.4"
                strokeDasharray="3 3"
              />
              {same && f.reading ? (
                <motion.g
                  initial={false}
                  animate={{ y: y(f.reading.weight) }}
                  transition={tween}
                >
                  <circle r="12" fill={color} opacity=".19" />
                  <circle r="7" fill={color} stroke="#143d34" strokeWidth="2" />
                  <circle r="7.5" stroke="#fff1d2" fill="none" />
                </motion.g>
              ) : (
                <path
                  d={`M-6 ${bottom} l6 -6 6 6 -6 6 z`}
                  fill={color}
                  stroke="#103b33"
                />
              )}
            </motion.g>
          );
        })}
      </svg>
      {interactive && (
        <div
          className="gs-seek"
          tabIndex={0}
          role="slider"
          aria-label="Valitse hetki kasvukäyrältä"
          aria-valuemin={1}
          aria-valuemax={frames.length}
          aria-valuenow={index + 1}
          aria-valuetext={
            formatDay(frame.date) +
            ", " +
            (exact && frame.reading
              ? kgText(frame.reading.weight)
              : "ei punnitusta")
          }
          onPointerDown={(e) => {
            if (!e.isPrimary || e.button !== 0) return;
            start.current = { x: e.clientX, y: e.clientY, id: e.pointerId };
            e.currentTarget.setPointerCapture?.(e.pointerId);
            if (e.pointerType === "mouse") seek(e);
          }}
          onPointerMove={(e) => {
            const s = start.current;
            if (!s || s.id !== e.pointerId) return;
            const dx = Math.abs(s.x - e.clientX),
              dy = Math.abs(s.y - e.clientY);
            if (!moving && Math.max(dx, dy) < 6) return;
            if (!moving && dy > dx) {
              release();
              return;
            }
            setMoving(true);
            seek(e);
          }}
          onPointerUp={(e) => {
            if (start.current?.id === e.pointerId) seek(e);
            release();
          }}
          onLostPointerCapture={release}
          onPointerCancel={release}
          onKeyDown={(e) => {
            const moves: Record<string, number> = {
              Home: 0,
              End: frames.length - 1,
              ArrowLeft: index - 1,
              ArrowDown: index - 1,
              ArrowRight: index + 1,
              ArrowUp: index + 1,
              PageUp: index + 5,
              PageDown: index - 5,
            };
            if (Object.prototype.hasOwnProperty.call(moves, e.key)) {
              e.preventDefault();
              choose(moves[e.key]);
            }
          }}
        />
      )}
    </div>
  );
}
