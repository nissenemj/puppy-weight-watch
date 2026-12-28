import React, { useEffect, useSyncExternalStore } from "react";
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
  const { pathname, search } = useLocation();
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
      new URLSearchParams(location.search).get("oma-testi") === "1" &&
      getAnalyticsChoice() !== "declined"
    )
      setAnalyticsChoice("declined");
    syncGa4Page(pathname);
    document.addEventListener("visibilitychange", recordHiddenPage);
    return () =>
      document.removeEventListener("visibilitychange", recordHiddenPage);
  }, [pathname, analyticsChoice]);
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
