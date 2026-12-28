import { useState, useEffect, useRef } from "react";
import { Link, useLocation, useSearchParams } from "react-router-dom";
import AuthenticationWrapper from "@/components/AuthenticationWrapper";
import ModernPuppyWeightTracker from "@/components/ModernPuppyWeightTracker";
import VeterinaryDisclaimer from "@/components/VeterinaryDisclaimer";
import { useGuestAuth } from "@/contexts/GuestAuthContext";
import { useOwnedDogs } from "@/features/weight-tracking/useOwnedDogs";
import { WeightTransfer } from "@/features/weight-tracking/WeightTransfer";
import { reminderKey } from "@/features/weight-tracking/calendar";
import { type DogChoice } from "@/features/weight-tracking/transfer";
import { completeWeightAuth, trackGrowth } from "@/utils/ga4";
import { ArrowRight, ChartSpline } from "lucide-react";
import { PageIntro } from "@/components/PageIntro";
import SEO from "@/components/SEO";
import "@/styles/adult-food.css";
import "@/features/weight-tracking/growth.css";

function ReminderLogin() {
  const [open, setOpen] = useState(false);
  return (
    <>
      <button type="button" className="wr-main" onClick={() => setOpen(true)}>
        Kirjaudu sisään
      </button>
      {open && (
        <AuthenticationWrapper
          mode="signin"
          onClose={() => setOpen(false)}
          onAuthSuccess={() => setOpen(false)}
        />
      )}
    </>
  );
}

function WeightTrackerPage() {
  const { user, isLoading } = useGuestAuth();
  const { hash, state, search } = useLocation();
  const reminder = /^#punnitus-([0-9a-f]{32}|local)$/.exec(hash)?.[1];
  const seen = useRef("");
  useEffect(() => {
    if (user) completeWeightAuth(user.created_at);
    if (reminder && seen.current !== reminder) {
      seen.current = reminder;
      trackGrowth("weight_reminder_return");
    }
  }, [user, reminder]);
  if (isLoading) return <p role="status">Ladataan painonseurantaa…</p>;
  return (
    <WeightJourney
      key={(user?.id ?? "guest") + (reminder ?? "")}
      owner={user?.id}
      reminder={reminder}
      preferred={state?.weightDog}
      adult={new URLSearchParams(search).get("vaihe") === "aikuinen"}
    />
  );
}

