import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Images, Scale } from "lucide-react";
import { useGuestAuth } from "@/contexts/GuestAuthContext";
import { readScrapbook } from "@/features/annual-book/scrapbookStorage";
import type { ScrapbookDraft } from "@/features/annual-book/scrapbook";
import { localMemories } from "./story";
import { StoryView } from "./StoryView";

type Props = {
  draft?: ScrapbookDraft;
  initialDate?: string;
  onDay?: (day: string) => void;
  close: () => void;
};
export default function LocalStory({
  draft,
  initialDate,
  close,
  onDay,
}: Props) {
  const { guestWeightEntries, guestDogProfile, isGuest, isLoading } =
    useGuestAuth();
  const [stored, setStored] = useState<ScrapbookDraft | null | undefined>(
    draft,
  );
  const [failed, setFailed] = useState(false);
  const [join, setJoin] = useState<boolean>();
  useEffect(() => {
    if (draft) return;
    let active = true;
    readScrapbook()
      .then((data) => {
        if (active) setStored(data?.draft ?? null);
      })
      .catch(() => {
        if (active) setFailed(true);
      });
    return () => {
      active = false;
    };
  }, [draft]);
  if (failed)
    return (
      <p role="alert">
        Tämän selaimen kirjaa ei voitu lukea. Sulje muut Pentulaskurin
        välilehdet ja avaa tarina uudelleen.
      </p>
    );
  if (stored === undefined || isLoading)
    return <p role="status">Etsitään tämän selaimen muistoja…</p>;
  const memories = stored ? localMemories(stored) : [];
  const name = stored?.puppyName.trim() || "Kokeilukirja";
  const weights = isGuest ? guestWeightEntries : [];
  if (memories.length && weights.length && join === undefined)
    return (
      <div className="gs-join">
        <h3>Ovatko nämä saman koiran tietoja?</h3>
        <div>
          <Images aria-hidden />
          <span>
            {name} · {memories.length}{" "}
            {memories.length === 1 ? "muisto" : "muistoa"}
          </span>
        </div>
        <div>
          <Scale aria-hidden />
          <span>
            {guestDogProfile?.name || "Painonseuranta"} · {weights.length}{" "}
            {weights.length === 1 ? "punnitus" : "punnitusta"}
          </span>
        </div>
        <p>
          Tiedot yhdistetään vain tämän katselun ajaksi. Kuvat pysyvät tässä
          selaimessa.
        </p>
        <button type="button" onClick={() => setJoin(true)}>
          Yhdistä katselun ajaksi
        </button>
        <button type="button" onClick={() => setJoin(false)}>
          Näytä vain muistot
        </button>
      </div>
    );
  const combined = join !== false && isGuest;
  return (
    <>
      <p className="gs-name">{name} · Tässä selaimessa</p>
      <StoryView
        input={{
          name,
          memories,
          weights: combined ? weights : [],
          birth: combined ? guestDogProfile?.birthDate : undefined,
        }}
        initialDate={initialDate}
        onDay={onDay}
      />
      <div className="gs-actions">
        {draft ? (
          <button type="button" onClick={close}>
            Palaa sivun muokkaukseen
          </button>
        ) : (
          <Link to="/puppy-book-landing#kokeile-kantta">
            <Images size={17} aria-hidden /> Lisää päivätty kuva
          </Link>
        )}
        {draft && isGuest && (
          <Link to="/weight-tracker#uusi-punnitus">
            <Scale size={17} aria-hidden /> Kirjaa paino
          </Link>
        )}
        {!memories.length && (
          <Link to="/muistokirja?tila=kasvutarina">Katso Nupun esimerkki</Link>
        )}
      </div>
    </>
  );
}
