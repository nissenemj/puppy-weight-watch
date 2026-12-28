import { lazy, Suspense, useState, useEffect, useCallback, useRef, useMemo } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { AfterWeight } from "@/features/weight-tracking/AfterWeight";
import type { DogChoice } from "@/features/weight-tracking/transfer";
import { trackGa4FirstWeight, trackGa4WeightFollowUp, trackGrowth } from "@/utils/ga4";
import { SkeletonMobileCard } from "@/components/ui/skeleton";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { Toaster } from "@/components/ui/toaster";
import { useToast } from "@/hooks/use-toast";
import { usePullToRefresh } from "@/hooks/usePullToRefresh";
import { useIsMobile } from "@/hooks/use-mobile";
import { supabase } from "@/integrations/supabase/client";
import { User } from "@supabase/supabase-js";
import { useGuestAuth } from "@/contexts/GuestAuthContext";
import { BookWeightTable } from "@/features/annual-book/BookGrowthChart";
import AdvancedFoodCalculator from "./AdvancedFoodCalculator";
import AdultFoodCalculator from "./AdultFoodCalculator";
import SafetyNewsFeed from "./SafetyNewsFeed";
import OnboardingWizard from "@/features/onboarding/components/OnboardingWizard";
import DogSelector from "@/components/DogSelector";
import AchievementSystem from "./AchievementSystem";
import AuthModal from "./AuthModal";
import ShareGrowthChart from "./ShareGrowthChart";
import {
  Scale,
  TrendingUp,
  Utensils,
  Bell,
  RefreshCw,
  Calendar,
  Download,
} from "lucide-react";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { Calendar as CalendarComponent } from "@/components/ui/calendar";
import { format } from "date-fns";
import { fi } from "date-fns/locale";
import { cn } from "@/lib/utils";
import { localDay } from "@/utils/localDay";
import { formatDay } from "@/features/annual-book/model";
import {
  compareMeasurements,
  isMeasurementDay,
  isWeightFollowUp,
  secondWithinFortnight,
  type WeightMeasurement,
} from "@/features/weight-tracking/measurements";

// Import the generated assets (used in AuthModal)
import heroIllustration from "@/assets/hero-3d.png";
import emptyStateIllustration from "@/assets/empty-state-3d.png";

const GrowthDevelopmentSection = lazy(() => import("./GrowthDevelopmentSection"));
const HistoryPlot = lazy(() => import("@/features/weight-tracking/GrowthExplorer").then(module => ({ default: module.HistoryPlot })));
const GROWTH_ANCHOR = "#kasvukayra";

