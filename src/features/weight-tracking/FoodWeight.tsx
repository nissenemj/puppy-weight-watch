import { useId, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { Plus, Minus, Scale } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useGuestAuth } from "@/contexts/GuestAuthContext";
import { localDay } from "@/utils/localDay";
import {
  trackGrowth,
  trackGa4FirstWeight,
  trackGa4WeightFollowUp,
} from "@/utils/ga4";
import { DogTarget } from "./WeightTransfer";
import { readTarget, useOwnedDogs } from "./useOwnedDogs";
import { importMeasurements, TransferProblem } from "./transfer";
import {
  compareMeasurements,
  isWeightFollowUp,
  parseMeasuredWeight,
  secondWithinFortnight,
  type WeightMeasurement,
} from "./measurements";
import { AfterWeight } from "./AfterWeight";

export function FoodWeight({ adult = false }: { adult?: boolean }) {
  const [open, setOpen] = useState(false);
  const target = adult
    ? "/weight-tracker?vaihe=aikuinen#uusi-punnitus"
    : "/weight-tracker#uusi-punnitus";
  const label = adult
    ? "Seuraa aikuisen koiran painoa"
    : "Tallenna pennun paino";
  const id = useId();
  return (
    <div className="wr wr-food">
      <button
        type="button"
        className="wr-link"
        aria-expanded={open}
        aria-controls={id}
        onClick={() => {
          if (!open) trackGrowth("food_weight_open");
          setOpen(!open);
        }}
      >
        <Scale size={19} aria-hidden /> Kirjaa tämän päivän paino
        {open ? (
          <Minus size={17} aria-hidden />
        ) : (
          <Plus size={17} aria-hidden />
        )}
      </button>
      <div id={id} hidden={!open}>
        {open && <QuickForm adult={adult} />}
      </div>
      {!open && (
        <Link
          to={target}
          className="site-link"
          onClick={() => trackGrowth("food_weight_open")}
        >
          {label}
        </Link>
      )}
    </div>
  );
}

function QuickForm({ adult }: { adult: boolean }) {
  const { user, isLoading, guestWeightEntries } = useGuestAuth();
  const { dogs, retry } = useOwnedDogs(user?.id);
  if (isLoading || (user && dogs === undefined)) return <p>Haetaan tietoja…</p>;
  if (user && !dogs)
    return (
      <button className="wr-text" type="button" onClick={retry}>
        Hae koirat uudelleen
      </button>
    );
  return (
    <>
      {user && guestWeightEntries.length > 0 && (
        <Link
          className="site-link"
          to={
            adult
              ? "/weight-tracker?vaihe=aikuinen#siirra"
              : "/weight-tracker#siirra"
          }
        >
          Siirrä tämän selaimen punnitukset tilille
        </Link>
      )}
      <Recording key={user?.id ?? "local"} adult={adult} dogs={dogs ?? []} />
    </>
  );
}

function Recording({
  adult,
  dogs,
}: {
  adult: boolean;
  dogs: { id: string; name: string }[];
}) {
  const { user, guestWeightEntries, addGuestWeightEntry } = useGuestAuth();
  const [kg, setKg] = useState("");
  const [problem, setProblem] = useState("");
  const [saved, setSaved] = useState<{
    row: WeightMeasurement;
    dog?: string;
    previous?: WeightMeasurement[];
  }>();
  const [busy, setBusy] = useState(false);
  const pending = useRef(false);
  const request = useRef<{ key: string; id: string }>();
  const stage = adult ? "adult" : "puppy";
  const input = useRef<HTMLInputElement>(null);

  async function save(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (pending.current) return;
    const weight = parseMeasuredWeight(kg);
    if (!weight) {
      setProblem(
        "Anna mitattu paino kiloina, esimerkiksi 4,25. Käytä enintään kahta desimaalia. Painon tulee olla yli 0 ja enintään 200 kg.",
      );
      input.current?.focus();
      return;
    }
    const now = new Date();
    const date = localDay(now);
    pending.current = true;
    setBusy(true);
    setProblem("");
    try {
      const key = date + ":" + weight;
      if (request.current?.key !== key)
        request.current = { key, id: crypto.randomUUID() };
      const row = { id: request.current.id, date, weight };
      if (!user) {
        if (guestWeightEntries.some((entry) => entry.date === date))
          throw new TransferProblem(
            "Tälle päivälle on jo paino. Voit muokata sitä painonseurannassa.",
          );
        if (addGuestWeightEntry(weight, date))
          trackGa4FirstWeight(stage, "browser");
        else if (isWeightFollowUp(guestWeightEntries, now)) {
          trackGa4WeightFollowUp(stage, "browser");
          if (secondWithinFortnight(guestWeightEntries, now))
            trackGrowth("weight_second_14d", "browser");
        }
        setSaved({ row });
      } else {
        const target = await readTarget(event.currentTarget, row.id);
        const { data: prior, error } = target.create
          ? { data: [], error: null }
          : await supabase
              .from("weight_entries")
              .select("id,weight,date,created_at")
              .eq("user_id", user.id)
              .eq("dog_id", target.id)
              .order("date", { ascending: true });
        if (error || !prior)
          throw new TransferProblem(
            "Aiempia punnituksia ei voitu tarkistaa. Kokeile uudelleen.",
          );
        const previous = prior
          .map((r) => ({ ...r, created_at: r.created_at ?? undefined }))
          .sort(compareMeasurements);
        const result = await importMeasurements(user.id, target, [row]);
        if (result.first_save) trackGa4FirstWeight(stage, "account");
        else if (result.added && isWeightFollowUp(previous, now)) {
          trackGa4WeightFollowUp(stage, "account");
          if (secondWithinFortnight(previous, now))
            trackGrowth("weight_second_14d", "account");
        }
        setSaved({
          row,
          dog: target.id,
          previous: previous.filter((item) => item.date !== date),
        });
        if (!result.added) return;
      }
      trackGrowth("food_weight_saved", user ? "account" : "browser");
    } catch (error) {
      setProblem(
        error instanceof TransferProblem
          ? error.message
          : "Painoa ei voitu tallentaa. Tarkista selaimen asetukset ja yhteys. Voit yrittää uudelleen.",
      );
    } finally {
      pending.current = false;
      setBusy(false);
    }
  }

  if (saved)
    return (
      <>
        <p role="status">
          {saved.row.weight.toLocaleString("fi")} kg tallessa{" "}
          {user ? "tilillä" : "tässä selaimessa"}.
        </p>
        <AfterWeight
          adult={adult}
          calculator
          dog={saved.dog}
          entries={
            user
              ? [...(saved.previous ?? []), saved.row]
              : [...guestWeightEntries].sort(compareMeasurements)
          }
        />
      </>
    );

  return (
    <form onSubmit={save} aria-label="Punnitus laskurin tuloksesta">
      <p>
        Kirjaa vaa’an lukema. Laskurin painoluokka tai tavoitepaino voi olla
        eri. {!user && "Paino tallentuu tähän selaimeen."}
      </p>
      <fieldset disabled={busy}>
        {user && <DogTarget dogs={dogs} />}
        <label>
          Tänään mitattu paino (kg)
          <input
            ref={input}
            inputMode="decimal"
            autoComplete="off"
            placeholder="Esim. 4,25"
            value={kg}
            onChange={(event) => setKg(event.target.value)}
          />
        </label>
        {problem && <p role="alert">{problem}</p>}
        <button className="wr-main" type="submit">
          {busy ? "Tallennetaan…" : "Kirjaa punnitus"}
        </button>
      </fieldset>
    </form>
  );
}
