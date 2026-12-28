const key = "pentulaskuri.auth.return";
const weights = "/weight-tracker#siirra";
const adultWeights = "/weight-tracker?vaihe=aikuinen#siirra";
const reminderRoute =
  /^\/weight-tracker(?:\?vaihe=aikuinen)?#punnitus-[0-9a-f]{32}$/;
const guide = "/guides/socialization#merkinnat";
const sections = [
  "muistot",
  "kuukaudet",
  "aikajana",
  "virstanpylvaat",
  "kasvu",
  "vuosikirja",
  "satukuvat",
];
function bookDestination(search: string): string | null {
  const params = new URLSearchParams(search);
  if (params.get("next") === "weights")
    return params.get("vaihe") === "aikuinen" ? adultWeights : weights;
  if (params.get("next") === "socialization") return guide;
  if (params.get("next") !== "puppy-book") return null;
  const section = params.get("osio");
  return (
    "/puppy-book" +
    (section && sections.includes(section) ? `?osio=${section}` : "")
  );
}
/** Only a known application destination is stored, never an arbitrary redirect. */
export function rememberBookReturn(search: string, hash = ""): string {
  let destination = bookDestination(search);
  const reminder = destination?.replace("#siirra", hash);
  if (reminder && reminderRoute.test(reminder)) destination = reminder;
  // Email links commonly open a new tab. Only a fixed book route is shared.
  for (const name of ["localStorage", "sessionStorage"] as const) {
    try {
      if (destination) window[name].setItem(key, destination);
      else window[name].removeItem(key);
    } catch {
      /* Login remains usable when browser storage is unavailable. */
    }
  }
  return destination ?? "/";
}
export function takeBookReturn(search = ""): string {
  let destination = bookDestination(search);
  for (const name of ["localStorage", "sessionStorage"] as const) {
    try {
      const value = window[name].getItem(key);
      window[name].removeItem(key);
      const valid =
        value === guide || value === weights || value === adultWeights
          ? value
          : value === "puppy-book" || value === "/puppy-book"
            ? "/puppy-book"
            : sections
                .map((section) => `/puppy-book?osio=${section}`)
                .find((route) => route === value);
      if (
        value &&
        reminderRoute.test(value) &&
        (!destination || destination.endsWith("#siirra"))
      )
        destination = value;
      destination ??= valid ?? null;
    } catch {
      /* A valid callback destination can still be used. */
    }
  }
  return destination ?? "/";
}
