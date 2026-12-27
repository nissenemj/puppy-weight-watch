import {
  memo,
  useId,
  useRef,
  useState,
  useLayoutEffect,
  type PointerEvent,
} from "react";
import {
  Area,
  CartesianGrid,
  ComposedChart,
  Line,
  XAxis,
  YAxis,
} from "recharts";
import { motion } from "framer-motion";
import { formatDay } from "@/features/annual-book/model";
import { kgText, nearestDay, xLabels, type Timeline } from "./explorer";

const label = new Intl.NumberFormat("fi-FI", { maximumFractionDigits: 4 });
const numberStyle = { fill: "#d0e3d8", fontSize: 12, fontWeight: 450 };
function plotMargin(model: Timeline, weeks: boolean) {
  const withYears =
    !weeks &&
    model.visible[0]?.date.slice(0, 4) !==
      model.visible.at(-1)?.date.slice(0, 4);
  return { left: 0, top: 15, bottom: 0, right: withYears ? 32 : 22 };
}
const axisHeight = 32;
function leftEdge(ticks: number[]) {
  return Math.max(
    34,
    9 + Math.max(...ticks.map((t) => label.format(t).length)) * 8,
  );
}

type PlotProps = {
  model: Timeline;
  reference: boolean;
  title: string;
};

// Keep Recharts' static layers out of the per-gesture rendering loop.
const Lines = memo(function Lines({
  model,
  reference,
  width,
  height,
}: Omit<PlotProps, "title"> & { width: number; height: number }) {
  const gradient = useId().replace(/:/g, "");
  const { ticks, data, from, to } = model;
  const left = leftEdge(ticks);
  const margin = plotMargin(model, reference);
  const labels = xLabels(model, reference, width - left - margin.right);
  const hasExpected = data.some((point) => point.expected !== undefined);
  const radius = Math.max(
    1.4,
    Math.min(3.8, (width - left) / Math.max(1, model.visible.length) / 3),
  );
  return (
    <ComposedChart width={width} height={height} data={data} margin={margin}>
      <defs>
        <linearGradient id={gradient} x1="0" x2="0" y1="0" y2="1">
          <stop offset="0%" stopColor="#ffdc8a" stopOpacity=".23" />
          <stop offset="100%" stopColor="#ffdc8a" stopOpacity=".012" />
        </linearGradient>
      </defs>
      <CartesianGrid
        vertical={false}
        stroke="#b3cebf"
        strokeOpacity={0.19}
        strokeDasharray="2 4"
      />
      <XAxis
        type="number"
        domain={[from, to]}
        dataKey="day"
        ticks={[...labels.keys()]}
        scale="linear"
        interval={0}
        height={axisHeight}
        allowDecimals
        tickMargin={6}
        tickSize={3}
        stroke="#708f80"
        tick={numberStyle}
        tickFormatter={(day) => labels.get(day) ?? ""}
      />
      <YAxis
        type="number"
        domain={[ticks[0], ticks[ticks.length - 1]]}
        allowDataOverflow
        width={left}
        ticks={ticks}
        interval={0}
        axisLine={false}
        tickLine={false}
        tickMargin={8}
        tick={numberStyle}
        tickFormatter={(v) => label.format(v)}
      />
      {reference ? (
        <Area
          dataKey="interval"
          type="linear"
          stroke="none"
          fill="#83d7c9"
          fillOpacity={0.21}
          isAnimationActive={false}
        />
      ) : (
        <Area
          dataKey="measured"
          type="linear"
          stroke="none"
          fill={`url(#${gradient})`}
          baseValue="dataMin"
          isAnimationActive={false}
        />
      )}
      {reference && (
        <Line
          dataKey="median"
          type="linear"
          stroke="#a1d9cb"
          strokeWidth={1.6}
          dot={false}
          isAnimationActive={false}
        />
      )}
      {hasExpected && (
        <Line
          dataKey="expected"
          type="linear"
          stroke="#fff9ee"
          strokeWidth={2}
          dot={false}
          strokeDasharray="7 4"
          isAnimationActive={false}
        />
      )}
      <Line
        dataKey="measured"
        type="linear"
        stroke="#ffda87"
        strokeWidth={2.8}
        strokeLinejoin="round"
        strokeLinecap="round"
        connectNulls
        isAnimationActive={false}
        dot={{
          fill: "#143b33",
          stroke: "#ffdf97",
          strokeWidth: 1.75,
          r: radius,
        }}
      />
    </ComposedChart>
  );
});

