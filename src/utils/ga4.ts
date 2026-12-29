import site from "@/data/sitePages.json";
import {
  foodOfferAvailable,
  SHOP_PLACEMENTS,
  type ShopPlacement,
} from "@/features/affiliate/links";

type AnalyticsChoice = "allowed" | "declined";
type Stage = "puppy" | "adult";
type GrowthEvent =
  | "food_pack_open"
  | "food_pack_priced"
  | "food_pack_shop_open"
  | "food_pack_compared"
  | "breeder_card_select"
  | "breeder_link_copy"
  | "breeder_card_download"
  | "breeder_pilot_open"
  | "food_weight_open"
  | "food_weight_saved"
  | "weight_signup_open"
  | "weight_login_open"
  | "weight_signup_submit"
  | "weight_email_pending"
  | "weight_auth_failed"
  | "sign_up"
  | "login"
  | "weight_transfer_open"
  | "weight_transfer_confirmed"
  | "weight_transfer_failed"
  | "weight_reminder_open"
  | "weight_calendar_download"
  | "weight_reminder_return"
  | "weight_second_14d"
  | "public_page_hidden";
type EventName =
  | GrowthEvent
  | "breeder_pilot_sent"
  | "page_view"
  | "home_tool_click"
  | "feeding_guide_calculator_click"
  | "feeding_calculation_start"
  | "feeding_calculation_complete"
  | "feeding_product_missing"
  | "feeding_table_row_missing"
  | "feeding_filter_empty"
  | "retki_map_open"
  | "retki_packing_start"
  | "partner_shop_click"
  | "partner_offer_view"
  | "scrapbook_memory_saved"
  | "first_weight_saved"
  | "weight_follow_up_saved";
type GoogleTag = (...command: unknown[]) => void;
declare global {
  interface Window {
    gtag?: GoogleTag;
    dataLayer?: unknown[];
    [key: `ga-disable-${string}`]: boolean | undefined;
  }
}

const preferenceKey = "pentulaskuri-analytics-choice-v1";
const preferenceEvent = "pentulaskuri-analytics-change";
const measurementId = "G-0JW9PEKLDZ";
let sessionChoice: AnalyticsChoice | null = null;
let loadedTag: string | undefined;
let measurementFrame: HTMLIFrameElement | undefined;
let send: GoogleTag | undefined;
let lastPage: string | undefined;
const intentKey = "pentulaskuri.weight.auth.v1";
let lastStep = "page_view";
const startedFoodStages = new Set<Stage>();

export function getAnalyticsChoice(): AnalyticsChoice | null {
  if (sessionChoice) return sessionChoice;
  try {
    const stored = window.localStorage.getItem(preferenceKey);
    if (stored === "allowed" || stored === "declined") return stored;
  } catch {
    // Keep the choice in memory if this browser blocks local storage.
  }
  return null;
}

function tagId() {
  if (window.location.origin === site.origin) return measurementId;
  const preview = import.meta.env.VITE_GA4_PREVIEW_ID;
  return typeof preview === "string" &&
    /^G-[A-Z0-9]+$/.test(preview) &&
    preview !== measurementId
    ? preview
    : undefined;
}

export function setAnalyticsChoice(choice: AnalyticsChoice) {
  sessionChoice = choice;
  try {
    window.localStorage.setItem(preferenceKey, choice);
  } catch {
    // The choice still applies to this page.
  }
  if (choice === "declined") {
    clearAuthIntent();
    stopMeasurement();
  }
  window.dispatchEvent(new Event(preferenceEvent));
}

export function subscribeToAnalyticsChoice(notify: () => void) {
  const onStorage = (event: StorageEvent) => {
    if (event.key === preferenceKey || event.key === null) {
      sessionChoice = null;
      if (getAnalyticsChoice() !== "allowed") {
        clearAuthIntent();
        stopMeasurement();
      }
      notify();
    }
  };
  window.addEventListener(preferenceEvent, notify);
  window.addEventListener("storage", onStorage);
  return () => {
    window.removeEventListener(preferenceEvent, notify);
    window.removeEventListener("storage", onStorage);
  };
}

export function publicPage(path: string) {
  const route = path.replace(/\/+$/, "") || "/";
  return Object.prototype.hasOwnProperty.call(site.pages, route)
    ? site.origin + route
    : undefined;
}

function stopMeasurement() {
  if (!loadedTag) return;
  const flag = `ga-disable-${loadedTag}` as const;
  window[flag] = true;
  if (measurementFrame?.contentWindow)
    measurementFrame.contentWindow[flag] = true;
  measurementFrame?.remove();
  measurementFrame = undefined;
  loadedTag = undefined;
  send = undefined;
  lastPage = undefined;
  startedFoodStages.clear();
}