export default function ModernPuppyWeightTracker({
  isAdult = false, initialDog, returning = false,
}: {
  isAdult?: boolean;
  initialDog?: DogChoice;
  returning?: boolean;
}) {
  const [currentWeight, setCurrentWeight] = useState("");
  const [dateOverride, setDateOverride] = useState<string | null>(null);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [dateError, setDateError] = useState("");
  const today = localDay();
  const measurementDate = dateOverride ?? today;
  const [weightError, setWeightError] = useState("");
  const [weightNotice, setWeightNotice] = useState("");
  const savedDay = useRef<string>();
  const [inspectDay, setInspectDay] = useState<string>();
  const [isSavingWeight, setSavingWeight] = useState(false);
  const savingWeight = useRef(false);
  const weightInput = useRef<HTMLInputElement>(null);
  const dateInput = useRef<HTMLInputElement>(null);
  useEffect(() => {
    if (weightError) weightInput.current?.focus();
  }, [weightError]);
  useEffect(() => {
    if (dateError) dateInput.current?.focus();
  }, [dateError]);
  const [history, setHistory] = useState<{
    dogId: string;
    userId: string;
    entries: WeightMeasurement[];
  } | null>(null);
  const [historyLoadFailed, setHistoryLoadFailed] = useState(false);
  const loadSequence = useRef(0);
  const pendingInsert = useRef<{ key: string; id: string } | null>(null);
  const location = useLocation();
  const { hash, search } = location;
  const navigate = useNavigate();
  const focusEntry = useCallback((section: HTMLDivElement | null) => {
    if (section && (hash === "#uusi-punnitus" || returning)) {
      section.focus({ preventScroll: true });
      section.scrollIntoView?.({ block: "start" });
    }
  }, [hash, returning]);
  const [isLogin, setIsLogin] = useState(true);
  const [showOnboarding, setShowOnboarding] = useState(false);
  const [checkingOnboarding, setCheckingOnboarding] = useState(false);
  const [tab, setTab] = useState("weight-tracking");
  const activeTab = !isAdult && hash === GROWTH_ANCHOR ? "growth-chart" : tab;
  const focusGrowth = useCallback((section: HTMLDivElement | null) => {
    if (section && location.hash === GROWTH_ANCHOR) {
      section.focus({ preventScroll: true });
      section.scrollIntoView({ block: "start" });
    }
  }, [location]);
  useEffect(() => {
    if (isAdult && tab === "growth-chart") setTab("weight-tracking");
  }, [isAdult, tab]);
  const selectTab = (value: string) => {
    setTab(value);
    setInspectDay(undefined);
    if (hash === GROWTH_ANCHOR && value !== "growth-chart") {
      navigate({ search, hash: "" }, { replace: true, preventScrollReset: true });
    }
  };
  const [selectedDog, setSelectedDog] = useState<{
    id: string;
    name: string;
    breed?: string;
  } | null>(initialDog ?? null);
  const [bookBirth, setBookBirth] = useState<{ scope: string; date: string | null } | null>(null);
  const birthRequest = useRef(0);
  const [showBirthDatePicker, setShowBirthDatePicker] = useState(false);
  const [birthDate, setBirthDate] = useState<Date | undefined>(undefined);
  const { toast } = useToast();
  const isMobile = useIsMobile();

  // Guest auth context
  const {
    user,
    isGuest,
    guestWeightEntries,
    guestDogProfile,
    addGuestWeightEntry,
    updateGuestWeightEntry,
    updateGuestDogProfile,
  } = useGuestAuth();
  const dogScope = isGuest ? "guest" : user && selectedDog ? `${user.id}:${selectedDog.id}` : undefined;
  const selectedDogBirthDate = isGuest ? guestDogProfile?.birthDate ?? null
    : bookBirth && bookBirth.scope === dogScope ? bookBirth.date : null;
  const accountHistory =
    history && history.dogId === selectedDog?.id && history.userId === user?.id
      ? history.entries : null;
  const entries = useMemo(
    () => isGuest ? [...guestWeightEntries].sort(compareMeasurements) : accountHistory ?? [],
    [isGuest, guestWeightEntries, accountHistory],
  );
  const editingEntry = entries.find((entry) => entry.id === editingId);
  const sameDayEntry = entries.filter((entry) => entry.date === measurementDate).at(-1);

  // Pull to refresh hook
  const { containerRef, isRefreshing, pullDistance, shouldShowIndicator } =
    usePullToRefresh({
      onRefresh: async () => {
        if (user) {
          await fetchWeightEntries();
          toast({
            title: "Päivitetty!",
            description: "Tiedot on päivitetty",
          });
        }
      },
      disabled: activeTab === "growth-chart" || activeTab === "weight-tracking",
    });

  useEffect(() => {
    if (isGuest && guestDogProfile && !selectedDog) {
      setSelectedDog({
        id: "guest-dog",
        name: guestDogProfile.name || "Pentuni",
      });
    }
  }, [isGuest, guestDogProfile, selectedDog]);

  const checkForOnboarding = useCallback(async () => {
    if (!user) return;

    setCheckingOnboarding(true);
    try {
      // Check if user has any dogs (indicating they've completed onboarding)
      const { data: dogs, error } = await supabase
        .from("dogs")
        .select("id")
        .eq("user_id", user.id)
        .limit(1);

      if (error) {
        console.error("Error checking dogs:", error);
        return;
      }

      // If no dogs found, show onboarding
      if (!dogs || dogs.length === 0) {
        setShowOnboarding(true);
      }
    } catch (error) {
      console.error("Error in checkForOnboarding:", error);
    } finally {
      setCheckingOnboarding(false);
    }
  }, [user]);

  const fetchWeightEntries = useCallback(async () => {
    if (!user || !selectedDog || selectedDog.id === "guest-dog") return;

    const request = ++loadSequence.current;
    setHistoryLoadFailed(false);
    const { data, error } = await supabase
      .from("weight_entries")
      .select("id,date,weight,created_at")
      .eq("user_id", user.id)
      .eq("dog_id", selectedDog.id)
      .order("date", { ascending: true });

    if (request !== loadSequence.current) return;
    if (error) {
      setHistoryLoadFailed(true);
      console.error("Error fetching weight entries:", error);
      toast({
        title: "Virhe",
        description: "Painotietojen hakeminen epäonnistui",
        variant: "destructive",
      });
    } else if (data) {
      const measurements = data.map((entry) => ({
        ...entry,
        created_at: entry.created_at ?? undefined,
      }));
      setHistory({ dogId: selectedDog.id, userId: user.id, entries: measurements.sort(compareMeasurements) });
      return measurements;
    }
  }, [user, selectedDog, toast]);

  const fetchDogBirthDate = useCallback(async () => {
    if (!user || !dogScope || !selectedDog || selectedDog.id === "guest-dog") return;

    const request = ++birthRequest.current;
    const { data, error } = await supabase
      .from("puppy_books")
      .select("birth_date")
      .eq("owner_id", user.id)
      .or(`dog_id.eq.${selectedDog.id},puppy_id.eq.${selectedDog.id}`)
      .not("birth_date", "is", null)
      .order("updated_at", { ascending: false, nullsFirst: false })
      .limit(1)
      .maybeSingle();

    if (request !== birthRequest.current) return;
    if (error) console.error("Error fetching birth date:", error);
    setBookBirth({ scope: dogScope, date: data?.birth_date ?? null });
  }, [user, dogScope, selectedDog]);

  useEffect(() => {
    if (user) {
      checkForOnboarding();
    }
  }, [user, checkForOnboarding]);

  useEffect(() => {
    if (user && selectedDog) {
      fetchWeightEntries();
      fetchDogBirthDate();
    }
  }, [user, selectedDog, fetchWeightEntries, fetchDogBirthDate]);

  useEffect(() => {
    if (!user || !selectedDog) return;
    const refresh = () => {
      if (document.visibilityState === "visible" && !savingWeight.current) void fetchWeightEntries();
    };
    document.addEventListener("visibilitychange", refresh);
    window.addEventListener("online", refresh);
    return () => {
      document.removeEventListener("visibilitychange", refresh);
      window.removeEventListener("online", refresh);
    };
  },[user, selectedDog, fetchWeightEntries]);

  useEffect(() => {
    if (user && selectedDog?.id === "guest-dog") setSelectedDog(null);
  }, [user, selectedDog?.id]);

  const handleOnboardingComplete = () => {
    setShowOnboarding(false);
    fetchWeightEntries(); // Refresh data after onboarding
    toast({
      title: "Tervetuloa!",
      description: "Olet valmis käyttämään Pentulaskuria!",
    });
  };

  const handleSignOut = async () => {
    await supabase.auth.signOut();
    setHistory(null);
    setSelectedDog(null);
    toast({
      title: "Uloskirjautuminen onnistui",
      description: "Nähdään pian!",
    });
  };

  const resetWeightForm = useCallback(() => {
    setCurrentWeight("");
    setDateOverride(null);
    setEditingId(null);
    setWeightError("");
    setDateError("");
    pendingInsert.current = null;
  }, []);

  const selectDog = useCallback((dogId: string, dog: typeof selectedDog) => {
    if (selectedDog?.id !== dogId) {
      birthRequest.current += 1;
      resetWeightForm();
      setWeightNotice("");
    }
    setSelectedDog(dogId && dog?.id ? dog : null);
  }, [selectedDog?.id, resetWeightForm]);

  const startWeightEdit = (entry: WeightMeasurement) => {
    setEditingId(entry.id);
    setDateOverride(entry.date);
    setCurrentWeight(String(entry.weight).replace(".", ","));
    setWeightError("");
    setDateError("");
    setWeightNotice("");
    pendingInsert.current = null;
    weightInput.current?.focus();
  };

  const addWeightEntry = async () => {
    if (savingWeight.current) return;
    const normalized = currentWeight.trim().replace(",", ".");
    const weight = Number(normalized);
    setWeightNotice("");
    setDateError("");
    if (
      !/^(?:\d+(?:\.\d*)?|\.\d+)$/.test(normalized) ||
      !Number.isFinite(weight) ||
      weight <= 0 ||
      weight > 200 || (normalized.split(".")[1]?.length ?? 0) > 2
    ) {
      setWeightError(
        "Anna paino kilogrammoina, esimerkiksi 2,5. Painon tulee olla yli 0 ja enintään 200 kg. Käytä enintään kahta desimaalia.",
      );
      return;
    }
    setWeightError("");
    const now = new Date();
    const saveDay = measurementDate;
    setInspectDay(undefined);
    if (!isMeasurementDay(saveDay, localDay(now))) {
      setDateError("Anna kelvollinen punnituspäivä. Päivä voi olla tänään tai aiemmin.");
      dateInput.current?.focus();
      return;
    }
    if (editingId && !editingEntry) {
      setDateError("Muokattavaa mittausta ei löydy. Peruuta ja valitse mittaus uudelleen.");
      return;
    }
    if (editingEntry && editingEntry.date !== saveDay &&
      entries.some((entry) => entry.date === saveDay)) {
      setDateError("Tälle päivälle on jo mittaus. Valitse toinen punnituspäivä tai muokkaa kyseisen päivän mittausta.");
      dateInput.current?.focus();
      return;
    }
    const stage = isAdult ? "adult" : "puppy";
    const followUp = !editingId && saveDay === localDay(now) && isWeightFollowUp(entries, now);
    savingWeight.current = true;
    setSavingWeight(true);
    try {
      if (isGuest) {
        if (editingEntry) {
          updateGuestWeightEntry(editingEntry.id, { weight, date: saveDay });
        } else if (addGuestWeightEntry(weight, saveDay)) {
          trackGa4FirstWeight(stage, "browser");
        } else if (followUp) {
          trackGa4WeightFollowUp(stage, "browser");
          if (secondWithinFortnight(entries,now)) trackGrowth("weight_second_14d","browser");
        }
        if (!guestDogProfile) updateGuestDogProfile({ name: "Pentuni" });
        savedDay.current = saveDay;
        setWeightNotice(
          `${new Intl.NumberFormat("fi-FI").format(weight)} kg ${editingEntry ? "päivitetty" : "tallennettu"} tähän selaimeen. Punnituspäivä ${formatDay(saveDay)}.`,
        );
        resetWeightForm();
        return;
      }
      if (!user || !selectedDog) {
        setWeightError("Valitse ensin koira painon lisäämiseen.");
        return;
      }
      if (!accountHistory) throw new Error("Weight history is unavailable");
      const existingEntry = editingEntry ?? entries.filter((entry) => entry.date === saveDay).at(-1);
      if (existingEntry) {
        const { data, error } = await supabase
          .from("weight_entries")
          .update({ weight, date: saveDay })
          .eq("id", existingEntry.id)
          .eq("dog_id", selectedDog.id)
          .eq("user_id", user.id)
          .eq("date", existingEntry.date)
          .eq("weight", existingEntry.weight)
          .select("id")
          .maybeSingle();
        if (error) throw error;
        if (!data) {
          await fetchWeightEntries();
          setWeightError("Mittaus on muuttunut. Tarkista mittausten tiedot ja yritä uudelleen.");
          return;
        }
      } else {
        // A failed response may arrive after the insert committed. Retry with the same row ID.
        const key = JSON.stringify([user.id, selectedDog.id, saveDay, weight]);
        const id = pendingInsert.current?.key === key ? pendingInsert.current.id : crypto.randomUUID();
        pendingInsert.current = { key, id };
        const { error } = await supabase.from("weight_entries").upsert([{
          id,
          user_id: user.id,
          dog_id: selectedDog.id,
          date: saveDay,
          weight,
        }], { onConflict: "id", ignoreDuplicates: true });
        if (error) throw error;
      }
      const refreshed = await fetchWeightEntries();
      const verified = refreshed?.some(entry => entry.date === saveDay &&
        entry.weight === weight &&
        (!existingEntry || entry.id === existingEntry.id));
      if (!verified) {
        setWeightError("Tallennusta ei voitu vahvistaa. Tarkista yhteys ja mittaus ennen uutta yritystä. Kirjoittamasi arvo säilyi.");
        return;
      }
      if (!existingEntry) {
        if (entries.length === 0) trackGa4FirstWeight(stage, "account");
        else if (followUp) {
          trackGa4WeightFollowUp(stage, "account");
          if (secondWithinFortnight(entries,now)) trackGrowth("weight_second_14d","account");
        }
      }
      savedDay.current = saveDay;
      setWeightNotice(
        `${new Intl.NumberFormat("fi-FI").format(weight)} kg ${existingEntry ? "päivitetty" : "tallennettu"}. Punnituspäivä ${formatDay(saveDay)}.`,
      );
      resetWeightForm();
    } catch (error) {
      console.error("Error saving weight entry:", error);
      setWeightError(
        isGuest
          ? "Selain ei voinut tallentaa painoa. Tarkista selaimen tallennusasetukset. Kirjoittamasi arvo säilyi."
          : "Painoa ei voitu tallentaa. Tarkista yhteys ja yritä uudelleen. Kirjoittamasi arvo säilyi.",
      );
    } finally {
      savingWeight.current = false;
      setSavingWeight(false);
    }
  };

  const getLatestWeight = () => {
    if (entries.length === 0) return 0;
    return entries[entries.length - 1].weight;
  };

  const getWeightChange = () => {
    if (entries.length < 2) return null;
    const latest = entries[entries.length - 1].weight;
    const previous = entries[entries.length - 2].weight;
    return latest - previous;
  };

  const saveBirthDate = async () => {
    if (!birthDate || !user || !selectedDog || !dogScope) return;

    const birthDateString = localDay(birthDate);
    const request = ++birthRequest.current;

    try {
      // Check if puppy_books entry exists for this dog
      const { data: existingBook, error: checkError } = await supabase
        .from("puppy_books")
        .select("id")
        .eq("owner_id", user.id)
        .eq("puppy_id", selectedDog.id)
        .maybeSingle();

      if (checkError) throw checkError;

      if (existingBook) {
        // Update existing puppy book
        const { error: updateError } = await supabase
          .from("puppy_books")
          .update({ birth_date: birthDateString })
          .eq("id", existingBook.id);

        if (updateError) throw updateError;
      } else {
        // Create new puppy book
        const { error: insertError } = await supabase
          .from("puppy_books")
          .insert({
            owner_id: user.id,
            puppy_id: selectedDog.id,
            birth_date: birthDateString,
          });

        if (insertError) throw insertError;
      }

      // Update local state
      if (request === birthRequest.current) setBookBirth({ scope: dogScope, date: birthDateString });
      setShowBirthDatePicker(false);

      toast({
        title: "Syntymäpäivä tallennettu!",
        description: `${selectedDog.name}:n syntymäpäivä on nyt ${format(birthDate, "dd.MM.yyyy", { locale: fi })}`,
      });
    } catch (error) {
      console.error("Error saving birth date:", error);
      toast({
        title: "Virhe",
        description: "Syntymäpäivän tallentaminen epäonnistui",
        variant: "destructive",
      });
    }
  };

  if (!user && !isGuest) {
    return (
      <AuthModal
        isOpen={true}
        mode={isLogin ? "signin" : "signup"}
        onModeChange={(mode) => setIsLogin(mode === "signin")}
        onAuthSuccess={() => {}} // Auth state will be handled by GuestAuthContext
        fullScreen={true}
      />
    );
  }

  // Show onboarding for new users
  if (showOnboarding && user) {
    return (
      <OnboardingWizard user={user} onComplete={handleOnboardingComplete} />
    );
  }

  // Show loading state while checking for onboarding
  if (checkingOnboarding) {
    return (
      <div className="min-h-screen bg-gradient-primary flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto mb-4"></div>
          <p className="text-gray-600">Ladataan...</p>
        </div>
      </div>
    );
  }

  const handleTabSwipe = (direction: "left" | "right") => {
    const tabs = [
      "weight-tracking",
      ...(!isAdult ? ["growth-chart"] : []),
      "puppy-feeding",
      "news-feed",
    ];
    const currentIndex = tabs.indexOf(activeTab);

    if (direction === "left" && currentIndex < tabs.length - 1) {
      selectTab(tabs[currentIndex + 1]);
    } else if (direction === "right" && currentIndex > 0) {
      selectTab(tabs[currentIndex - 1]);
    }
  };

  const handleExportCSV = () => {
    if (!entries.length) return;

    // Header
    let csvContent = "Päivämäärä,Paino (kg),Ikä (vko)\n";

    const birthDateObj = selectedDogBirthDate
      ? new Date(selectedDogBirthDate)
      : null;

    // Rows
    entries.forEach((entry) => {
      let age = "";
      if (birthDateObj) {
        const entryDate = new Date(entry.date);
        const ageInWeeks = Math.floor(
          (entryDate.getTime() - birthDateObj.getTime()) /
            (1000 * 60 * 60 * 24 * 7),
        );
        age = Math.max(0, ageInWeeks).toString();
      }
      csvContent += `${formatDay(entry.date)},${entry.weight},${age}\n`;
    });

    // Download
    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
    const link = document.createElement("a");
    if (link.download !== undefined) {
      const url = URL.createObjectURL(blob);
      link.setAttribute("href", url);
      link.setAttribute(
        "download",
        `${selectedDog?.name || "pentu"}_painot.csv`,
      );
      link.style.visibility = "hidden";
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    }
  };

  const birthDatePicker =
    !selectedDogBirthDate && user && selectedDog ? (
      <Popover open={showBirthDatePicker} onOpenChange={setShowBirthDatePicker}>
        <PopoverTrigger asChild>
          <Button variant="outline" className="gap-2">
            <Calendar className="h-4 w-4" />
            Aseta syntymäpäivä
          </Button>
        </PopoverTrigger>
        <PopoverContent
          className="w-auto p-0 bg-white shadow-xl border-2"
          align="center"
        >
          <CalendarComponent
            mode="single"
            selected={birthDate}
            onSelect={(date) => setBirthDate(date)}
            disabled={(date) =>
              date > new Date() || date < new Date("1900-01-01")
            }
            initialFocus
            locale={fi}
          />
          <div className="p-3 border-t flex gap-2">
            <Button
              onClick={saveBirthDate}
              disabled={!birthDate}
              className="flex-1"
              size="sm"
            >
              Tallenna
            </Button>
            <Button
              variant="outline"
              onClick={() => {
                setShowBirthDatePicker(false);
                setBirthDate(undefined);
              }}
              className="flex-1"
              size="sm"
            >
              Peruuta
            </Button>
          </div>
        </PopoverContent>
      </Popover>
    ) : null;

  return (
    <div
      ref={containerRef}
      className="weight-workspace relative"
      style={{
        transform: shouldShowIndicator
          ? `translateY(${Math.min(pullDistance * 0.5, 40)}px)`
          : "none",
        transition: shouldShowIndicator ? "none" : "transform 0.2s ease-out",
        scrollbarGutter: "stable",
      }}
    >
      {/* Pull to refresh indicator */}
      {shouldShowIndicator && (
        <div
          className="absolute top-0 left-0 right-0 flex items-center justify-center py-4 bg-white/80 backdrop-blur-sm z-50"
          style={{
            opacity: Math.min(pullDistance / 80, 1),
            transform: `translateY(${-40 + Math.min(pullDistance * 0.5, 40)}px)`,
          }}
        >
          <RefreshCw
            className={`h-6 w-6 text-primary ${isRefreshing ? "animate-spin" : ""}`}
          />
          <span className="ml-2 text-sm text-gray-600">
            {isRefreshing
              ? "Päivitetään..."
              : pullDistance > 80
                ? "Päästä päivittääksesi"
                : "Vedä alas päivittääksesi"}
          </span>
        </div>
      )}

      <div className="weight-workspace-body">
        <div className="weight-recording">
          {/* Dog Selector */}
          {user && (
            <fieldset
              disabled={isSavingWeight}
              className="mb-6"
              aria-label="Koiran valinta"
            >
              <DogSelector
                user={user}
                selectedDogId={selectedDog?.id}
                onDogSelect={selectDog}
              />
            </fieldset>
          )}

          {/* Weight Entry Section - Always Visible */}
          {(selectedDog || isGuest) && (
            <div id="uusi-punnitus" ref={focusEntry} tabIndex={-1} className="mb-6">
              <Card className="bg-white/80">
                <CardHeader className="pb-3">
                  <h2 className="weight-entry-title flex flex-wrap items-center gap-2">
                    <Scale className="h-6 w-6 text-primary" />
                    {editingId ? "Muokkaa painomittausta" : "Lisää painomittaus"}{" "}
                    {isGuest && (
                      <Badge
                        variant="outline"
                        className="bg-amber-100 text-amber-800 border-amber-300 ml-2"
                      >
                        Tällä selaimella
                      </Badge>
                    )}
                  </h2>
                </CardHeader>
                <CardContent className="space-y-4">
                  {returning && entries.length > 0 && <p className="wr-confirm">
                    {selectedDog?.name} · Edellinen paino {getLatestWeight().toLocaleString("fi")} kg ({formatDay(entries[entries.length-1].date)}).
                  </p>}
                  <form
                    noValidate
                    aria-label={editingId ? "Painomittauksen muokkaus" : "Uusi painomittaus"}
                    aria-busy={isSavingWeight}
                    onSubmit={(event) => {
                      event.preventDefault();
                      void addWeightEntry();
                    }}
                  >
                    <div className="weight-entry-fields flex flex-col sm:flex-row gap-3 sm:gap-4">
                      <div className="flex-1 min-w-0">
                        <Label
                          htmlFor="current-weight"
                          className="text-base font-medium mb-2 block"
                        >
                          Paino (kg)
                        </Label>
                        <Input
                          id="current-weight"
                          ref={weightInput}
                          name="weight"
                          type="text"
                          inputMode="decimal"
                          autoComplete="off"
                          disabled={isSavingWeight}
                          aria-invalid={Boolean(weightError)}
                          aria-describedby={`weight-help${weightError ? " weight-error" : ""}`}
                          value={currentWeight}
                          onChange={(e) => {
                            setCurrentWeight(e.target.value);
                            setWeightError("");
                            setWeightNotice("");
                          }}
                          placeholder="Esim. 2,5"
                          className="h-12 text-base rounded-xl border-2 focus:border-primary focus:ring-primary"
                        />
                      </div>
                      <div className="flex-1 min-w-0">
                        <Label
                          htmlFor="weight-date"
                          className="text-base font-medium mb-2 block"
                        >
                          Punnituspäivä
                        </Label>
                        <Input
                          id="weight-date"
                          ref={dateInput}
                          name="date"
                          type="date"
                          max={today}
                          value={measurementDate}
                          disabled={isSavingWeight}
                          aria-invalid={Boolean(dateError)}
                          aria-describedby={dateError ? "weight-date-error" : undefined}
                          onChange={(event) => {
                            setDateOverride(event.target.value);
                            setDateError("");
                            setWeightNotice("");
                          }}
                          className="h-12 rounded-xl border-2"
                        />
                      </div>
                      <div className="flex items-end">
                        <Button
                          type="submit"
                          isLoading={isSavingWeight}
                          disabled={!isGuest && !accountHistory}
                          loadingText="Tallennetaan…"
                          size="mobile"
                          className="weight-entry-submit w-full h-12"
                        >
                          {editingId
                            ? "Tallenna muutos"
                            : !isGuest && sameDayEntry
                              ? "Päivitä paino"
                              : "Lisää paino"}
                        </Button>
                      </div>
                    </div>
                    <p id="weight-help" className="site-field-hint mt-3">
                      Voit käyttää pilkkua tai pistettä. Valitse mittauksen päivä,
                      jos se tehtiin aiemmin. {isGuest && "Paino tallentuu tähän selaimeen."}
                    </p>
                    {!isGuest && sameDayEntry && !editingId && (
                      <p className="site-field-hint mt-2">
                        Tallennus päivittää valitun päivän viimeisimmän mittauksen
                        ({new Intl.NumberFormat("fi-FI").format(sameDayEntry.weight)} kg).
                      </p>
                    )}
                    {!isGuest && !accountHistory && (
                      historyLoadFailed
                        ? <Button type="button" variant="outline" className="mt-3" onClick={fetchWeightEntries}>Lataa mittaukset uudelleen</Button>
                        : <p className="site-field-hint mt-2">Haetaan aiempia mittauksia…</p>
                    )}
                    {editingId && (
                      <Button type="button" variant="outline" className="mt-3" disabled={isSavingWeight} onClick={resetWeightForm}>
                        Peruuta muokkaus
                      </Button>
                    )}
                    {weightError && (
                      <p
                        id="weight-error"
                        role="alert"
                        className="mt-3 text-sm text-red-700"
                      >
                        {weightError}
                      </p>
                    )}
                    {dateError && (
                      <p id="weight-date-error" role="alert" className="mt-3 text-sm text-red-700">
                        {dateError}
                      </p>
                    )}
                    <p
                      role="status"
                      aria-live="polite"
                      className="site-field-hint weight-save-notice mt-3"
                    >
                      {weightNotice}
                    </p>
                    {activeTab === "growth-chart" && weightNotice && (
                      <button type="button" className="gx-return" onClick={() => {
                        setInspectDay(savedDay.current);
                        const section = document.getElementById("kasvukayra");
                        section?.focus({ preventScroll: true });
                        section?.scrollIntoView({ block: "start" });
                      }}>
                        <TrendingUp size={18} aria-hidden /> Näytä punnitus käyrällä
                      </button>
                    )}
                  </form>
                  {entries.length > 0 && !editingId && <AfterWeight key={dogScope}
                    entries={entries} adult={isAdult} dog={isGuest ? undefined : selectedDog?.id} />}
                </CardContent>
              </Card>
            </div>
          )}
        </div>
        <Tabs
          value={activeTab}
          onValueChange={selectTab}
          onSwipe={activeTab === "growth-chart" || (activeTab === "weight-tracking" && entries.length) ? undefined : handleTabSwipe}
          className="space-y-6"
        >
          <TabsList
            className={cn(
              "grid w-full h-16 md:h-14 rounded-2xl bg-white/50 backdrop-blur-sm overflow-x-auto",
              isAdult ? "grid-cols-3" : "grid-cols-4",
            )}
          >
            <TabsTrigger
              value="weight-tracking"
              className={cn(
                "flex flex-col sm:flex-row items-center gap-1 sm:gap-2 rounded-xl transition-all duration-200 hover:scale-105 px-2 sm:px-4 text-white font-medium",
                activeTab === "weight-tracking"
                  ? "bg-gradient-cool !important"
                  : "text-muted-foreground hover:text-foreground",
              )}
            >
              <Scale className="h-5 w-5 sm:h-4 sm:w-4" />
              <span className="text-xs sm:text-sm">Paino</span>
            </TabsTrigger>
            {!isAdult && (
              <TabsTrigger
                value="growth-chart"
                className={cn(
                  "flex flex-col sm:flex-row items-center gap-1 sm:gap-2 rounded-xl transition-all duration-200 hover:scale-105 px-2 sm:px-4 text-white font-medium",
                  activeTab === "growth-chart"
                    ? "bg-gradient-purple !important"
                    : "text-muted-foreground hover:text-foreground",
                )}
              >
                <TrendingUp className="h-5 w-5 sm:h-4 sm:w-4" />
                <span className="text-xs sm:text-sm">Kasvu</span>
              </TabsTrigger>
            )}
            <TabsTrigger
              value="puppy-feeding"
              className={cn(
                "flex flex-col sm:flex-row items-center gap-1 sm:gap-2 rounded-xl transition-all duration-200 hover:scale-105 px-2 sm:px-4 text-white font-medium",
                activeTab === "puppy-feeding"
                  ? "bg-gradient-warm !important"
                  : "text-muted-foreground hover:text-foreground",
              )}
            >
              <Utensils className="h-5 w-5 sm:h-4 sm:w-4" />
              <span className="text-xs sm:text-sm">Ruokinta</span>
            </TabsTrigger>
            <TabsTrigger
              value="news-feed"
              className={cn(
                "flex flex-col sm:flex-row items-center gap-1 sm:gap-2 rounded-xl transition-all duration-200 hover:scale-105 px-2 sm:px-4 text-white font-medium",
                activeTab === "news-feed"
                  ? "bg-gradient-purple !important"
                  : "text-muted-foreground hover:text-foreground",
              )}
            >
              <Bell className="h-5 w-5 sm:h-4 sm:w-4" />
              <span className="text-xs sm:text-sm">Uutiset</span>
            </TabsTrigger>
          </TabsList>

          <TabsContent
            value="weight-tracking"
            className="space-y-6"
          >
            {selectedDog || isGuest ? (
              <>
                <div className="flex justify-between items-center mb-4">
                  <h2 className="text-lg font-semibold text-gray-700">
                    Yhteenveto
                  </h2>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={handleExportCSV}
                    className="gap-2 text-stone-600 hover:text-stone-900"
                  >
                    <Download className="h-4 w-4" />
                    Lataa CSV
                  </Button>
                </div>

                {/* Stats Cards */}
                <dl
                  className="weight-summary"
                  aria-label="Painonseurannan yhteenveto"
                >
                  <div>
                    <dt>Viimeisin paino</dt>
                    <dd>
                      {entries.length
                        ? `${new Intl.NumberFormat("fi-FI").format(getLatestWeight())} kg`
                        : "Ei vielä"}
                    </dd>
                  </div>
                  <div>
                    <dt>Muutos edelliseen</dt>
                    <dd>
                      {entries.length > 1 && getWeightChange() !== null
                        ? `${getWeightChange()! > 0 ? "+" : ""}${new Intl.NumberFormat("fi-FI", { maximumFractionDigits: 1 }).format(getWeightChange()!)} kg`
                        : "Ei vielä"}
                    </dd>
                  </div>
                  <div>
                    <dt>Mittauksia</dt>
                    <dd>{entries.length}</dd>
                  </div>
                </dl>

                {entries.length > 0 ? (
                  <Card className="weight-history-chart gx-history">
                    <CardHeader>
                      <h2 className="food-panel-title">Omat painomittaukset</h2>
                    </CardHeader>
                    <CardContent>
                      {!isAdult && user && selectedDog && (
                        <div className="mb-4 flex justify-end">
                          <ShareGrowthChart
                            dog={{
                              id: selectedDog.id,
                              name: selectedDog.name,
                              breed: selectedDog.breed,
                              user_id: user?.id || "",
                              created_at: new Date().toISOString(),
                            }}
                            weightData={entries.map((entry) => ({
                              ...entry,
                              dog_id: selectedDog.id,
                            }))}
                          />
                        </div>
                      )}
                      <div>
                        <Suspense fallback={<p role="status">Ladataan painokäyrää.</p>}>
                          <HistoryPlot key={dogScope} weights={entries} adult={isAdult} />
                        </Suspense>
                      </div>
                      {!isAdult && <button type="button" className="site-link gx-open" onClick={()=>{
                        setTab("growth-chart");
                        navigate({ search, hash:GROWTH_ANCHOR }, {preventScrollReset:true});
                      }}>Avaa kasvuvertailu <TrendingUp aria-hidden size={18}/></button>}
                      <details className="annual-chart-data">
                        <summary>Näytä tarkat mittaukset</summary>
                        <BookWeightTable weights={entries.map(entry=>({...entry,kg:entry.weight}))}
                          renderAction={(entry) => (
                            <button
                              type="button"
                              className="site-link"
                              disabled={isSavingWeight}
                              aria-label={`Muokkaa mittausta ${formatDay(entry.date)}, ${new Intl.NumberFormat("fi-FI").format(entry.weight)} kg`}
                              onClick={() => startWeightEdit(entry)}
                            >
                              Muokkaa
                            </button>
                          )}
                        />
                      </details>
                      {!isAdult && birthDatePicker && (
                        <div className="mt-4">
                          <p className="site-field-hint mb-3">
                            Lisää syntymäpäivä, jos haluat nähdä pennun iän ja kasvun viitekäyrän Kasvu-välilehdellä.
                          </p>
                          {birthDatePicker}
                        </div>
                      )}
                    </CardContent>
                  </Card>
                ) : (
                  <Card className="bg-white/80 backdrop-blur-sm border-0 shadow-xl rounded-2xl">
                    <CardContent className="text-center py-12">
                      <TrendingUp className="h-16 w-16 text-gray-400 mx-auto mb-4" />
                      <h3 className="text-xl font-semibold text-gray-700 mb-2">
                        Ensimmäinen mittaus aloittaa seurannan
                      </h3>
                      <p className="text-gray-500 mb-6">
                        Lisää tämän päivän paino tai aiempi mittaus.
                        Ensimmäinen mittaus näkyy pisteenä, ja käyrä muodostuu
                        eri päivien mittauksista.
                      </p>

                      {birthDatePicker}
                    </CardContent>
                  </Card>
                )}

                {entries.length > 0 && (
                  <details className="border-t border-stone-300">
                    <summary className="min-h-11 cursor-pointer py-3 font-semibold">
                      Näytä seurannan saavutukset
                    </summary>
                    <AchievementSystem weightData={entries} />
                  </details>
                )}
              </>
            ) : (
              <Card className="bg-white/80 backdrop-blur-sm border-0 shadow-xl rounded-2xl">
                <CardContent className="text-center py-12">
                  <Scale className="h-16 w-16 text-gray-400 mx-auto mb-4" />
                  <h3 className="text-xl font-semibold text-[var(--color-text-primary)] mb-2">
                    {isGuest ? "Aloita painonseuranta" : "Valitse koira"}
                  </h3>
                  <p className="text-gray-500">
                    {isGuest
                      ? "Lisää ensimmäinen painomittaus pentullesi"
                      : "Valitse ensin koira aloittaaksesi painonseurannan"}
                  </p>
                </CardContent>
              </Card>
            )}
          </TabsContent>

          {!isAdult && (
            <TabsContent value="growth-chart" className="gx-tab">
              <div id="kasvukayra" ref={focusGrowth} tabIndex={-1}>
                {user && !accountHistory ? (
                  <p role="status">{historyLoadFailed ? "Punnituksia ei voitu ladata. Yritä uudelleen punnituslomakkeelta." : selectedDog ? "Haetaan punnituksia…" : "Valitse koira punnituslomakkeelta."}</p>
                ) : <Suspense fallback={<p role="status">Ladataan kasvuvertailua.</p>}>
                  <GrowthDevelopmentSection
                    key={dogScope}
                    name={isGuest ? guestDogProfile?.name : selectedDog?.name}
                    inspectDay={weightNotice ? inspectDay : undefined}
                    storySource={isGuest ? {} : user && selectedDog ? {owner:user.id,dog:selectedDog.id} : undefined}
                    onWeigh={selectedDog || isGuest ? () => {
                      weightInput.current?.focus({ preventScroll: true });
                      weightInput.current?.scrollIntoView({ block: "center" });
                    } : undefined}
                    weightData={entries}
                    birthDate={selectedDogBirthDate || undefined}
                    sex={isGuest ? guestDogProfile?.gender : undefined}
                    storageKey={dogScope ? `pentulaskuri-growth-reference:${dogScope}` : undefined}
                  />
                </Suspense>}
              </div>
            </TabsContent>
          )}

          <TabsContent value="puppy-feeding" className="animate-fade-in">
            {isAdult ? (
              <AdultFoodCalculator
                currentWeight={getLatestWeight() || undefined}
              />
            ) : user ? (
              <AdvancedFoodCalculator />
            ) : (
              <div className="text-center p-8">
                <p className="text-gray-600">
                  Kirjaudu sisään käyttääksesi ruokalaskuria
                </p>
              </div>
            )}
          </TabsContent>

          <TabsContent value="news-feed" className="animate-fade-in">
            <SafetyNewsFeed />
          </TabsContent>
        </Tabs>
      </div>

      <Toaster />
    </div>
  );
}
