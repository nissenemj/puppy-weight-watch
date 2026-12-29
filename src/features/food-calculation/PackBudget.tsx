import { useEffect, useId, useRef, useState } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { ArrowDown, Minus, Plus } from "lucide-react";
import { trackGrowth } from "@/utils/ga4";
import { cost, estimate, interval, type Daily, type Pack } from "./pack";
import "./food-tools.css";

function Supply({ days }: { days: Daily }) {
  const reduce = useReducedMotion();
  const bar = (n: number) => (
    <motion.span
      initial={false}
      animate={{ scaleX: Math.min(1, n / 30) }}
      transition={{ duration: reduce ? 0 : 0.19, ease: "easeOut" }}
    />
  );
  return (
    <div className="pc-supply" aria-hidden="true">
      <div>
        {bar(days.high)}
        {bar(days.low)}
      </div>
      <span>Tänään</span>
      <span>15 pv</span>
      <span>30 pv</span>
    </div>
  );
}

function PackLine({
  name,
  value,
  change,
  daily,
  pouchGrams,
}: {
  name: string;
  value: Pack;
  change: (next: Pack) => void;
  daily: Daily;
  pouchGrams?: number;
}) {
  const id = useId();
  const quote = estimate(value, daily, pouchGrams);
  const badSize = Boolean(value.size && !quote);
  const badPrice = Boolean(value.price && quote && quote.perKg === null);
  const sizeName = pouchGrams ? "Pusseja (kpl)" : "Koko (kg)";
  return (
    <fieldset className="pc-line">
      <legend>{name}</legend>
      <div className="pc-fields">
        <label>
          {sizeName}
          <input
            inputMode={pouchGrams ? "numeric" : "decimal"}
            value={value.size}
            autoComplete="off"
            placeholder={pouchGrams ? "Esim. 12" : "Esim. 3,5"}
            aria-invalid={badSize}
            aria-describedby={badSize ? id + "-size" : undefined}
            onChange={(e) => change({ ...value, size: e.target.value })}
          />
        </label>
        <label>
          Hinta (€)
          <input
            inputMode="decimal"
            value={value.price}
            autoComplete="off"
            placeholder="Esim. 25"
            aria-invalid={badPrice}
            aria-describedby={badPrice ? id + "-price" : undefined}
            onChange={(e) => change({ ...value, price: e.target.value })}
          />
        </label>
      </div>
      {badSize && (
        <p id={id + "-size"}>
          {pouchGrams
            ? "Anna 1–1 000 kokonaista pussia."
            : "Anna 0,001–100 kg, enintään kolme desimaalia."}
        </p>
      )}
      {badPrice && (
        <p id={id + "-price"}>Anna 0,01–9 999 €, enintään kaksi desimaalia.</p>
      )}
      <div aria-live="polite" aria-atomic="true">
        {quote && (
          <>
            <div className="pc-answer">
              Riittää noin <strong>{interval(quote.days)}</strong>
            </div>
            <Supply days={quote.days} />
            {quote.perKg !== null && (
              <dl className="pc-cost">
                <div>
                  <dt>Päivässä</dt>
                  <dd>{interval(cost(quote.perKg, daily, 1), true)}</dd>
                </div>
                <div>
                  <dt>30 päivässä</dt>
                  <dd>{interval(cost(quote.perKg, daily, 30), true)}</dd>
                </div>
              </dl>
            )}
          </>
        )}
      </div>
    </fieldset>
  );
}

const blank = { size: "", price: "" };

export function PackBudget({
  grams,
  upper,
  pouchGrams,
  mixed,
  shopId,
}: {
  grams: number;
  upper?: number | null;
  pouchGrams?: number;
  mixed?: boolean;
  shopId?: string;
}) {
  const [first, setFirst] = useState(blank);
  const [second, setSecond] = useState(blank);
  const [compare, setCompare] = useState(false);
  const id = useId();
  const daily = { low: grams, high: upper ?? grams };
  const a = estimate(first, daily, pouchGrams)?.perKg;
  const b = compare ? estimate(second, daily, pouchGrams)?.perKg : null;
  const diff = a != null && b != null ? b - a : null;
  const logged = useRef(new Set<string>());
  const priced = a != null;
  const compared = diff !== null;
  useEffect(() => {
    // Count each valid interaction once per result, never the entered values.
    const timer = window.setTimeout(() => {
      for (const event of ["food_pack_priced", "food_pack_compared"] as const) {
        if (
          (event === "food_pack_priced" ? priced : compared) &&
          !logged.current.has(event)
        ) {
          logged.current.add(event);
          trackGrowth(event);
        }
      }
    }, 450);
    return () => window.clearTimeout(timer);
  }, [priced, compared]);
  if (grams <= 0) return null;
  return (
    <details
      className="pc-budget"
      onToggle={(e) => {
        if (e.currentTarget.open) trackGrowth("food_pack_open");
      }}
    >
      <summary>Riittävyys ja hinta</summary>
      <p>
        {mixed && "Vain märkäruoka. Nappulat eivät sisälly hintaan. "}
        {pouchGrams
          ? `Syötä ${pouchGrams} g:n pussien määrä ja koko pakkauksen hinta.`
          : "Syötä pakkauksen koko ja halutessasi koko pakkauksen hinta."}
      </p>
      {shopId && (
        <button
          className="pc-compare"
          type="button"
          onClick={() => {
            const shop = document.getElementById(shopId);
            if (!shop) return;
            trackGrowth("food_pack_shop_open");
            shop.focus({ preventScroll: true });
            shop.scrollIntoView({ block: "start" });
          }}
        >
          Mainos · Katso kaupan vaihtoehdot <ArrowDown size={18} aria-hidden />
        </button>
      )}
      <PackLine
        name="Pakkaus A"
        value={first}
        change={setFirst}
        daily={daily}
        pouchGrams={pouchGrams}
      />
      <button
        type="button"
        className="pc-compare"
        aria-expanded={compare}
        aria-controls={id}
        onClick={() => setCompare(!compare)}
      >
        {compare ? (
          <Minus size={18} aria-hidden />
        ) : (
          <Plus size={18} aria-hidden />
        )}
        {compare ? "Sulje vertailu" : "Vertaa toiseen pakkaukseen"}
      </button>
      <div hidden={!compare} id={id}>
        {compare && (
          <PackLine
            name="Pakkaus B"
            value={second}
            change={setSecond}
            daily={daily}
            pouchGrams={pouchGrams}
          />
        )}
        <div role="status" className="pc-saving">
          {diff !== null &&
            (Math.abs(diff) < 1e-9
              ? "Sama kilohinta."
              : `Pakkaus ${diff > 0 ? "A" : "B"} on edullisempi. Ero 30 päivässä noin ${interval(cost(Math.abs(diff), daily, 30), true)}.`)}
        </div>
      </div>
      <p>
        Arvio perustuu yllä olevaan päiväannokseen. Hinta kuvaa syötyä määrää.
        Kaupassa maksat kokonaisista pakkauksista.
      </p>
    </details>
  );
}
