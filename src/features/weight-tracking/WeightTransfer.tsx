import { useEffect, useRef, useState } from "react";
import { CloudUpload, RefreshCw } from "lucide-react";
import { readTarget } from "./useOwnedDogs";
import { useGuestAuth } from "@/contexts/GuestAuthContext";
import { trackGrowth, trackGa4FirstWeight } from "@/utils/ga4";
import { formatDay } from "@/features/annual-book/model";
import {
  importMeasurements,
  TransferProblem,
  type DogChoice,
} from "./transfer";
import "./return.css";

export function DogTarget({
  dogs,
  defaultName,
}: {
  dogs: DogChoice[];
  defaultName?: string;
}) {
  const [choice, setChoice] = useState(
    dogs.length > 1 ? "" : (dogs[0]?.id ?? "new"),
  );
  return (
    <>
      {dogs.length > 0 && (
        <label>
          Valitse koira
          <select
            name="target"
            required
            value={choice}
            onChange={(event) => setChoice(event.target.value)}
          >
            <option value="" disabled>
              Valitse koira
            </option>
            {dogs.map((dog) => (
              <option value={dog.id} key={dog.id}>
                {dog.name}
              </option>
            ))}
            <option value="new">Lisää uusi koira</option>
          </select>
        </label>
      )}
      {choice === "new" && (
        <label>
          Uuden koiran nimi
          <input
            name="dogName"
            defaultValue={defaultName === "Pentuni" ? "" : defaultName}
            placeholder="Koiran nimi"
            required
            pattern=".*\S.*"
            maxLength={80}
            autoComplete="off"
          />
        </label>
      )}
    </>
  );
}

export function WeightTransfer({
  owner,
  dogs,
  adult,
  onSaved,
  onSkip,
}: {
  owner: string;
  dogs: DogChoice[];
  adult: boolean;
  onSaved: (dog: DogChoice, count: number, cleanupFailed: boolean) => void;
  onSkip: () => void;
}) {
  const {
    guestWeightEntries: entries,
    guestDogProfile: profile,
    removeTransferred,
  } = useGuestAuth();
  const [busy, setBusy] = useState(false);
  const pending = useRef(false);
  const [problem, setProblem] = useState("");
  const [excluded, setExcluded] = useState<string[]>([]);
  const selected = entries.filter((row) => !excluded.includes(row.id));
  const alert = useRef<HTMLParagraphElement>(null);
  useEffect(() => {
    if (problem)
      alert.current?.scrollIntoView?.({ block: "center", behavior: "instant" });
  }, [problem]);
  const seen = useRef(false);
  useEffect(() => {
    if (!seen.current) trackGrowth("weight_transfer_open");
    seen.current = true;
  }, []);

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (pending.current || !selected.length) return;
    pending.current = true;
    setBusy(true);
    setProblem("");
    try {
      const target = await readTarget(
        event.currentTarget,
        selected[selected.length - 1].id,
      );
      if (target.create && profile) {
        target.create.birthDate = profile.birthDate;
        target.create.breed = profile.breed;
      }
      const result = await importMeasurements(owner, target, selected);
      const name =
        target.create?.name ?? dogs.find((d) => d.id === target.id)?.name ?? "";
      let cleanupFailed = false;
      try {
        removeTransferred(selected);
      } catch {
        cleanupFailed = true;
      }
      onSaved({ id: target.id, name }, selected.length, cleanupFailed);
      if (result.added > 0) trackGrowth("weight_transfer_confirmed", "account");
      if (result.first_save)
        trackGa4FirstWeight(adult ? "adult" : "puppy", "account");
    } catch (error) {
      setProblem(
        (error instanceof TransferProblem
          ? error.message
          : "Yhteys katkesi. Yritä uudelleen.") +
          " Mittaukset säilyvät selaimessa.",
      );
      trackGrowth("weight_transfer_failed");
    } finally {
      pending.current = false;
      setBusy(false);
    }
  }
  return (
    <section className="wr wr-transfer" aria-labelledby="transfer-title">
      <CloudUpload size={27} aria-hidden />
      <h2 id="transfer-title">Siirrä punnitukset tilille</h2>
      <p>
        Tässä selaimessa on{" "}
        {entries.length === 1
          ? "yksi punnitus"
          : entries.length + " punnitusta"}
        . Valitse vain omalle koirallesi kuuluvat mittaukset. Muut jäävät
        selaimeen.
      </p>
      <form onSubmit={submit} aria-busy={busy}>
        <fieldset disabled={busy}>
          <DogTarget dogs={dogs} defaultName={profile?.name} />
          <details open={entries.length === 1 || !!problem}>
            <summary>
              Tarkista mittaukset ({selected.length}/{entries.length})
            </summary>
            {entries.map((row) => (
              <label key={row.id} className="wr-check">
                <input
                  type="checkbox"
                  checked={!excluded.includes(row.id)}
                  onChange={(event) => {
                    const include = event.target.checked;
                    setExcluded((old) =>
                      include
                        ? old.filter((id) => id !== row.id)
                        : [...old, row.id],
                    );
                  }}
                />
                {formatDay(row.date)} · {row.weight.toLocaleString("fi")} kg
              </label>
            ))}
          </details>
          {problem && (
            <p ref={alert} role="alert">
              {problem}
            </p>
          )}
          <button type="submit" className="wr-main" disabled={!selected.length}>
            {problem && <RefreshCw size={17} aria-hidden />}
            {busy ? "Tallennetaan…" : "Tallenna valitut tilille"}
          </button>
          <button type="button" className="wr-text" onClick={onSkip}>
            Jätä selaimeen ja jatka
          </button>
        </fieldset>
      </form>
    </section>
  );
}
