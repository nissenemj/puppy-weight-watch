import { PhotoCredit } from "@/components/PhotoCredit";
import catPhoto from "@/assets/guide-photos/kissa-ja-pentu.webp";
import dogsPhoto from "@/assets/guide-photos/koirat-leikissa.webp";
import donkeyPhoto from "@/assets/guide-photos/aasi-aidalla.webp";
import trolleyPhoto from "@/assets/guide-photos/ostoskarryt.webp";
import "@/styles/socialization-photos.css";

const photos = [
  {
    src: catPhoto,
    height: 896,
    focus: "50% 58%",
    alt: "Valkoharmaa kissa ja ruskea pentu istuvat vierekkäin nurmikolla. Taustalla näkyy toinen koira.",
    title: "Kissan kanssa pihalla",
    tip: "Anna kissan valita etäisyys. Jätä sille vapaa kulkureitti, jos se haluaa lähteä.",
  },
  {
    src: dogsPhoto,
    height: 896,
    focus: "50% 65%",
    alt: "Vaalea ja tumma kiharatukkainen koira juoksevat rinnakkain nurmikolla.",
    title: "Leikkihetki koirakaverin kanssa",
    tip: "Pidä välillä pieni tauko ja katso, haluavatko molemmat koirat palata leikkiin.",
  },
  {
    src: donkeyPhoto,
    height: 896,
    focus: "50% 58%",
    alt: "Hihnassa oleva pentu katsoo harmaata aasia, joka kurkottaa turpaansa puuaidan alta.",
    title: "Aasi aidan takana",
    tip: "Aasia voi katsella kauempaakin. Pysykää aidan ulkopuolella ja anna pennun perääntyä, jos se haluaa.",
  },
  {
    src: trolleyPhoto,
    height: 1195,
    focus: "50% 61%",
    alt: "Pentu istuu oranssireunaisissa ostoskärryissä kaupan kylmähyllyjen vieressä.",
    title: "Kärryjen kolinaa",
    tip: "Ohikulkevien kärryjen ääntä ja liikettä voi ihmetellä jo kaupan pihalla. Valitse rauhallinen paikka sivummalta.",
  },
];

export default function SocializationPhotos() {
  return (
    <section id="kohtaamisia-arjessa" className="socialization-photos" aria-labelledby="kohtaamiset-title">
      <h2 id="kohtaamiset-title">Kohtaamisia pennun arjessa</h2>
      <p>Uuteen ääneen, eläimeen tai paikkaan saa tutustua ihan vain katselemalla.</p>
      <div className="socialization-photo-grid">
        {photos.map((photo) => (
          <figure key={photo.src}>
            <img
              src={photo.src}
              width={672}
              height={photo.height}
              loading="lazy"
              decoding="async"
              alt={photo.alt}
              style={{ objectPosition: photo.focus }}
            />
            <figcaption>
              <h3>{photo.title}</h3>
              <p>{photo.tip}</p>
              <PhotoCredit />
            </figcaption>
          </figure>
        ))}
      </div>
    </section>
  );
}
