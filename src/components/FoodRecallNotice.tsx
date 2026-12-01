import { foodRecalls } from "@/data/foodRecalls";

export function FoodRecallNotice({ foodId, productUrl }: { foodId: string; productUrl?: string }) {
  const recall = foodRecalls[foodId] ?? (productUrl ? foodRecalls[productUrl] : undefined);
  if (!recall) return null;
  return (
    <aside className="my-3 rounded-md border border-amber-400 bg-amber-50 p-4 text-amber-950" aria-label="Takaisinveto">
      <strong>Takaisinveto – tarkista pakkauksen erätunnus</strong>
      <p>{recall.batches}</p>
      <a className="site-link" href={recall.sourceUrl}>Tarkista Ruokaviraston tiedote ja toimintaohje</a>
    </aside>
  );
}
