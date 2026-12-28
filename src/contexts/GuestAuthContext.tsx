import React, {
  createContext,
  useContext,
  useState,
  useEffect,
  useCallback,
  ReactNode,
} from "react";
import { User } from "@supabase/supabase-js";
import { supabase } from "@/integrations/supabase/client";
import { signInWithEnabledProvider } from "@/services/authProviderService";
import { type WeightMeasurement } from "@/features/weight-tracking/measurements";
import { rememberBookReturn } from "@/utils/authReturn";
import { localDay } from "@/utils/localDay";

type GuestWeightEntry = WeightMeasurement & { created_at: string };

interface GuestDogProfile {
  name: string;
  breed?: string;
  birthDate?: string;
  gender?: string;
}

interface GuestAuthContextType {
  // Auth state
  user: User | null;
  isGuest: boolean;
  isLoading: boolean;

  // Guest data
  guestWeightEntries: GuestWeightEntry[];
  guestDogProfile: GuestDogProfile | null;

  // Guest actions
  addGuestWeightEntry: (weight: number, date?: string) => boolean;
  updateGuestWeightEntry: (
    id: string,
    measurement: Pick<GuestWeightEntry, "date" | "weight">,
  ) => void;
  updateGuestDogProfile: (profile: GuestDogProfile) => void;
  clearGuestData: () => void;

  // Auth actions
  signInWithEmail: (email: string, password: string) => Promise<User>;
  signUpWithEmail: (email: string, password: string) => Promise<User | null>;
  signInWithOAuth: (provider: "google" | "apple") => Promise<boolean>;
  signOut: () => Promise<void>;
  removeTransferred: (snapshot: WeightMeasurement[]) => void;
}

const GuestAuthContext = createContext<GuestAuthContextType | undefined>(
  undefined,
);

const GUEST_DATA_KEY = "pentulaskuri-guest-data";
const GUEST_PROFILE_KEY = "pentulaskuri-guest-profile";

function readGuestWeightEntries(): GuestWeightEntry[] {
  const stored = JSON.parse(localStorage.getItem(GUEST_DATA_KEY) ?? "[]");
  if (!Array.isArray(stored)) throw new Error("Invalid guest measurements");
  return stored;
}

interface GuestAuthProviderProps {
  children: ReactNode;
}

