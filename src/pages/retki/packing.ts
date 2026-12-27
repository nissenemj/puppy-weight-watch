export const options = ["duo", "car", "rain", "break"] as const;
export type Option = (typeof options)[number];
export type Plan = {
  title: string;
  selected: Option[];
  packed: string[];
  extra: string;
};
export const blankPlan: Plan = {
  title: "",
  selected: [],
  packed: [],
  extra: "",
};

export function equipment({ selected, extra }: Plan) {
  const two = selected.includes("duo");
  const items = [
    {
      id: two ? "water2" : "water",
      name: two
        ? "Vettä kolmelle ja kaksi kuppia"
        : "Vettä molemmille ja koiran kuppi",
    },
    {
      id: two ? "leash2" : "leash",
      name: two
        ? "Molempien taluttimet ja valjaat"
        : "Talutin ja sopivat valjaat",
    },
    { id: "bags", name: "Kakkapussit" },
    { id: "light", name: "Hämärällä valo ja heijastimet" },
  ];
  if (selected.includes("car"))
    items.push({
      id: two ? "car2" : "car",
      name: two
        ? "Molempien autovaljaat tai häkit"
        : "Autovaljaat tai kuljetushäkki",
    });
  if (selected.includes("rain"))
    items.push({ id: "rain", name: "Pyyhe märille tassuille" });
  if (selected.includes("break"))
    items.push({ id: "break", name: "Eväät ja taukoalusta" });
  if (extra.trim()) items.push({ id: "extra", name: extra.trim() });
  return items;
}

// A changed requirement should never arrive pre-checked.
export function revise(plan: Plan, patch: Partial<Plan>): Plan {
  const next = { ...plan, ...patch };
  const relevant = equipment(next).map((item) => item.id);
  next.packed = [...new Set(next.packed)].filter(
    (id) =>
      relevant.includes(id) && (id !== "extra" || plan.extra === next.extra),
  );
  return next;
}

const key = "retki-reppu-v1";
function today() {
  const now = new Date();
  return [now.getFullYear(), now.getMonth() + 1, now.getDate()].join("-");
}

export function readPlan(): Plan {
  try {
    const saved = JSON.parse(sessionStorage.getItem(key) || "null");
    if (
      saved?.day !== today() ||
      typeof saved.title !== "string" ||
      typeof saved.extra !== "string" ||
      !Array.isArray(saved.selected) ||
      !Array.isArray(saved.packed)
    )
      return blankPlan;
    const plan = {
      title: saved.title.slice(0, 32),
      extra: saved.extra.slice(0, 40),
      selected: options.filter((id) => saved.selected.includes(id)),
      packed: saved.packed.filter((id: unknown) => typeof id === "string"),
    };
    return revise(plan, {});
  } catch {
    return blankPlan;
  }
}

export function savePlan(plan: Plan) {
  try {
    sessionStorage.setItem(key, JSON.stringify({ ...plan, day: today() }));
    return true;
  } catch {
    return false;
  }
}
