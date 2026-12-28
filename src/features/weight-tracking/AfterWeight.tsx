import { useEffect, useRef, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { motion, useReducedMotion } from "framer-motion";
import {
  CalendarPlus,
  ChevronDown,
  Download,
  Check,
  ArrowRight,
} from "lucide-react";
import { localDay } from "@/utils/localDay";
import { trackGrowth } from "@/utils/ga4";
import { calendarEvent, nextWeek, reminderKey } from "./calendar";
import AuthenticationWrapper from "@/components/AuthenticationWrapper";
import type { WeightMeasurement } from "./measurements";
import "./return.css";

export function Reminder({ dog, adult }: { dog?: string; adult: boolean }) {
  const [day, setDay] = useState(nextWeek);
  const [time, setTime] = useState("09:00");
  const [active, setActive] = useState(false);
  const [downloaded, setDownloaded] = useState(false);
  const [problem, setProblem] = useState("");
  const reduce = useReducedMotion();

  async function save(event: React.FormEvent) {
    event.preventDefault();
    setProblem("");
    try {
      const file = calendarEvent(
        day,
        time,
        adult,
        dog ? await reminderKey(dog) : "local",
      );
      if (!file) {
        setProblem("Valitse tuleva päivä ja kellonaika.");
        return;
      }
      const url = URL.createObjectURL(
        new Blob([file], { type: "text/calendar;charset=utf-8" }),
      );
      const link = document.createElement("a");
      link.href = url;
      link.download = "Pentulaskuri-punnitus.ics";
      document.body.append(link);
      link.click();
      link.remove();
      window.setTimeout(() => URL.revokeObjectURL(url), 60000);
      setDownloaded(true);
      trackGrowth("weight_calendar_download");
    } catch {
      setProblem(
        "Kalenteritiedoston luominen ei onnistunut. Kokeile uudelleen.",
      );
    }
  }

  return (
    <div className="wr-reminder">
      <button
        className="wr-link"
        type="button"
        aria-expanded={active}
        onClick={() => {
          if (!active) trackGrowth("weight_reminder_open");
          setActive(!active);
        }}
      >
        <CalendarPlus size={19} aria-hidden />
        Muistuta punnituksesta
        <motion.span
          aria-hidden
          initial={false}
          animate={{ rotate: active ? 180 : 0 }}
          transition={{ duration: reduce ? 0 : 0.18 }}
        >
          <ChevronDown size={18} />
        </motion.span>
      </button>
      {active && (
        <form
          onSubmit={save}
          onChange={() => {
            setDownloaded(false);
            setProblem("");
          }}
        >
          <label>
            Päivä
            <input
              type="date"
              min={localDay()}
              value={day}
              onChange={(event) => setDay(event.target.value)}
              required
            />
          </label>
          <label>
            Kellonaika
            <input
              type="time"
              step={60}
              value={time}
              onChange={(event) => setTime(event.target.value.slice(0, 5))}
              required
            />
          </label>
          <p>
            Vahvista muistutus omassa kalenterissasi.{" "}
            {!dog && "Avaa linkki tässä selaimessa nähdäksesi painot."}
          </p>
          <button className="wr-main" type="submit">
            <Download size={18} aria-hidden />
            Lataa kalenteriin (.ics)
          </button>
          {downloaded && (
            <p aria-live="polite">
              Avaa ladattu tiedosto ja vahvista tapahtuma sekä hälytys
              kalenterissasi.
            </p>
          )}
          {problem && <p role="alert">{problem}</p>}
        </form>
      )}
    </div>
  );
}

function SavedPlot({ entries }: { entries: WeightMeasurement[] }) {
  const reduce = useReducedMotion();
  const recent = entries.slice(-12);
  const values = recent.map((e) => e.weight);
  const low = Math.min(...values);
  const range = Math.max(...values) - low;
  const start = Date.parse(recent[0].date);
  const span = Date.parse(recent.at(-1)!.date) - start;
  const points = recent.map((e) => ({
    x: span ? 8 + (100 * (Date.parse(e.date) - start)) / span : 8,
    y: range ? 38 - (28 * (e.weight - low)) / range : 24,
  }));
  const end = points.at(-1)!;
  return (
    <div className="wr-preview">
      <svg viewBox="0 0 116 48" aria-hidden="true">
        <path
          d="M8 44H108"
          stroke="currentColor"
          strokeDasharray="3 4"
          opacity=".6"
        />
        {span > 0 && (
          <polyline
            points={points.map((pt) => pt.x + "," + pt.y).join(" ")}
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
          />
        )}
        <motion.circle
          key={recent.at(-1)!.id}
          cx={end.x}
          cy={end.y}
          initial={reduce ? false : { r: 3 }}
          animate={{ r: 5 }}
          transition={{ duration: reduce ? 0 : 0.18 }}
          fill="currentColor"
        />
      </svg>
      <span>{recent.at(-1)!.weight.toLocaleString("fi")} kg</span>
    </div>
  );
}

export function AfterWeight({
  adult,
  dog,
  entries,
  calculator = false,
}: {
  adult: boolean;
  dog?: string;
  entries: WeightMeasurement[];
  calculator?: boolean;
}) {
  const [mode, setMode] = useState<"signin" | "signup">();
  const [localOnly, setLocalOnly] = useState(false);
  const navigate = useNavigate();
  const reduce = useReducedMotion();
  const panel = useRef<HTMLDivElement>(null);
  const last = entries.at(-1);
  const previous = entries
    .slice(0, -1)
    .reverse()
    .find((row) => row.date !== last?.date);
  useEffect(() => {
    if (calculator) panel.current?.focus({ preventScroll: true });
  }, [calculator]);
  if (!last) return null;
  const delta = previous ? last.weight - previous.weight : 0;
  const target = adult
    ? "/weight-tracker?vaihe=aikuinen#uusi-punnitus"
    : "/weight-tracker#kasvukayra";
  const signIn = (action: "signin" | "signup") => {
    trackGrowth(
      action === "signup" ? "weight_signup_open" : "weight_login_open",
    );
    setMode(action);
  };
  return (
    <div className="wr wr-after" tabIndex={-1} ref={panel}>
      <div className="wr-marker">
        <motion.span
          aria-hidden
          initial={reduce ? false : { scale: 0.8 }}
          animate={{ scale: 1 }}
          transition={{ duration: reduce ? 0 : 0.18 }}
        >
          <Check size={17} strokeWidth={3} />
        </motion.span>
        {previous ? "Muutos edelliseen punnitukseen" : "Seuranta on alkanut"}
      </div>
      {calculator && <SavedPlot entries={entries} />}
      <p>
        {previous
          ? (delta > 0 ? "+" : "") +
            delta.toLocaleString("fi", { maximumFractionDigits: 2 }) +
            " kg"
          : "Näet muutoksen, kun kirjaat seuraavan punnituksen eri päivänä."}
      </p>
      {!dog && !localOnly && (
        <>
          <p>Tilillä näet mittaukset myös toisella laitteella.</p>
          <button
            type="button"
            className="wr-main"
            onClick={() => signIn("signup")}
          >
            {adult ? "Tallenna painot tilille" : "Tallenna kasvukäyrä tilille"}
          </button>
          <div className="wr-options">
            <button
              type="button"
              className="wr-text"
              onClick={() => signIn("signin")}
            >
              Kirjaudu
            </button>
            <button
              type="button"
              className="wr-text"
              onClick={() => setLocalOnly(true)}
            >
              Jatka tässä selaimessa
            </button>
          </div>
        </>
      )}
      {calculator && (
        <Link
          className="wr-link"
          to={target}
          state={dog ? { weightDog: dog } : undefined}
        >
          {adult ? "Katso painohistoria" : "Katso kasvukäyrä"}{" "}
          <ArrowRight size={17} aria-hidden />
        </Link>
      )}
      {previous && !adult && (
        <Link
          className="wr-link"
          to={dog ? "/puppy-book?osio=muistot" : "/muistokirja"}
        >
          Lisää kuva kasvutarinaan <ArrowRight size={16} aria-hidden />
        </Link>
      )}
      <Reminder dog={dog} adult={adult} />
      {mode && (
        <AuthenticationWrapper
          mode={mode}
          onClose={() => setMode(undefined)}
          onAuthSuccess={() =>
            navigate(
              adult
                ? "/weight-tracker?vaihe=aikuinen#siirra"
                : "/weight-tracker#siirra",
            )
          }
        />
      )}
    </div>
  );
}