export function GrowthPlot({
  model,
  reference,
  title,
  index,
  start,
  choose,
  reduced,
}: PlotProps & {
  index: number;
  start: number | null;
  choose: (i: number) => void;
  reduced: boolean;
}) {
  const plot = useRef<HTMLDivElement>(null);
  const [size, setSize] = useState({ width: 320, height: 222 });
  const drag = useRef<{
    x: number;
    y: number;
    id: number;
    active: boolean;
  } | null>(null);
  const [scrubbing, setScrubbing] = useState(false);
  useLayoutEffect(() => {
    const el = plot.current;
    if (!el) return;
    const update = () => {
      if (el.clientWidth && el.clientHeight)
        setSize({ width: el.clientWidth, height: el.clientHeight });
    };
    update();
    const observer = new ResizeObserver(update);
    observer.observe(el);
    return () => observer.disconnect();
  }, []);
  const { width, height } = size;
  const { from, to, visible, ticks } = model;
  const selected = visible[index];
  const left = leftEdge(ticks);
  const margin = plotMargin(model, reference);
  const track = width - left - margin.right;
  const bottom = height - axisHeight;
  const x = (day: number) => left + (track * (day - from)) / (to - from);
  const y = (weight: number) =>
    bottom -
    ((weight - ticks[0]) / (ticks[ticks.length - 1] - ticks[0])) *
      (bottom - margin.top);
  const pinned = start === null ? null : visible[start];
  function seek(event: PointerEvent<HTMLDivElement>) {
    if (!selected || track <= 0) return;
    const px = event.clientX - event.currentTarget.getBoundingClientRect().left;
    choose(nearestDay(visible, from + ((px - left) * (to - from)) / track));
  }
  function release() {
    drag.current = null;
    setScrubbing(false);
  }
  const transition = {
    type: "tween" as const,
    duration: reduced || scrubbing ? 0 : 0.18,
    ease: "easeOut" as const,
  };
  const text = selected
    ? formatDay(selected.date) + ", " + kgText(selected.weight)
    : "";
  return (
    <div className="gx-plot" ref={plot}>
      <div role="img" aria-label={title}>
        <div aria-hidden="true">
          <Lines
            model={model}
            reference={reference}
            width={width}
            height={height}
          />
          {selected && (
            <svg className="gx-overlay" width={width} height={height}>
              {pinned && (
                <>
                  <rect
                    x={x(pinned.day)}
                    y={margin.top}
                    width={x(selected.day) - x(pinned.day)}
                    height={bottom - margin.top}
                    fill="#faeac4"
                    opacity=".072"
                  />
                  <path
                    d={`M${x(pinned.day)} ${margin.top} V${bottom}`}
                    strokeDasharray="4 4"
                    stroke="#ffedc8"
                  />
                  <circle
                    cx={x(pinned.day)}
                    cy={y(pinned.weight)}
                    r={5}
                    stroke="#ffdea1"
                    strokeWidth={2}
                    fill="#173c34"
                  />
                </>
              )}
              <motion.g
                initial={false}
                animate={{ x: x(selected.day) }}
                transition={transition}
              >
                <line
                  y1={margin.top - 4}
                  y2={bottom}
                  stroke="#ffebbc"
                  strokeWidth={1.2}
                  opacity=".82"
                  strokeDasharray="3 3"
                />
                <motion.g
                  initial={false}
                  animate={{ y: y(selected.weight) }}
                  transition={transition}
                >
                  <circle r="12" fill="#ffdb8d" fillOpacity=".22" />
                  <circle
                    r="6.8"
                    fill="#ffdc88"
                    stroke="#14372f"
                    strokeWidth={2.4}
                  />
                  <circle
                    r="7.5"
                    fill="none"
                    stroke="#fff5cc"
                    strokeWidth={1.3}
                  />
                </motion.g>
              </motion.g>
            </svg>
          )}
        </div>
      </div>
      {visible.length > 1 && (
        <div
          className="gx-scrubber"
          role="slider"
          tabIndex={0}
          aria-label="Valitse punnitus käyrältä"
          aria-valuetext={text}
          aria-valuemin={(start ?? -1) + 2}
          aria-valuemax={visible.length}
          aria-valuenow={index + 1}
          onKeyDown={(event) => {
            const moves: Record<string, number> = {
              ArrowLeft: index - 1,
              ArrowDown: index - 1,
              ArrowUp: index + 1,
              ArrowRight: index + 1,
              Home: 0,
              End: visible.length - 1,
              PageDown: index - 5,
              PageUp: index + 5,
            };
            if (Object.prototype.hasOwnProperty.call(moves, event.key)) {
              event.preventDefault();
              choose(moves[event.key]);
            }
          }}
          onPointerDown={(event) => {
            if (!event.isPrimary || event.button !== 0) return;
            drag.current = {
              id: event.pointerId,
              x: event.clientX,
              y: event.clientY,
              active: false,
            };
            event.currentTarget.setPointerCapture?.(event.pointerId);
            if (event.pointerType === "mouse") seek(event);
          }}
          onPointerMove={(event) => {
            const state = drag.current;
            if (!state || state.id !== event.pointerId) return;
            if (!state.active) {
              const dx = Math.abs(event.clientX - state.x),
                dy = Math.abs(event.clientY - state.y);
              if (Math.max(dx, dy) < 5) return;
              if (dy > dx) {
                release();
                return;
              }
              state.active = true;
              setScrubbing(true);
            }
            seek(event);
          }}
          onPointerUp={(event) => {
            if (drag.current?.id === event.pointerId) seek(event);
            release();
          }}
          onPointerCancel={release}
          onLostPointerCapture={release}
        />
      )}
    </div>
  );
}
