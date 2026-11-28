import sandPhoto from "@/assets/editorial-sand.webp";

export function BookPhotoSpread({ animated = false }: { animated?: boolean }) {
  return (
    <figure
      className={`editorial-spread${animated ? " editorial-spread-animated" : ""}`}
    >
      <div className="editorial-print">
        <img
          src={sandPhoto}
          width={640}
          height={853}
          alt="Pentu seisoo hiekalla kieli ulkona ja hiekkaa kuonossaan."
          loading="lazy"
          decoding="async"
        />
      </div>
      <figcaption>
        <span>Ulkoilu</span>
        <strong>Hiekkaa kuonossa.</strong>
        <p>Kieli ulkona ja tassut keskellä hiekkakasaa.</p>
      </figcaption>
    </figure>
  );
}