export function GuestAuthProvider({ children }: GuestAuthProviderProps) {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [guestWeightEntries, setGuestWeightEntries] = useState<
    GuestWeightEntry[]
  >([]);
  const [guestDogProfile, setGuestDogProfile] =
    useState<GuestDogProfile | null>(null);

  const isGuest = !user;

  const clearGuestData = useCallback(() => {
    setGuestWeightEntries([]);
    setGuestDogProfile(null);
    localStorage.removeItem(GUEST_DATA_KEY);
    localStorage.removeItem(GUEST_PROFILE_KEY);
  }, []);

  const saveGuestWeightEntries = useCallback((entries: GuestWeightEntry[]) => {
    localStorage.setItem(GUEST_DATA_KEY, JSON.stringify(entries));
    setGuestWeightEntries(entries);
  }, []);

  const addGuestWeightEntry = useCallback(
    (weight: number, date = localDay()) => {
      const newEntry: GuestWeightEntry = {
        id: `guest-${crypto.randomUUID()}`,
        date,
        weight,
        created_at: new Date().toISOString(),
      };

      const previous = readGuestWeightEntries();
      saveGuestWeightEntries([newEntry, ...previous]);
      return previous.length === 0;
    },
    [saveGuestWeightEntries],
  );

  const updateGuestWeightEntry = useCallback(
    (id: string, measurement: Pick<GuestWeightEntry, "date" | "weight">) => {
      const previous = readGuestWeightEntries();
      if (!previous.some((entry) => entry.id === id))
        throw new Error("Missing guest measurement");
      saveGuestWeightEntries(
        previous.map((entry) =>
          entry.id === id ? { ...entry, ...measurement } : entry,
        ),
      );
    },
    [saveGuestWeightEntries],
  );

  const updateGuestDogProfile = useCallback((profile: GuestDogProfile) => {
    try {
      localStorage.setItem(GUEST_PROFILE_KEY, JSON.stringify(profile));
    } catch {
      /* Optional profile. */
    }
    setGuestDogProfile(profile);
  }, []);

  // Re-read storage after the server ack. Preserve edits and additions from other tabs.
  const removeTransferred = useCallback(
    (snapshot: WeightMeasurement[]) => {
      const confirmed = new Map(snapshot.map((row) => [row.id, row]));
      const remaining = readGuestWeightEntries().filter((entry) => {
        const match = confirmed.get(entry.id);
        return (
          !match || entry.date !== match.date || entry.weight !== match.weight
        );
      });
      if (remaining.length) saveGuestWeightEntries(remaining);
      else clearGuestData();
    },
    [clearGuestData, saveGuestWeightEntries],
  );

  // Load guest data from localStorage on mount
  useEffect(() => {
    const loadEntries = () => {
      try {
        const entries = readGuestWeightEntries();
        setGuestWeightEntries(entries);
      } catch (error) {
        console.error("Failed to parse guest weight entries:", error);
      }
    };
    loadEntries();

    let savedProfile: string | null = null;
    try {
      savedProfile = localStorage.getItem(GUEST_PROFILE_KEY);
    } catch {
      /* Optional profile. */
    }
    if (savedProfile) {
      try {
        setGuestDogProfile(JSON.parse(savedProfile));
      } catch (error) {
        console.error("Failed to parse guest profile:", error);
      }
    }
    const onStorage = (event: StorageEvent) => {
      if (event.key === GUEST_DATA_KEY || event.key === null) loadEntries();
      if (event.key === GUEST_PROFILE_KEY || event.key === null) {
        try {
          setGuestDogProfile(
            event.newValue ? JSON.parse(event.newValue) : null,
          );
        } catch {
          /* Invalid profile. */
        }
      }
    };
    window.addEventListener("storage", onStorage);
    return () => window.removeEventListener("storage", onStorage);
  }, []);

  // Keep the auth callback synchronous. Database operations run only after
  // a session and a destination dog have been confirmed in the UI.
  useEffect(() => {
    let active = true;
    let received = false;
    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      if (!active) return;
      received = true;
      setUser(session?.user ?? null);
      setIsLoading(false);
    });
    void supabase.auth
      .getSession()
      .then(({ data }) => {
        if (active && !received) setUser(data.session?.user ?? null);
      })
      .catch(() => {
        if (active && !received) setUser(null);
      })
      .finally(() => {
        if (active) setIsLoading(false);
      });
    return () => {
      active = false;
      subscription.unsubscribe();
    };
  }, []);

  const returnToWeights = () => {
    const stage =
      new URLSearchParams(location.search).get("vaihe") === "aikuinen";
    const query = stage ? "?next=weights&vaihe=aikuinen" : "?next=weights";
    rememberBookReturn(query, window.location.hash);
    return window.location.origin + "/auth/callback" + query;
  };

  const signInWithEmail = async (email: string, password: string) => {
    const { data, error } = await supabase.auth.signInWithPassword({
      email,
      password,
    });
    if (error || !data.session)
      throw new Error(
        "Kirjautuminen ei onnistunut. Tarkista sähköposti ja salasana.",
      );
    setUser(data.session.user);
    return data.session.user;
  };

  const signUpWithEmail = async (email: string, password: string) => {
    const { data, error } = await supabase.auth.signUp({
      email,
      password,
      options: { emailRedirectTo: returnToWeights() },
    });
    if (error)
      throw new Error(
        "Tilin luominen ei onnistunut. Tarkista tiedot tai kokeile kirjautua sisään.",
      );
    if (data.session) setUser(data.session.user);
    return data.session?.user ?? null;
  };

  const signInWithOAuth = async (provider: "google" | "apple") => {
    const { error } = await signInWithEnabledProvider(provider, {
      redirectTo: returnToWeights(),
    });
    return !error;
  };

  const signOut = async (): Promise<void> => {
    try {
      await supabase.auth.signOut();
      // Keep guest data when signing out
    } catch (error) {
      console.error("Sign out error:", error);
    }
  };

  const value: GuestAuthContextType = {
    user,
    isGuest,
    isLoading,
    guestWeightEntries,
    guestDogProfile,
    addGuestWeightEntry,
    updateGuestWeightEntry,
    updateGuestDogProfile,
    clearGuestData,
    signInWithEmail,
    signUpWithEmail,
    signInWithOAuth,
    signOut,
    removeTransferred,
  };

  return (
    <GuestAuthContext.Provider value={value}>
      {children}
    </GuestAuthContext.Provider>
  );
}

export function useGuestAuth() {
  const context = useContext(GuestAuthContext);
  if (context === undefined) {
    throw new Error("useGuestAuth must be used within a GuestAuthProvider");
  }
  return context;
}