// Allow only fixed host origins and named outreach channels. Never forward a
// path, a free-form campaign, user input, an account ID or the reminder hash.
export function referralOrigin(raw: string) {
  try {
    const { origin } = new URL(raw);
    return /^https:\/\/(?:(?:www\.)?(?:google\.(?:fi|com|se)|bing\.com|duckduckgo\.com|tiktok\.com|instagram\.com|facebook\.com|linkedin\.com)|(?:m|l|lm)\.facebook\.com|l\.instagram\.com|t\.co)$/.test(
      origin,
    )
      ? origin + "/"
      : "";
  } catch {
    return "";
  }
}

function campaign() {
  const name = new URLSearchParams(location.search).get("utm_source");
  if (name === "kasvattaja")
    return { campaign_source: "kasvattaja", campaign_medium: "referral" };
  if (name === "instagram" || name === "facebook" || name === "tiktok")
    return { campaign_source: name, campaign_medium: "social" };
  return {};
}

// Enhanced measurement observes History, forms and URL search terms even with
// send_page_view:false. Keep the tag in its own document with a fixed, clean URL.
// Only our allowlisted queue sees router events. No changes to the site's history.
function startMeasurement(id: string) {
  const queue: unknown[] = [];
  window.dataLayer = queue;
  const frame = document.createElement("iframe");
  frame.title = "Suostumukseen perustuva kävijämittaus";
  frame.setAttribute("aria-hidden", "true");
  frame.tabIndex = -1;
  frame.inert = true;
  frame.style.cssText =
    "position:fixed;visibility:hidden;width:1px;height:1px;left:0;top:0;border:0";
  frame.referrerPolicy = "no-referrer";
  frame.src = "/analytics-frame";
  measurementFrame = frame;
  loadedTag = id;
  frame.addEventListener(
    "load",
    () => {
      const doc = frame.contentDocument;
      if (
        frame !== measurementFrame ||
        !doc?.defaultView ||
        getAnalyticsChoice() !== "allowed" ||
        doc.location.pathname !== "/analytics-frame" ||
        !publicPage(window.location.pathname)
      )
        return;
      doc.defaultView.dataLayer = queue;
      const script = doc.createElement("script");
      script.async = true;
      script.referrerPolicy = "no-referrer";
      script.src = `https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(id)}`;
      doc.head.append(script);
    },
    { once: true },
  );
  document.body.append(frame);
  return function () {
    // eslint-disable-next-line prefer-rest-params -- The Google tag queue expects an Arguments object.
    queue.push(arguments);
  } as GoogleTag;
}

function sendEvent(
  name: EventName,
  page: string,
  parameters: Record<string, string> = {},
) {
  const id = tagId();
  if (!id || getAnalyticsChoice() !== "allowed") return false;

  window[`ga-disable-${id}`] = false;
  const referrer = !send ? referralOrigin(document.referrer) : "";
  if (!send) {
    send = startMeasurement(id);
    send("consent", "default", {
      analytics_storage: "denied",
      ad_storage: "denied",
      ad_user_data: "denied",
      ad_personalization: "denied",
    });
    send("consent", "update", { analytics_storage: "granted" });
    send("js", new Date());
    send("config", id, {
      send_page_view: false,
      ...campaign(),
      allow_google_signals: false,
      allow_ad_personalization_signals: false,
      page_location: page,
      page_referrer: referrer,
    });
  }

  if (name !== "public_page_hidden" && name !== "partner_offer_view")
    lastStep = name;
  if (name === "page_view") {
    const route = page.slice(site.origin.length) as keyof typeof site.pages;
    send("set", { page_title: site.pages[route].heading });
  }
  send("event", name, {
    ...parameters,
    send_to: id,
    page_location: page,
    page_referrer: referrer,
  });
  return true;
}

export function syncGa4Page(path: string) {
  const page = publicPage(path);
  if (!page || getAnalyticsChoice() !== "allowed") {
    stopMeasurement();
    lastPage = undefined;
    startedFoodStages.clear();
    return;
  }
  if (lastPage === page) return;
  startedFoodStages.clear();
  lastPage = page;
  sendEvent("page_view", page);
}

export function trackGa4HomeAction(
  tool: "food" | "weight" | "book" | "book_preview" | "retki",
) {
  if (window.location.pathname === "/") {
    sendEvent("home_tool_click", site.origin + "/", { tool });
  }
}

export function trackGa4FoodGuideLink(
  entry:
    | "own_food"
    | "wet_food_example"
    | "mini_dry"
    | "mini_wet"
    | "mini_mixed",
) {
  const path = entry.startsWith("mini_")
    ? "/guides/royal-canin-mini-puppy"
    : "/guides/puppy-guide";
  if (publicPage(window.location.pathname) === site.origin + path) {
    sendEvent("feeding_guide_calculator_click", site.origin + path, {
      entry_point: entry,
    });
  }
}

