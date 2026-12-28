import React, { useEffect, useRef, useSyncExternalStore } from "react";
import { Outlet, ScrollRestoration, useLocation } from "react-router-dom";
import { PageLayout } from "./PageLayout";
import Footer from "./Footer";
import SEO from "./SEO";
import { AnalyticsPreferences } from "./AnalyticsPreferences";
import {
  getAnalyticsChoice,
  subscribeToAnalyticsChoice,
  syncGa4Page,
  publicPage,
  recordHiddenPage,
  trackGrowth,
  setAnalyticsChoice,
} from "@/utils/ga4";

const PAGE_OWNS_FOOTER = new Set([
  "/",
  "/calculator",
  "/guides",
  "/contact",
  "/privacy",
  "/terms",
  "/cookies",
  "/accessibility",
]);

export const RootLayout: React.FC = () => {
  const { pathname, search, hash } = useLocation();
  const activeReminder = useRef("");
  const preferencesAfterPage =
    pathname.replace(/\/+$/, "") === "/guides/socialization" ||
    (pathname === "/muistokirja" &&
      new URLSearchParams(search).get("tila") === "kasvutarina");
  const preferences = publicPage(pathname) &&
    pathname.replace(/\/+$/, "") !== "/cookies" && (
      <AnalyticsPreferences compact />
    );
  const analyticsChoice = useSyncExternalStore(
    subscribeToAnalyticsChoice,
    getAnalyticsChoice,
    () => null,
  );
  useEffect(() => {
    if (
      new URLSearchParams(search).get("oma-testi") === "1" &&
      getAnalyticsChoice() !== "declined"
    )
      setAnalyticsChoice("declined");
    syncGa4Page(pathname);
    // A calendar link often opens in a different browser. Count only a
    // currently visible reminder route after opt-in. Never forward the hash.
    if (
      pathname !== "/weight-tracker" ||
      !/^#punnitus-([0-9a-f]{32}|local)$/.test(hash)
    ) {
      activeReminder.current = "";
    } else if (
      getAnalyticsChoice() === "allowed" &&
      activeReminder.current !== hash
    ) {
      activeReminder.current = hash;
      trackGrowth("weight_reminder_return");
    }
    document.addEventListener("visibilitychange", recordHiddenPage);
    return () =>
      document.removeEventListener("visibilitychange", recordHiddenPage);
  }, [pathname, search, hash, analyticsChoice]);
  return (
    <>
      <SEO key={pathname} />
      <PageLayout>
        <ScrollRestoration />
        {!preferencesAfterPage && preferences}
        <Outlet />
        {preferencesAfterPage && preferences}
      </PageLayout>
      {!PAGE_OWNS_FOOTER.has(pathname.replace(/\/$/, "") || "/") && (
        <div className="mx-auto w-full max-w-full px-4 pb-24 md:max-w-2xl md:pb-0 lg:max-w-4xl xl:max-w-6xl">
          <Footer compact />
        </div>
      )}
    </>
  );
};
