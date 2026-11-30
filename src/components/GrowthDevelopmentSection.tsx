import { useId, useState } from "react";
import { Link } from "react-router-dom";
import { differenceInMonths, parseISO } from "date-fns";
import {
  Area,
  ComposedChart,
  Line,
  ResponsiveContainer,
  XAxis,
  YAxis,
} from "recharts";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { formatDay } from "@/features/annual-book/model";
import { BookGrowthChart } from "@/features/annual-book/BookGrowthChart";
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
}

const kg = new Intl.NumberFormat("fi-FI", { maximumFractionDigits: 2 });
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

function GrowthComparison({
  data,
  expected,
}: {
  data: {
    age: number;
    measured?: number;
    median?: number;
    interval?: [number, number];
    expected?: number;
  }[];
  expected: boolean;
}) {
  const caption = useId();
  const firstWeek = Math.ceil(data[0].age / 7);
  const lastWeek = Math.floor(data[data.length - 1].age / 7);
  const weekStep = Math.max(1, Math.floor((lastWeek - firstWeek) / 4));
  const weekTicks = Array.from(
    { length: Math.floor((lastWeek - firstWeek) / weekStep) + 1 },
    (_, index) => (firstWeek + index * weekStep) * 7,
  );
  return (
    <figure className="m-0 min-w-0" aria-labelledby={caption}>
      <div role="img" aria-label="Kasvukäyrä ja viitealue">
        <ResponsiveContainer width="100%" height={250} minWidth={0}>
          <ComposedChart
            data={data}
            margin={{ top: 18, right: 19, left: 0, bottom: 10 }}
          >
            <XAxis
              dataKey="age"
              type="number"
              domain={["dataMin", "dataMax"]}
              ticks={weekTicks}
              tickFormatter={(days: number) => String(days / 7)}
              label={{
                value: "Ikä (viikkoa)",
                position: "insideBottom",
                offset: -7,
              }}
              fontSize={12}
            />
            <YAxis
              width={40}
              domain={[0, "auto"]}
              tickCount={5}
              fontSize={12}
              label={{ value: "kg", position: "insideTopLeft", dy: -16, dx: 5 }}
              tickFormatter={(value: number) => kg.format(value)}
            />
            <Area
              dataKey="interval"
              type="linear"
              fill="#dfe9df"
              fillOpacity={0.8}
              stroke="none"
              isAnimationActive={false}
            />
            <Line
              dataKey="median"
              type="linear"
              stroke="#576b5d"
              dot={false}
              strokeWidth={1.5}
              isAnimationActive={false}
            />
            {expected && (
              <Line
                dataKey="expected"
                type="linear"
                stroke="#285844"
                strokeDasharray="7 4"
                strokeWidth={2.5}
                dot={false}
                isAnimationActive={false}
              />
            )}
            <Line
              dataKey="measured"
              type="linear"
              stroke="#233f50"
              connectNulls
              strokeWidth={2}
              dot={{ r: 3.5, fill: "#233f50", stroke: "#fff", strokeWidth: 1 }}
              isAnimationActive={false}
            />
          </ComposedChart>
        </ResponsiveContainer>
      </div>
      <figcaption
        id={caption}
        className="flex flex-wrap items-center gap-x-5 gap-y-2 text-sm"
      >
        <span className="inline-flex items-center gap-2">
          <span
            aria-hidden="true"
            className="inline-block size-2 rounded-full bg-[#233f50]"
          />{" "}
          Omat punnitukset
        </span>
        {expected && (
          <span className="inline-flex items-center gap-2">
            <span
              aria-hidden="true"
              className="inline-block w-5 border-t-2 border-dashed border-[#285844]"
            />{" "}
            Odotettu kasvukäyrä
          </span>
        )}
        <span className="inline-flex items-center gap-2">
          <span
            aria-hidden="true"
            className="inline-block w-5 border-t-2 border-[#576b5d]"
          />{" "}
          Ryhmän mediaani
        </span>
        <span className="inline-flex items-center gap-2">
          <span
            aria-hidden="true"
            className="inline-block size-3 bg-[#dfe9df]"
          />{" "}
          9.–91. persentiili
        </span>
      </figcaption>
    </figure>
  );
}

