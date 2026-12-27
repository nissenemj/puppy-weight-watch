import { useCallback, useEffect, useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import {
  fetchObservations,
  ordered,
  removeObservation,
  saveObservation,
  type ObservationDraft,
  type Snapshot,
} from "./observations";
const keyFor = (owner: string, dog: string) =>
  ["observations", owner, dog] as const;
export function useObservations(owner: string, dog: string) {
  const client = useQueryClient();
  const key = keyFor(owner, dog);
  const enabled = !!(owner && dog);
  const [online, setOnline] = useState(() => navigator.onLine);
  const query = useQuery({
    queryKey: key,
    queryFn: ({ signal }) =>
      fetchObservations(
        { owner, dog },
        signal,
        client.getQueryData<Snapshot>(key),
      ),
    enabled,
    gcTime: 0,
    staleTime: 0,
    retry: false,
    networkMode: "always",
    refetchInterval: online ? 15000 : false,
    refetchIntervalInBackground: false,
    refetchOnWindowFocus: "always",
    refetchOnReconnect: "always",
  });
  const refresh = useCallback(
    () =>
      client.invalidateQueries({ queryKey: keyFor(owner, dog), exact: true }),
    [client, owner, dog],
  );
  useEffect(() => {
    if (!enabled) return;
    function connected() {
      setOnline(true);
      void refresh();
    }
    function disconnected() {
      setOnline(false);
    }
    function focus() {
      if (!document.hidden && navigator.onLine) void refresh();
    }
    window.addEventListener("online", connected);
    window.addEventListener("offline", disconnected);
    window.addEventListener("focus", focus);
    return () => {
      window.removeEventListener("online", connected);
      window.removeEventListener("offline", disconnected);
      window.removeEventListener("focus", focus);
    };
  }, [enabled, refresh]);
  async function patch(id: string, added?: Snapshot["rows"][number]) {
    // Stop stale reads before applying the server's acknowledgement.
    await client.cancelQueries({ queryKey: key, exact: true });
    client.setQueryData<Snapshot>(key, (prev) => {
      if (!prev) return undefined;
      const rows = prev.rows.filter((r) => r.id !== id);
      if (added) rows.push(added);
      return { rows: ordered(rows), stamp: "" };
    });
    void refresh();
  }
  return {
    enabled,
    online,
    rows: query.data?.rows ?? [],
    failed: query.isError,
    loading: query.isPending && enabled,
    fetching: query.isFetching,
    refresh,
    async save(draft: ObservationDraft) {
      if (!enabled || !navigator.onLine)
        throw Error("Ei verkkoyhteyttä. Yritä uudelleen, kun yhteys palaa.");
      const row = await saveObservation({ owner, dog }, draft);
      await patch(row.id, row);
      return row;
    },
    async remove(id: string) {
      if (!enabled || !navigator.onLine)
        throw Error("Poistaminen vaatii verkkoyhteyden.");
      try {
        await removeObservation({ owner, dog }, id);
      } catch (err) {
        void refresh();
        throw err;
      }
      await patch(id);
    },
  };
}
