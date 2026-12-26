import { createBrowserRouter, Navigate, RouterProvider, useLocation } from "react-router-dom";
import { lazy, Suspense } from "react";
import { RootLayout } from "./components/RootLayout";
import RouteErrorPage from "./components/RouteErrorPage";
import site from "./data/sitePages.json";

// Critical pages - load immediately
import Index from "./pages/Index";
import NotFound from "./pages/NotFound";

// Lazy load pages - simplified structure
const Calculator = lazy(() => import("./pages/Calculator"));
const WeightTrackerPage = lazy(() => import("./pages/WeightTrackerPage"));
const OnboardingPage = lazy(() => import("./pages/OnboardingPage"));
const PuppyBook = lazy(() => import("./pages/PuppyBook"));
const PuppyBookLanding = lazy(() => import("./pages/PuppyBookLanding"));
const PuppyStarterGuide = lazy(() => import("./pages/PuppyStarterGuide"));
const MemoryBookExample = lazy(() => import("./pages/MemoryBookExample"));
const StorybookImages = lazy(() => import("./pages/StorybookImages"));
const LoginPage = lazy(() => import("./pages/auth/LoginPage"));
const AuthCallbackPage = lazy(() => import("./pages/auth/AuthCallback"));

// New consolidated guides structure
const Guides = lazy(() => import("./pages/Guides"));
const ReadingGuide = lazy(() => import("./pages/ReadingGuide"));
const PuppyGuide = lazy(() => import("./pages/PuppyGuide"));
const MiniPuppyGuide = lazy(() => import("./pages/MiniPuppyGuide"));
const TalkingButtonsGuide = lazy(() => import("./pages/TalkingButtonsGuide"));
const RetkiGuide = lazy(() => import("./pages/OutdoorDogGuide"));
const SafetyPage = lazy(() => import("./pages/SafetyPage"));
const SocializationGuide = lazy(() => import("./pages/SocializationGuide"));
const RelaxationProtocolGuide = lazy(() => import("./pages/RelaxationProtocolGuide"));

// Legacy support - will redirect to new structure
const InfoHome = lazy(() => import("./pages/InfoHome"));
const FeedingData = lazy(() => import("./pages/FeedingData"));
const FoodTypes = lazy(() => import("./pages/FoodTypes"));

// Contact page
const Contact = lazy(() => import("./pages/Contact"));

// Blog page
const Blog = lazy(() => import("./pages/Blog"));

// Admin pages
const AdminMessages = lazy(() => import("./pages/admin/AdminMessages"));

// Legal pages
const PrivacyPolicy = lazy(() => import("./pages/legal/PrivacyPolicy"));
const TermsOfService = lazy(() => import("./pages/legal/TermsOfService"));
const CookiePolicy = lazy(() => import("./pages/legal/CookiePolicy"));
const AccessibilityStatement = lazy(() => import("./pages/legal/AccessibilityStatement"));

// Loading component
const PageLoader = () => (
  <div className="min-h-screen flex items-center justify-center bg-stone-50">
    <div className="text-center">
      <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-terracotta-500 mx-auto mb-4"></div>
      <p className="text-stone-500">Ladataan...</p>
    </div>
  </div>
);

// Wrap lazy components with Suspense
const withSuspense = (Component: React.ComponentType) => (
  <Suspense fallback={<PageLoader />}>
    <Component />
  </Suspense>
);

function GuideRedirect({ pathname }: { pathname: string }) {
  const { search, hash } = useLocation();
  return <Navigate to={{ pathname, search, hash }} replace />;
}

const router = createBrowserRouter([
  {
    element: <RootLayout />,
    errorElement: <RouteErrorPage />,
    children: [
      // Main pages - simplified 5-category structure
      {
        path: "/",
        element: <Index />,
      },
      {
        path: "/weight-tracker",
        element: withSuspense(WeightTrackerPage),
      },
      {
        path: "/calculator",
        element: withSuspense(Calculator),
      },
      {
        path: "/guides",
        element: withSuspense(Guides),
      },
      {
        path: "/puppy-book",
        element: withSuspense(PuppyBook),
      },
      {
        path: "/login",
        element: withSuspense(LoginPage),
      },
      {
        path: "/auth/callback",
        element: withSuspense(AuthCallbackPage),
      },

      // Secondary pages
      {
        path: "/onboarding",
        element: withSuspense(OnboardingPage),
      },
      {
        path: "/puppy-book-landing",
        element: withSuspense(PuppyBookLanding),
      },
      {
        path: "/muistokirja",
        element: withSuspense(MemoryBookExample),
      },
      {
        path: "/satukuvat",
        element: withSuspense(StorybookImages),
      },

      // Guide sub-pages - new organized structure
      {
        path: "/guides/luettavaa",
        element: withSuspense(ReadingGuide),
      },
      {
        path: "/guides/pennun-hankinnat",
        element: withSuspense(PuppyStarterGuide),
      },
      {
        path: "/guides/koiran-puhenapit",
        element: withSuspense(TalkingButtonsGuide),
      },
      {
        path: "/guides/retki",
        element: withSuspense(RetkiGuide),
      },
      {
        path: "/guides/puppy-guide",
        element: withSuspense(PuppyGuide),
      },
      {
        path: "/guides/royal-canin-mini-puppy",
        element: withSuspense(MiniPuppyGuide),
      },
      {
        path: "/guides/socialization",
        element: withSuspense(SocializationGuide),
      },
      {
        path: "/guides/safety",
        element: withSuspense(SafetyPage),
      },
      {
        path: "/guides/relaxation-protocol",
        element: withSuspense(RelaxationProtocolGuide),
      },
      {
        path: "/guides/feeding",
        element: withSuspense(FeedingData), // Repurpose as feeding guide
      },

      // Keep old guide links working for in-app navigation as well.
      {
        path: "/info",
        element: withSuspense(InfoHome),
      },
      {
        path: "/info/food-types",
        element: withSuspense(FoodTypes),
      },
      ...Object.entries(site.aliases).map(([path, destination]) => ({
        path,
        element: <GuideRedirect pathname={destination} />,
      })),

      // Contact page
      {
        path: "/contact",
        element: withSuspense(Contact),
      },

      // Blog page
      {
        path: "/blog",
        element: withSuspense(Blog),
      },

      // Admin pages
      {
        path: "/admin/messages",
        element: withSuspense(AdminMessages),
      },

      // Legal pages
      {
        path: "/privacy",
        element: withSuspense(PrivacyPolicy),
      },
      {
        path: "/terms",
        element: withSuspense(TermsOfService),
      },
      {
        path: "/cookies",
        element: withSuspense(CookiePolicy),
      },
      {
        path: "/accessibility",
        element: withSuspense(AccessibilityStatement),
      },

      // 404 page
      {
        path: "*",
        element: <NotFound />,
      },
    ]
  }
]);

export default function Router() {
  return (
    <RouterProvider router={router} />
  );
}