export default function GrowthDevelopmentSection({
  weightData,
  birthDate,
  sex,
  storageKey,
}: GrowthDevelopmentSectionProps) {
  const [settings, setSettings] = useState(() => readSettings(storageKey));
  const [storageFailed, setStorageFailed] = useState(false);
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
  const latest = entries.at(-1);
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
    setSettings(updated);
    if (!storageKey) return;
    try {
      localStorage.setItem(storageKey, JSON.stringify(updated));
      setStorageFailed(false);
    } catch {
      setStorageFailed(true);
    }
  }

  let plot: Parameters<typeof GrowthComparison>[0]["data"] = [];
  if (comparison) {
    const end = Math.min(MAX_REFERENCE_AGE, Math.max(20 * 7, ageDays + 28));
    const measurements = new Map(
      entries
        .filter(({ ageDays }) => ageDays <= MAX_REFERENCE_AGE)
        .map(({ ageDays, weight }) => [ageDays, weight]),
    );
    const ageGrid = new Set([MIN_REFERENCE_AGE, end, ...measurements.keys()]);
    if (referenceToday) ageGrid.add(ageDays);
    for (let age = MIN_REFERENCE_AGE + 7; age < end; age += 7) ageGrid.add(age);
    plot = Array.from(ageGrid)
      .sort((a, b) => a - b)
      .map((age) => {
        const readings = referenceWeights(
          comparison.sex,
          comparison.group,
          age,
        );
        return {
          age,
          measured: measurements.get(age),
          median: readings?.[4],
          interval: readings ? [readings[2], readings[6]] : undefined,
          expected:
            readings &&
            baseline?.status === "ready" &&
            age >= baseline.first.ageDays
              ? weightAtPosition(readings, baseline.position)
              : undefined,
        };
      });
  }

  return (
    <Card className="bg-white/80 rounded-2xl">
      <CardHeader>
        <CardTitle>
          {isAdult ? "Aikuisen koiran paino" : "Pennun kasvun seuranta"}
        </CardTitle>
        {validBirth && (
          <CardDescription>{`Ikä: ${weeks} ${weeks === 1 ? "viikko" : "viikkoa"} (${ageDays} ${ageDays === 1 ? "päivä" : "päivää"})`}</CardDescription>
        )}
        {!comparison && group !== REFERENCE_GROUPS.length && (
          <CardDescription>
            Lisää syntymäpäivä, sukupuoli ja arvioitu aikuiskoko, niin saat
            viitekäyrän.
          </CardDescription>
        )}
      </CardHeader>
      <CardContent className="space-y-5">
        <fieldset className="dog-life-stage m-0 grid gap-3 border-0 p-0">
          <legend className="mb-2 font-semibold">Kasvuvertailun tiedot</legend>
          <div className="grid gap-3 lg:grid-cols-3">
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
            Valitse aikuiskoko esimerkiksi vanhempien painojen tai kasvattajan
            arvion perusteella. Ryhmän mediaani on vertailuryhmän keskimmäinen
            paino.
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
        </fieldset>

        <div className="grid gap-4 sm:grid-cols-2">
          {latest ? (
            <p>
              <strong className="text-2xl">
                {kg.format(latest.weight)} kg
              </strong>
              <br />
              Viimeisin mitattu paino ({formatDay(latest.date)})
            </p>
          ) : (
            <p>Lisää painomittaus Paino-välilehdellä.</p>
          )}
          {referenceToday && (
            <p role="status">
              <strong className="text-2xl">
                noin {approximateKg.format(estimatedToday ?? referenceToday[4])}{" "}
                kg
              </strong>
              <br />
              {estimatedToday !== null
                ? "Odotuspaino tänään"
                : "Ryhmän mediaanipaino tänään"}
            </p>
          )}
        </div>

        {plot.length > 0 ? (
          <>
            {ageDays > MAX_REFERENCE_AGE && (
              <p className="site-field-hint">
                Pentuajan kasvuvertailu kattaa iän 12–104 viikkoa.
              </p>
            )}
            {ageDays < MIN_REFERENCE_AGE && (
              <p className="site-field-hint">
                Ryhmän viitekäyrä alkaa 12 viikon iässä.
              </p>
            )}
            <GrowthComparison
              data={plot}
              expected={baseline?.status === "ready"}
            />
          </>
        ) : (
          entries.length > 0 && (
            <div className="weight-history-chart">
              <BookGrowthChart
                weights={entries.map(({ date, weight }) => ({
                  date,
                  kg: weight,
                }))}
                emphasizeLatest
                showFacts={false}
              />
            </div>
          )
        )}
        {baseline?.status === "ready" && (
          <div className="space-y-2 text-sm">
            {referenceOnLatestDay && latestComparable && (
              <p>
                Odotuspaino {formatDay(latestComparable.date)} oli noin{" "}
                {approximateKg.format(
                  weightAtPosition(referenceOnLatestDay, baseline.position),
                )}{" "}
                kg.
              </p>
            )}
            <p className="site-field-hint">
              Odotettu kasvukäyrä jatkaa lähtöpunnitusten{" "}
              {formatDay(baseline.first.date)} ja{" "}
              {formatDay(baseline.second.date)} keskimääräistä kasvutasoa.{" "}
              Painoarvion rinnalla kannattaa seurata pennun kuntoluokkaa ja
              vointia.
            </p>
          </div>
        )}
        {baseline && baseline.status !== "ready" && (
          <p role="status">{baselineMessages[baseline.status]}</p>
        )}
        {isAdult && (
          <Button
            asChild
            className="min-h-11 h-auto whitespace-normal text-center"
          >
            <Link to="/weight-tracker?vaihe=aikuinen">
              Avaa aikuisen koiran painonseuranta
            </Link>
          </Button>
        )}

        <div className="space-y-2 text-sm">
          {group === REFERENCE_GROUPS.length && (
            <p>
              Julkaisun viitekäyrät kattavat aikuiskoot 40 kiloon asti. Katso
              suurempien koirien käyrät Walthamin palvelusta.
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
      </CardContent>
    </Card>
  );
}
