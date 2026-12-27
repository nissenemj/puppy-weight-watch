import {
  StoryButton,
  type StorySource,
} from "@/features/growth-story/StoryButton";
import { useId, useState, useRef, useLayoutEffect } from "react";
import { Link } from "react-router-dom";
import { differenceInMonths, parseISO } from "date-fns";
import { Scale, Play, ArrowUp } from "lucide-react";
import {
  Example,
  GrowthExplorer,
} from "@/features/weight-tracking/GrowthExplorer";
import { PhotoCredit } from "./PhotoCredit";
import puppy from "@/assets/editorial-home-small.webp";
import { formatDay } from "@/features/annual-book/model";
import {
  isMeasurementDay,
  type WeightMeasurement,
} from "@/features/weight-tracking/measurements";
import {
  ageInDays,
  growthBaseline,
  growthMeasurements,
  MAX_REFERENCE_AGE,
  MIN_REFERENCE_AGE,
  REFERENCE_GROUPS,
  REFERENCE_SOURCE,
  referenceWeights,
  type ReferenceSex,
  weightAtPosition,
} from "@/features/weight-tracking/growthReference";
import { localDay } from "@/utils/localDay";

interface GrowthSettings {
  date?: string;
  sex?: ReferenceSex | "";
  group?: number;
}

interface GrowthDevelopmentSectionProps {
  weightData: WeightMeasurement[];
  birthDate?: string;
  sex?: string;
  storageKey?: string;
  name?: string;
  inspectDay?: string;
  storySource?: StorySource;
  onWeigh?: () => void;
}

const approximateKg = new Intl.NumberFormat("fi-FI", {
  maximumFractionDigits: 1,
});

function readSettings(key?: string): GrowthSettings {
  if (!key) return {};
  try {
    const value = JSON.parse(localStorage.getItem(key) ?? "null");
    if (!value) return {};
    return {
      date: typeof value.date === "string" ? value.date : undefined,
      sex:
        value.sex === "female" || value.sex === "male" || value.sex === ""
          ? value.sex
          : undefined,
      group:
        Number.isInteger(value.group) &&
        value.group >= 0 &&
        value.group <= REFERENCE_GROUPS.length
          ? value.group
          : undefined,
    };
  } catch {
    return {};
  }
}

const baselineMessages = {
  "needs-measurements":
    "Omaan odotuskäyrään tarvitaan kaksi 12–104 viikon iässä tehtyä punnitusta vähintään 14 päivän välein.",
  "outside-reference":
    "Lähtöpunnitus on viitekäyrän ulkopuolella. Tarkista syntymäpäivä, arvioitu aikuiskoko ja punnitustiedot.",
  inconsistent:
    "Lähtöpunnitukset ovat eri kasvutasoilla. Tarkista punnitustiedot ja arvioitu aikuiskoko.",
};

