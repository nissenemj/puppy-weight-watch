import { useEffect, useRef, useState } from "react";
import { motion } from "framer-motion";
import {
  Car,
  Check,
  ChevronDown,
  CloudRain,
  Dog,
  Download,
  Sandwich,
  X,
  type LucideIcon,
} from "lucide-react";
import { trackGa4Hike } from "@/utils/ga4";
import {
  equipment,
  readPlan,
  revise,
  savePlan,
  type Option,
  type Plan,
} from "./packing";
import { PackArt } from "./PackArt";
import landscape from "@/assets/retki-map-landscape.webp";
import { makeCard } from "./retkiCard";
import "./packing.css";

const choices: [Option, string, LucideIcon][] = [
  ["duo", "Kaksi koiraa", Dog],
  ["car", "Autolla", Car],
  ["rain", "Sadetta", CloudRain],
  ["break", "Evästauko", Sandwich],
];

export function PackingList({ moving }: { moving: boolean }) {
  const [plan, setPlan] = useState(readPlan);
  const [customize, setCustomize] = useState(false);
  const [undo, setUndo] = useState<string[]>([]);
  const [temporary, setTemporary] = useState(false);
  const [card, setCard] = useState("");
  const [failed, setFailed] = useState(false);
  const [busy, setBusy] = useState(false);
  const revision = useRef(0);
  const started = useRef(false);
  const items = equipment(plan);
  const { packed, selected } = plan;
  const complete = packed.length === items.length;
  const scenery = useRef<HTMLImageElement>(null);
  const download = useRef<HTMLAnchorElement>(null);

  useEffect(
    () => () => {
      revision.current++;
      if (card) URL.revokeObjectURL(card);
    },
    [card],
  );

  function change(patch: Partial<Plan>) {
    const next = revise(plan, patch);
    revision.current++;
    setBusy(false);
    setCard("");
    setFailed(false);
    setUndo([]);
    setPlan(next);
    setTemporary(!savePlan(next));
  }

  async function prepareCard() {
    setFailed(false);
    setBusy(true);
    const previous = revision.current;
    try {
      const png = await makeCard(plan, scenery.current);
      if (previous !== revision.current) return;
      setCard(URL.createObjectURL(png));
    } catch {
      if (previous === revision.current) setFailed(true);
    } finally {
      if (previous === revision.current) setBusy(false);
    }
  }

  useEffect(() => {
    if (card) download.current?.focus({ preventScroll: true });
  }, [card]);

  return (
    <section
      className="retki-pack-checklist"
      role="group"
      aria-labelledby="pack-title"
    >
      <div className="pack-heading">
        <img
          ref={scenery}
          className="pack-landscape"
          src={landscape}
          width="768"
          height="960"
          alt=""
          decoding="async"
        />
        <div>
          <h3 id="pack-title">Oma pakkauslista</h3>
          <p role="status" aria-atomic="true">
            {complete
              ? "Kaikki mukana"
              : `${packed.length} / ${items.length} mukana`}
          </p>
        </div>
        <PackArt packed={packed} moving={moving} />
        <div className="pack-progress" aria-hidden="true">
          <motion.div
            initial={false}
            animate={{ scaleX: packed.length / items.length }}
            transition={{ duration: moving ? 0.21 : 0, ease: [0.2, 0, 0, 1] }}
          />
        </div>
      </div>
      <div
        className="pack-choices"
        role="group"
        aria-label="Muokkaa retken mukaan"
      >
        {choices.map(([id, name, Icon]) => {
          const active = selected.includes(id);
          return (
            <button
              key={id}
              type="button"
              aria-pressed={active}
              onClick={() =>
                change({
                  selected: active
                    ? selected.filter((value) => value !== id)
                    : [...selected, id],
                })
              }
            >
              {active ? (
                <Check size={17} aria-hidden />
              ) : (
                <Icon size={17} aria-hidden />
              )}
              {name}
            </button>
          );
        })}
      </div>
      <div className="pack-items">
        {items.map(({ id, name }) => {
          const checked = packed.includes(id);
          return (
            <label key={id}>
              <input
                type="checkbox"
                checked={checked}
                onChange={(event) => {
                  if (event.currentTarget.checked && !started.current) {
                    started.current = true;
                    trackGa4Hike("packing");
                  }
                  change({
                    packed: checked
                      ? packed.filter((value) => value !== id)
                      : [...packed, id],
                  });
                }}
              />
              <svg
                width="26"
                height="26"
                viewBox="0 0 26 26"
                aria-hidden="true"
              >
                <circle
                  cx="13"
                  cy="13"
                  r="11.5"
                  stroke="currentColor"
                  strokeWidth="1.5"
                  fill={checked ? "currentColor" : "none"}
                />
                <motion.path
                  d="M7.5 13.5 11 17 18.5 9"
                  stroke="#fff"
                  fill="none"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  initial={false}
                  animate={{
                    pathLength: checked ? 1 : 0,
                    opacity: checked ? 1 : 0,
                  }}
                  transition={{ duration: moving && checked ? 0.16 : 0 }}
                />
              </svg>
              <span>{name}</span>
            </label>
          );
        })}
      </div>
      <div className="pack-tools">
        <button
          type="button"
          onClick={() => setCustomize(!customize)}
          aria-expanded={customize}
          aria-controls="retki-custom"
        >
          {customize ? (
            <X size={16} aria-hidden />
          ) : (
            <ChevronDown size={16} aria-hidden />
          )}
          {customize ? "Sulje muokkaus" : "Retken nimi ja oma varuste"}
        </button>
        {(packed.length > 0 || undo.length > 0) && (
          <button
            type="button"
            onClick={() => {
              change({ packed: undo });
              setUndo(packed);
            }}
          >
            {undo.length ? "Peru nollaus" : "Nollaa rastit"}
          </button>
        )}
      </div>
      <div id="retki-custom" hidden={!customize}>
        <label>
          Retken nimi korttiin
          <input
            type="text"
            maxLength={32}
            placeholder="Esim. Aamuretki Nuuksiossa"
            autoComplete="off"
            value={plan.title}
            onChange={(event) => change({ title: event.target.value })}
          />
        </label>
        <label>
          Oma varuste
          <input
            type="text"
            maxLength={40}
            placeholder="Esim. Frodon lempipallo"
            autoComplete="off"
            value={plan.extra}
            onChange={(event) => change({ extra: event.target.value })}
          />
        </label>
      </div>
      <div className="pack-export">
        {card ? (
          <a ref={download} href={card} download="retkikortti.png">
            <Download size={18} aria-hidden /> Lataa retkikortti (PNG)
          </a>
        ) : (
          <button type="button" onClick={prepareCard} disabled={busy}>
            {busy ? "Tehdään korttia…" : "Tee retkikortti"}
          </button>
        )}
        <p>
          {temporary
            ? "Selain ei säilytä rastituksia."
            : "Lista säilyy tänään tässä välilehdessä."}{" "}
          Lataa lista kuvana, niin se kulkee mukana myös ilman verkkoa.
        </p>
      </div>
      {failed && (
        <p role="alert">
          Kuvan tekeminen ei onnistunut. Voit ottaa listasta kuvakaappauksen.
        </p>
      )}
      {card && (
        <img
          className="pack-preview"
          src={card}
          alt="Retkikortin esikatselu valitsemillasi varusteilla"
        />
      )}
    </section>
  );
}
