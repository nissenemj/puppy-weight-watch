import { PhotoCredit } from "@/components/PhotoCredit";
import { sandMemory, type BookPhotoMemory } from "@/features/annual-book/sandMemory";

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
      <div className="editorial-print" key={memory.src}>
        <img
          src={memory.preview}
          width={memory.width}
          height={memory.height}
          alt={memory.alt}
          style={{ objectPosition: memory.position }}
          decoding="sync"
        />
        {/* Replace only the matching preview. A failed or delayed request leaves it intact. */}
        <img
          src={memory.src}
          width={memory.width}
          height={memory.height}
          alt=""
          aria-hidden="true"
          style={{ objectPosition: memory.position }}
          loading={animated ? "eager" : "lazy"}
          decoding="async"
          onLoad={event => event.currentTarget.classList.add("editorial-original-ready")}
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
