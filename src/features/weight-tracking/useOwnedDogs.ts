import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import {
  type DogChoice,
  type Destination,
  transferId,
  TransferProblem,
} from "./transfer";
export function useOwnedDogs(owner?: string) {
  const [result, setResult] = useState<{
    owner: string;
    dogs: DogChoice[] | null;
  }>();
  const [attempt, setAttempt] = useState(0);
  useEffect(() => {
    if (!owner) {
      setResult(undefined);
      return;
    }
    let active = true;
    async function read(owner: string) {
      try {
        const { data, error } = await supabase
          .from("dogs")
          .select("id,name")
          .eq("user_id", owner)
          .order("created_at", { ascending: true });
        if (active) setResult({ owner, dogs: error ? null : data });
      } catch {
        if (active) setResult({ owner, dogs: null });
      }
    }
    void read(owner);
    return () => {
      active = false;
    };
  }, [owner, attempt]);
  return {
    dogs: result?.owner === owner ? result?.dogs : undefined,
    retry() {
      setResult(undefined);
      setAttempt((n) => n + 1);
    },
  };
}

export async function readTarget(
  form: HTMLFormElement,
  seed: string,
): Promise<Destination> {
  const fields = new FormData(form);
  const target = fields.get("target");
  if (target && target !== "new") return { id: String(target) };
  const name = String(fields.get("dogName") ?? "").trim();
  if (!name) throw new TransferProblem("Kirjoita koiran nimi.");
  return { id: await transferId("dog/" + seed), create: { name } };
}