function foodPage() {
  const path = window.location.pathname;
  return ["/calculator", "/weight-tracker"].includes(path)
    ? site.origin + path
    : undefined;
}

/** Measure the first food selection or explicit request for help on this page. */
export function trackGa4FoodStart(stage: Stage) {
  const page = foodPage();
  if (!page || startedFoodStages.has(stage)) return;
  if (sendEvent("feeding_calculation_start", page, { life_stage: stage })) {
    startedFoodStages.add(stage);
  }
}

/** Record an explicit catalog or feeding-table gap using an allowlisted event. */
export function trackGa4FoodIssue(
  stage: Stage,
  issue: "product" | "table_row",
) {
  const page = foodPage();
  if (!page) return false;
  trackGa4FoodStart(stage);
  return sendEvent(
    issue === "product"
      ? "feeding_product_missing"
      : "feeding_table_row_missing",
    page,
    { life_stage: stage },
  );
}

export function trackGa4EmptyFoodFilter(stage: Stage, filters: string) {
  const page = foodPage();
  return Boolean(
    page &&
      sendEvent("feeding_filter_empty", page, {
        life_stage: stage,
        ingredient_filters: filters,
      }),
  );
}

export function trackGa4FoodResult(
  stage: Stage,
  method: "table" | "energy",
  foodId: string,
) {
  const page = foodPage();
  if (!page) return;
  trackGa4FoodStart(stage);
  sendEvent("feeding_calculation_complete", page, {
    life_stage: stage,
    calculation_method: method,
    partner_offer: foodOfferAvailable(foodId) ? "shown" : "none",
  });
}

export function trackGa4MemorySaved() {
  const path = window.location.pathname;
  if (path === "/" || path === "/puppy-book-landing") {
    sendEvent("scrapbook_memory_saved", site.origin + path);
  }
}

export function trackGa4FirstWeight(
  stage: Stage,
  storage: "browser" | "account",
) {
  const page = foodPage();
  if (!page) return;
  sendEvent("first_weight_saved", page, {
    life_stage: stage,
    storage_type: storage,
  });
}

export function trackGa4WeightFollowUp(
  stage: Stage,
  storage: "browser" | "account",
) {
  const page = foodPage();
  if (!page) return;
  sendEvent("weight_follow_up_saved", page, {
    life_stage: stage,
    storage_type: storage,
  });
}

export function trackGa4Hike(action: "map" | "packing") {
  const page = publicPage(window.location.pathname);
  if (page !== site.origin + "/guides/retki") return;
  sendEvent(action === "map" ? "retki_map_open" : "retki_packing_start", page);
}

export function trackGa4ShopLink(
  event: "partner_shop_click" | "partner_offer_view",
  placement: ShopPlacement,
  sponsored: boolean,
) {
  const { path, retailer } = SHOP_PLACEMENTS[placement];
  const page =
    placement === "food_result"
      ? foodPage()
      : window.location.pathname === path
        ? site.origin + path
        : undefined;
  if (!page) return;
  return sendEvent(event, page, {
    placement,
    retailer,
    link_type: sponsored ? "sponsored" : "direct",
  });
}

export function trackBreederReply() {
  if (location.pathname === "/contact")
    sendEvent("breeder_pilot_sent", site.origin + "/contact");
}

export function trackGrowth(
  event: Exclude<GrowthEvent, "public_page_hidden">,
  storage?: "browser" | "account",
) {
  const page = foodPage();
  if (page) sendEvent(event, page, storage ? { storage_type: storage } : {});
}

// The tab can become visible again. This signal is not a definitive exit.
export function recordHiddenPage() {
  if (
    document.visibilityState === "hidden" &&
    lastPage &&
    lastPage === publicPage(location.pathname)
  )
    sendEvent("public_page_hidden", lastPage, { last_step: lastStep });
}

export function clearAuthIntent() {
  try {
    localStorage.removeItem(intentKey);
  } catch {
    /* Optional analytics */
  }
}

export function beginWeightAuth(mode: "signin" | "signup") {
  if (getAnalyticsChoice() !== "allowed" || !tagId()) return;
  if (mode === "signup") trackGrowth("weight_signup_submit");
  try {
    localStorage.setItem(intentKey, JSON.stringify({ mode, time: Date.now() }));
  } catch {
    /* Optional */
  }
}

export function completeWeightAuth(createdAt: string) {
  if (!foodPage() || getAnalyticsChoice() !== "allowed") return;
  try {
    const intent = JSON.parse(localStorage.getItem(intentKey) ?? "null");
    if (!intent) return;
    clearAuthIntent();
    if (Date.now() - intent.time > 86400000 || intent.time > Date.now()) return;
    // A signup click or even an accepted email may belong to an existing account.
    trackGrowth(
      Date.parse(createdAt) >= intent.time - 5000 ? "sign_up" : "login",
    );
  } catch {
    clearAuthIntent();
  }
}
