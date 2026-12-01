import { PhotoCredit } from "@/components/PhotoCredit";
import { sandMemory, type BookPhotoMemory } from "@/features/annual-book/exampleSpreads";

export function BookPhotoSpread({
  animated = false,
  memory = sandMemory,
}: {
  animated?: boolean;
  memory?: BookPhotoMemory;
}) {
  return (
    <figure
      className={`editorial-spread${animated ? " editorial-spread-animated" : ""}`}
    >
      <div className="editorial-print">
        <img
          src={memory.src}
          width={memory.width}
          height={memory.height}
          alt={memory.alt}
          style={{ objectPosition: memory.position }}
          loading="lazy"
          decoding="async"
        />
      </div>
      <figcaption>
        <span>{memory.category}</span>
        <strong>{memory.title}</strong>
        <p>{memory.caption}</p>
        <PhotoCredit />
      </figcaption>
    </figure>
  );
}
