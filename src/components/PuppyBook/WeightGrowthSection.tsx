import { lazy, Suspense } from "react";
import { Link } from "react-router-dom";
import "@/features/growth-story/story.css";

const OwnerStory = lazy(() => import("@/features/growth-story/OwnerStory"));

export default function WeightGrowthSection({
  bookId,
  owner,
  addPhoto,
}: {
  bookId: string;
  owner: string;
  addPhoto: () => void;
}) {
  return (
    <div className="gs-book">
      <header className="gs-title">
        <h2>Kasvutarina</h2>
        <Link to="/muistokirja?tila=kasvutarina">Nupun esimerkki</Link>
      </header>
      <Suspense fallback={<p role="status">Avataan kasvutarinaa…</p>}>
        <OwnerStory owner={owner} book={bookId} addPhoto={addPhoto} />
      </Suspense>
    </div>
  );
}