function WeightJourney({
  owner,
  reminder,
  preferred,
  adult: isAdult,
}: {
  owner?: string;
  reminder?: string;
  preferred?: string;
  adult: boolean;
}) {
  const [searchParams, setSearchParams] = useSearchParams();
  const { guestWeightEntries } = useGuestAuth();
  const { dogs, retry } = useOwnedDogs(owner);
  const [skip, setSkip] = useState(false);
  const [transferred, setTransferred] = useState<{
    dog: DogChoice;
    count: number;
    cleanupFailed: boolean;
  }>();
  const [matched, setMatched] = useState<DogChoice | null>();
  const targeted = reminder && reminder !== "local" ? reminder : undefined;
  const { hash } = useLocation();
  useEffect(() => {
    if (!targeted || !dogs) return;
    let active = true;
    Promise.all(dogs.map((dog) => reminderKey(dog.id)))
      .then((keys) => {
        if (active) setMatched(dogs[keys.indexOf(targeted)] ?? null);
      })
      .catch(() => {
        if (active) setMatched(null);
      });
    return () => {
      active = false;
    };
  }, [dogs, targeted]);

  const transfer =
    owner &&
    dogs &&
    guestWeightEntries.length &&
    !skip &&
    !transferred &&
    !targeted;
  const selected =
    transferred?.dog ?? matched ?? dogs?.find((dog) => dog.id === preferred);
  if (
    owner &&
    (dogs === undefined || (dogs && targeted && matched === undefined))
  ) {
    return <p role="status">Haetaan koiria…</p>;
  }
  if (owner && dogs === null)
    return (
      <div className="site-page site-tool wr">
        <p role="alert">Koirien haku epäonnistui. Mittaukset ovat ennallaan.</p>
        <button className="wr-main" onClick={retry}>
          Yritä uudelleen
        </button>
      </div>
    );
  if (targeted && !matched)
    return (
      <div className="site-page site-tool wr">
        <PageIntro
          title="Punnituksen aika"
          description={
            owner
              ? "Muistutuksen koiraa ei löydy tältä tililtä."
              : "Kirjaudu samalle tilille, jolla teit muistutuksen."
          }
        />
        {!owner && <ReminderLogin />}
        <Link className="wr-text" to="/weight-tracker">
          Avaa tavallinen painonseuranta
        </Link>
      </div>
    );
  if (transfer && owner && dogs)
    return (
      <div className="site-page site-tool">
        <PageIntro
          title="Painonseuranta"
          description="Olet kirjautunut sisään."
        />
        <WeightTransfer
          dogs={dogs}
          owner={owner}
          adult={isAdult}
          onSkip={() => setSkip(true)}
          onSaved={(dog, count, cleanupFailed) =>
            setTransferred({ dog, count, cleanupFailed })
          }
        />
      </div>
    );

  const empty = owner && !dogs?.length && !transferred;
  const resume =
    owner && hash === "#siirra" && !transferred && !guestWeightEntries.length;
  return (
    <div className="site-page site-tool site-weight-page">
      <SEO
        title="Painonseuranta pennulle ja aikuiselle koiralle"
        siteName="Pentulaskuri"
        description="Tallenna koiran painomittaukset ja seuraa muutosta ajan myötä."
      />
      {transferred && (
        <p className="wr wr-confirm" role="status">
          {transferred.dog.name} · Tilillä on nyt tallessa{" "}
          {transferred.count === 1
            ? "valittu punnitus"
            : "kaikki valitut punnitukset"}
          .
          {transferred.cleanupFailed &&
            " Selaimen kopion poistaminen ei onnistunut."}
          {!!guestWeightEntries.length && (
            <button
              className="wr-text"
              type="button"
              onClick={() => {
                retry();
                setTransferred(undefined);
              }}
            >
              Tarkista selaimeen jääneet
            </button>
          )}
        </p>
      )}
      {resume && (
        <p className="wr wr-confirm">
          Tässä selaimessa ei ole siirrettäviä painoja. Jos punnitsit toisella
          laitteella, kirjaudu siellä samaan tiliin ja avaa painonseuranta.
        </p>
      )}
      {empty ? (
        <div className="wr wr-transfer">
          <PageIntro
            title="Aloita oman pennun seuranta."
            description="Lisää koirasi, jotta voit tallentaa sen mittaukset tilille."
          />
          <Link to="/onboarding" className="wr-main">
            Lisää koira
          </Link>
          <button type="button" className="wr-text" onClick={retry}>
            Päivitä koirat
          </button>
        </div>
      ) : (
        <div className="space-y-6">
          <PageIntro
            title={
              isAdult ? "Aikuisen koiran painonseuranta." : "Painonseuranta."
            }
            description="Tallenna painomittaukset ja seuraa muutosta ajan myötä."
          />

          <div className="dog-life-stage">
            <label htmlFor="weight-life-stage">Koiran elämänvaihe</label>
            <select
              id="weight-life-stage"
              name="dog-life-stage"
              value={isAdult ? "aikuinen" : "pentu"}
              onChange={(event) => {
                const next = new URLSearchParams(searchParams);
                if (event.target.value === "aikuinen")
                  next.set("vaihe", "aikuinen");
                else next.delete("vaihe");
                setSearchParams(next, {
                  replace: true,
                  preventScrollReset: true,
                });
              }}
            >
              <option value="pentu">Pentu, kasvu on vielä kesken</option>
              <option value="aikuinen">Aikuinen, täysikasvuinen koira</option>
            </select>
          </div>
          {isAdult && (
            <p>
              Tässä näkymässä voit seurata aikuisen koiran omia painomittauksia.
            </p>
          )}
          <Link
            className="gx-shortcut"
            to="/weight-tracker#kasvukayra"
            preventScrollReset
          >
            <ChartSpline size={22} aria-hidden />
            {isAdult ? "Avaa pentuajan kasvukäyrä" : "Avaa kasvukäyrä"}
            <ArrowRight size={20} aria-hidden />
          </Link>
          <ModernPuppyWeightTracker
            key={selected?.id}
            isAdult={isAdult}
            initialDog={selected}
            returning={!!reminder}
          />
          <VeterinaryDisclaimer variant="compact" className="mt-8" />
        </div>
      )}
    </div>
  );
}

export default WeightTrackerPage;