export default function GrowthDevelopmentSection({
  weightData,
  birthDate,
  sex,
  storageKey,
  name,
  inspectDay,
  storySource,
  onWeigh,
}: GrowthDevelopmentSectionProps) {
  const [settings, setSettings] = useState(() => readSettings(storageKey));
  const [storageFailed, setStorageFailed] = useState(false);
  const [demo, setDemo] = useState(false);
  const section = useRef<HTMLDivElement>(null);
  const showExample = useRef<HTMLButtonElement>(null);
  const id = useId();
  const now = new Date();
  const today = localDay(now);
  const birth = settings.date ?? birthDate ?? "";
  const validBirth = isMeasurementDay(birth, today);
  const ageDays = validBirth ? ageInDays(birth, today) : -1;
  const weeks = Math.floor(ageDays / 7);
  const isAdult = validBirth && differenceInMonths(now, parseISO(birth)) >= 24;
  const selectedSex = settings.sex ?? sex;
  const referenceSex =
    selectedSex === "female" || selectedSex === "male"
      ? selectedSex
      : undefined;
  const group = settings.group;
  const entries = growthMeasurements(
    weightData,
    validBirth ? birth : "",
    today,
  );

  const comparison: { sex: ReferenceSex; group: number } | null =
    validBirth &&
    referenceSex &&
    group !== undefined &&
    group < REFERENCE_GROUPS.length
      ? { sex: referenceSex, group }
      : null;
  const referenceToday = comparison
    ? referenceWeights(comparison.sex, comparison.group, ageDays)
    : null;
  const baseline = comparison
    ? growthBaseline(entries, comparison.sex, comparison.group)
    : null;
  const latestComparable = entries
    .filter(
      ({ ageDays: age }) =>
        age >= MIN_REFERENCE_AGE && age <= MAX_REFERENCE_AGE,
    )
    .at(-1);
  const estimatedToday =
    referenceToday && baseline?.status === "ready"
      ? weightAtPosition(referenceToday, baseline.position)
      : null;
  const referenceOnLatestDay =
    latestComparable &&
    latestComparable.date !== today &&
    baseline?.status === "ready" &&
    latestComparable.ageDays >= baseline.second.ageDays &&
    comparison
      ? referenceWeights(
          comparison.sex,
          comparison.group,
          latestComparable.ageDays,
        )
      : null;

  function change(patch: GrowthSettings) {
    const updated = { ...settings, ...patch };
    setDemo(false);
    setSettings(updated);
    if (!storageKey) return;
    try {
      localStorage.setItem(storageKey, JSON.stringify(updated));
      setStorageFailed(false);
    } catch {
      setStorageFailed(true);
    }
  }

  const reference = comparison
    ? {
        ...comparison,
        ageToday: ageDays,
        baseline:
          baseline?.status === "ready"
            ? { position: baseline.position, from: baseline.first.ageDays }
            : undefined,
      }
    : null;
  const empty = !entries.length && !reference;
  const trying = empty && demo;
  const wasTrying = useRef(false);
  useLayoutEffect(() => {
    if (trying) {
      section.current
        ?.querySelector<HTMLButtonElement>(".gx-demo button")
        ?.focus({ preventScroll: true });
      section.current?.scrollIntoView?.({ block: "start" });
    } else if (wasTrying.current) {
      showExample.current?.focus({ preventScroll: true });
      section.current?.scrollIntoView?.({ block: "start" });
    }
    wasTrying.current = trying;
  }, [trying]);

  return (
    <div className="gx-section" ref={section}>
      {empty ? (
        trying ? (
          <Example close={() => setDemo(false)} />
        ) : (
          <div className="gx-welcome">
            <img
              src={puppy}
              alt="Punaruskea koiranpentu katsoo kameraan."
              width={640}
              height={640}
            />
            <div className="gx-intro">
              <h2>Kasvukäyrä</h2>
              <p>
                Ensin yksi piste.
                <br />
                <em>Sitten kokonainen tarina.</em>
              </p>
              <div>
                {onWeigh && (
                  <button type="button" onClick={onWeigh}>
                    <Scale aria-hidden size={18} />
                    Lisää painomittaus
                  </button>
                )}
                <button
                  type="button"
                  ref={showExample}
                  onClick={() => setDemo(true)}
                >
                  <Play size={16} aria-hidden />
                  Kokeile esimerkillä
                </button>
              </div>
            </div>
            <PhotoCredit />
          </div>
        )
      ) : (
        <GrowthExplorer
          key={[
            birth,
            referenceSex,
            group,
            inspectDay,
            entries.length,
            entries.at(-1)?.date,
          ].join(":")}
          name={name}
          inspectDay={inspectDay}
          storySource={storySource}
          entries={entries}
          reference={reference}
          onWeigh={onWeigh}
        />
      )}
      {empty && !trying && (
        <div className="gs-entry">
          <Link to="/muistokirja?tila=kasvutarina">
            <Play size={16} aria-hidden /> Katso Nupun kasvutarina
          </Link>
          {storySource && <StoryButton source={storySource} />}
        </div>
      )}
      {!trying && (
        <>
          {!entries.length && (
            <p className="gx-message">
              Lisää painomittaus Paino-välilehdellä tai katso ensin
              vertailuryhmän käyrää alla olevilla valinnoilla.
            </p>
          )}
          {validBirth && (
            <div className="gx-age">
              <h3>
                {isAdult ? "Aikuisen koiran paino" : "Pennun kasvun seuranta"}
              </h3>
              <p>{`Ikä: ${weeks} ${weeks === 1 ? "viikko" : "viikkoa"} (${ageDays} ${ageDays === 1 ? "päivä" : "päivää"})`}</p>
            </div>
          )}
          {reference && (
            <div className="gx-reference">
              {referenceToday && (
                <div role="status" className="gx-today">
                  <span>
                    {estimatedToday !== null
                      ? "Odotuspaino tänään"
                      : "Ryhmän mediaanipaino tänään"}
                  </span>
                  <strong>
                    noin{" "}
                    {approximateKg.format(estimatedToday ?? referenceToday[4])}{" "}
                    kg
                  </strong>
                </div>
              )}
              {ageDays > MAX_REFERENCE_AGE && (
                <p>Pentuajan kasvuvertailu kattaa iän 12–104 viikkoa.</p>
              )}
              {ageDays < MIN_REFERENCE_AGE && (
                <p>Ryhmän viitekäyrä alkaa 12 viikon iässä.</p>
              )}
              {baseline?.status === "ready" && (
                <div className="space-y-2 text-sm">
                  {referenceOnLatestDay && latestComparable && (
                    <p>
                      Odotuspaino {formatDay(latestComparable.date)} oli noin{" "}
                      {approximateKg.format(
                        weightAtPosition(
                          referenceOnLatestDay,
                          baseline.position,
                        ),
                      )}{" "}
                      kg.
                    </p>
                  )}
                  <p className="site-field-hint">
                    Odotettu kasvukäyrä jatkaa lähtöpunnitusten{" "}
                    {formatDay(baseline.first.date)} ja{" "}
                    {formatDay(baseline.second.date)} keskimääräistä kasvutasoa.{" "}
                    Painoarvion rinnalla kannattaa seurata pennun kuntoluokkaa
                    ja vointia.
                  </p>
                </div>
              )}
              {baseline && baseline.status !== "ready" && (
                <p role="status">{baselineMessages[baseline.status]}</p>
              )}

              <p>
                Värialue näyttää ryhmän painot 9. ja 91. persentiilin välillä.
                Mediaani on ryhmän keskimmäinen paino. Viitealue ei ole oman
                koiran painotavoite.
              </p>
            </div>
          )}
          {isAdult && (
            <Link className="site-link" to="/weight-tracker?vaihe=aikuinen">
              Avaa aikuisen koiran painonseuranta
            </Link>
          )}
          <fieldset className="dog-life-stage gx-fields">
            <legend>Kasvuvertailun tiedot</legend>
            <div className="gx-inputs">
              <div className="grid min-w-0 gap-1.5">
                <label htmlFor={`${id}-birth`}>Syntymäpäivä</label>
                <input
                  id={`${id}-birth`}
                  type="date"
                  value={birth}
                  max={today}
                  aria-invalid={Boolean(birth && !validBirth)}
                  aria-describedby={
                    birth && !validBirth ? `${id}-birth-error` : undefined
                  }
                  className="min-h-11 w-full min-w-0 rounded border border-input bg-background px-3"
                  onChange={(event) =>
                    change({ date: event.currentTarget.value })
                  }
                />
              </div>
              <div className="grid min-w-0 gap-1.5">
                <label htmlFor={`${id}-sex`}>Sukupuoli</label>
                <select
                  id={`${id}-sex`}
                  value={referenceSex ?? ""}
                  onChange={(event) => {
                    const selected = event.currentTarget.value;
                    change({
                      sex:
                        selected === "female" || selected === "male"
                          ? selected
                          : "",
                    });
                  }}
                >
                  <option value="">Valitse</option>
                  <option value="female">Narttu</option>
                  <option value="male">Uros</option>
                </select>
              </div>
              <div className="grid min-w-0 gap-1.5">
                <label htmlFor={`${id}-size`}>Arvioitu aikuiskoko</label>
                <select
                  id={`${id}-size`}
                  value={group ?? ""}
                  onChange={(event) => {
                    const value = event.currentTarget.value;
                    change({
                      group: value === "" ? undefined : Number(value),
                    });
                  }}
                >
                  <option value="">Valitse painoluokka</option>
                  {REFERENCE_GROUPS.map((label, index) => (
                    <option key={label} value={index}>
                      {label}
                    </option>
                  ))}
                  <option value={REFERENCE_GROUPS.length}>Yli 40 kg</option>
                </select>
              </div>
            </div>
            {birth && !validBirth && (
              <p id={`${id}-birth-error`}>Tarkista syntymäpäivä.</p>
            )}
            <p className="site-field-hint">
              Valitse arvioitu aikuiskoko vanhempien painon tai kasvattajan
              arvion perusteella.
            </p>
            {storageKey && (
              <p
                className="site-field-hint"
                role={storageFailed ? "status" : undefined}
              >
                {storageFailed
                  ? "Selain ei voinut tallentaa valintoja. Ne ovat käytössä tämän käynnin ajan."
                  : "Vertailun valinnat tallentuvat tähän selaimeen."}
              </p>
            )}
            {reference && (
              <button
                className="gx-return"
                type="button"
                onClick={() => {
                  section.current
                    ?.closest<HTMLElement>("#kasvukayra")
                    ?.focus({ preventScroll: true });
                  section.current?.scrollIntoView({ block: "start" });
                }}
              >
                <ArrowUp size={18} aria-hidden />
                Palaa käyrälle
              </button>
            )}
          </fieldset>

          <div className="gx-sources">
            {birth && validBirth && weightData.some((w) => w.date < birth) && (
              <p>
                Ennen syntymäpäivää kirjattuja punnituksia ei näytetä. Tarkista
                päivämäärät.
              </p>
            )}
            <div className="space-y-2 text-sm">
              {group === REFERENCE_GROUPS.length && (
                <p>
                  Julkaisun viitekäyrät kattavat aikuiskoot 40 kiloon asti.
                  Katso suurempien koirien käyrät Walthamin palvelusta.
                </p>
              )}
              <p>
                Viitearvot on digitoitu Saltin ym. (2017) kuvista 7–11 (
                <a className="journal-text-link" href={REFERENCE_SOURCE}>
                  PLOS ONE
                </a>
                ,{" "}
                <a
                  className="journal-text-link"
                  href="https://creativecommons.org/licenses/by/4.0/"
                >
                  CC BY 4.0
                </a>
                ).{" "}
                <a
                  className="journal-text-link"
                  href="https://www.waltham.com/resources/puppy-growth-charts"
                >
                  Walthamin kasvukäyrät
                </a>
              </p>
            </div>
          </div>
        </>
      )}
      {trying && (
        <p className="gx-message">
          Viitearvot on digitoitu Saltin ym. (2017) kuvista 7–11 (
          <a href={REFERENCE_SOURCE}>PLOS ONE</a>,{" "}
          <a href="https://creativecommons.org/licenses/by/4.0/">CC BY 4.0</a>).
        </p>
      )}
    </div>
  );
}
