import { z } from "zod";
import { trackGa4MemorySaved } from "@/utils/ga4";
import { isPersonalMemory, scrapbookDraftSchema, type ScrapbookDraft } from "./scrapbook";

export const SCRAPBOOK_DATABASE = "pentulaskuri-local-scrapbook";
const STORE = "drafts";
const KEY = "public-trial";
const PREVIOUS_KEY = "before-restore";
const recordSchema = z
  .object({
    revision: z.number().int().positive(),
    draft: scrapbookDraftSchema,
  })
  .strict();
export type SavedScrapbook = z.infer<typeof recordSchema>;
export class ScrapbookConflict extends Error {
  constructor() {
    super(
      "Toinen välilehti tallensi uudemman luonnoksen. Lataa tallennettu luonnos ennen jatkamista.",
    );
  }
}
function parseRecord(value: unknown): SavedScrapbook | null {
  if (value === undefined) return null;
  const checked = recordSchema.safeParse(value);
  if (!checked.success)
    throw new Error(
      "Tallennettu luonnos on eri versiota tai sitä ei voitu lukea. Sitä ei korvattu.",
    );
  return checked.data;
}
function openDatabase(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    if (!globalThis.indexedDB) {
      reject(new Error("Selaimen luonnostallennus ei ole käytettävissä."));
      return;
    }
    const request = indexedDB.open(SCRAPBOOK_DATABASE, 1);
    request.onupgradeneeded = () => request.result.createObjectStore(STORE);
    request.onerror = () =>
      reject(
        new Error(
          "Selaimen luonnosta ei saatu avattua. Tarkista selaimen tallennustilan käyttöoikeus.",
        ),
      );
    request.onblocked = () =>
      reject(
        new Error(
          "Toinen välilehti estää luonnoksen avaamisen. Sulje vanha kokeiluvälilehti ja yritä uudelleen.",
        ),
      );
    request.onsuccess = () => {
      request.result.onversionchange = () => request.result.close();
      resolve(request.result);
    };
  });
}
async function readRecord(key: string): Promise<SavedScrapbook | null> {
  const db = await openDatabase();
  return new Promise((resolve, reject) => {
    const transaction = db.transaction(STORE, "readonly");
    const request = transaction.objectStore(STORE).get(key);
    transaction.oncomplete = () => {
      db.close();
      try {
        resolve(parseRecord(request.result));
      } catch (error) {
        reject(error);
      }
    };
    transaction.onabort = transaction.onerror = () => {
      db.close();
      reject(
        new Error("Luonnosta ei voitu lukea. Tallennettuja kuvia ei muutettu."),
      );
    };
  });
}
export const readScrapbook = () => readRecord(KEY);
export const readPreviousScrapbook = () => readRecord(PREVIOUS_KEY);

async function writeRecord(
  draft: ScrapbookDraft,
  expectedRevision: number,
  preservePrevious: boolean,
): Promise<number> {
  const checked = scrapbookDraftSchema.safeParse(draft);
  if (!checked.success)
    throw new Error(
      "Luonnosta ei voitu tallentaa. Tarkista sivujen tekstit ja päivämäärät.",
    );
  const db = await openDatabase();
  return new Promise((resolve, reject) => {
    const transaction = db.transaction(STORE, "readwrite");
    const store = transaction.objectStore(STORE);
    const request = store.get(KEY);
    let failure: Error | undefined;
    let nextRevision = 0;
    let addedMemory = false;
    request.onsuccess = () => {
      try {
        const current = parseRecord(request.result);
        if ((current?.revision ?? 0) !== expectedRevision)
          throw new ScrapbookConflict();
        nextRevision = expectedRevision + 1;
        if (!preservePrevious) {
          const previous = new Set(current?.draft.pages.filter(isPersonalMemory).map((page) => page.id));
          addedMemory = checked.data.pages.some((page) => isPersonalMemory(page) && !previous.has(page.id));
        }
        // Both records commit together. A quota error leaves the old book intact.
        if (preservePrevious && current) store.put(current, PREVIOUS_KEY);
        store.put({ revision: nextRevision, draft: checked.data }, KEY);
      } catch (error) {
        failure =
          error instanceof DOMException
            ? new Error(
                "Luonnos ei tallentunut. Selaimen tallennustila voi olla täynnä tai estetty. Kuvasi ovat edelleen tässä näkymässä.",
              )
            : error instanceof Error
              ? error
              : new Error("Tallennus epäonnistui.");
        transaction.abort();
      }
    };
    transaction.oncomplete = () => {
      db.close();
      resolve(nextRevision);
      if (addedMemory) trackGa4MemorySaved();
    };
    transaction.onabort = transaction.onerror = () => {
      db.close();
      reject(
        failure ??
          new Error(
            "Luonnos ei tallentunut. Selaimen tallennustila voi olla täynnä. Kuvasi ovat edelleen tässä näkymässä.",
          ),
      );
    };
  });
}

export const writeScrapbook = (draft: ScrapbookDraft, revision: number) =>
  writeRecord(draft, revision, false);
export const restoreScrapbook = (draft: ScrapbookDraft, revision: number) =>
  writeRecord(draft, revision, true);
