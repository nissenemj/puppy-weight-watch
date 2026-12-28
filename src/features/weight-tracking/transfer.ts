import { supabase } from "@/integrations/supabase/client";
import { type WeightMeasurement } from "./measurements";

export type DogChoice = { id: string; name: string };
export type NewDog = { name: string; birthDate?: string; breed?: string };
export type Destination = { id: string; create?: NewDog };

export class TransferProblem extends Error {}

// Guest rows from older releases used non-UUID IDs. Use deterministic IDs
// for a retry after a network failure, including when another tab takes over.
export async function stableKey(key: string) {
  const digest = new Uint8Array(
    await crypto.subtle.digest("SHA-256", new TextEncoder().encode(key)),
  );
  return Array.from(digest.slice(0, 16), (n) =>
    n.toString(16).padStart(2, "0"),
  ).join("");
}

export async function transferId(source: string) {
  const key = await stableKey("pentulaskuri/measurement/" + source);
  return [
    key.slice(0, 8),
    key.slice(8, 12),
    "8" + key.slice(13, 16),
    "a" + key.slice(17, 20),
    key.slice(20),
  ].join("-");
}

export async function importMeasurements(
  owner: string,
  destination: Destination,
  snapshot: WeightMeasurement[],
) {
  const rows = await Promise.all(
    snapshot.map(async ({ id, date, weight }) => ({
      id: await transferId(id),
      date,
      weight,
    })),
  );
  const { create, id } = destination;
  const { data, error } = await supabase
    .rpc("import_weight_measurements", {
      p_owner: owner,
      p_dog: id,
      p_entries: rows,
      p_name: create?.name,
      p_birth: create?.birthDate || undefined,
      p_breed: create?.breed,
    })
    .single();
  if (error?.message === "day_conflict") {
    const day = snapshot.find((r) => r.date === error.details)?.date;
    const when = day ? day.split("-").reverse().join(".") : "samana päivänä";
    throw new TransferProblem(
      "Tilillä on jo eri paino " +
        when +
        ". Tarkista mittaus painonseurannasta tai jätä se pois siirrosta.",
    );
  }
  if (
    error ||
    !data ||
    !Array.isArray(data.accepted) ||
    data.accepted.length !== rows.length ||
    rows.some((row, i) => row.id !== data.accepted[i])
  ) {
    throw new TransferProblem(
      "Tallennusta ei voitu vahvistaa. Tarkista koira ja verkkoyhteys ja yritä uudelleen.",
    );
  }
  return data;
}
