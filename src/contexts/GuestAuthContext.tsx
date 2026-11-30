import React, { createContext, useContext, useState, useEffect, useCallback, useRef, ReactNode } from 'react'
import { User } from '@supabase/supabase-js'
import { supabase } from '@/integrations/supabase/client'
import { signInWithEnabledProvider } from '@/services/authProviderService'
import { type WeightMeasurement } from '@/features/weight-tracking/measurements'
import { localDay } from '@/utils/localDay'

type GuestWeightEntry = WeightMeasurement & { created_at: string }

interface GuestDogProfile {
  name: string
  breed?: string
  birthDate?: string
  gender?: string
}

interface GuestAuthContextType {
  // Auth state
  user: User | null
  isGuest: boolean
  isLoading: boolean

  // Guest data
  guestWeightEntries: GuestWeightEntry[]
  guestDogProfile: GuestDogProfile | null

  // Guest actions
  addGuestWeightEntry: (weight: number, date?: string) => boolean
  updateGuestWeightEntry: (id: string, measurement: Pick<GuestWeightEntry, 'date' | 'weight'>) => void
  updateGuestDogProfile: (profile: GuestDogProfile) => void
  clearGuestData: () => void

  // Auth actions
  signInWithEmail: (email: string, password: string) => Promise<boolean>
  signUpWithEmail: (email: string, password: string) => Promise<boolean>
  signInWithOAuth: (provider: 'google' | 'apple') => Promise<boolean>
  signOut: () => Promise<void>
  syncGuestDataToUser: () => Promise<void>
}

const GuestAuthContext = createContext<GuestAuthContextType | undefined>(undefined)

const GUEST_DATA_KEY = 'pentulaskuri-guest-data'
const GUEST_PROFILE_KEY = 'pentulaskuri-guest-profile'

function readGuestWeightEntries(): GuestWeightEntry[] {
  const stored = JSON.parse(localStorage.getItem(GUEST_DATA_KEY) ?? '[]')
  if (!Array.isArray(stored)) throw new Error('Invalid guest measurements')
  return stored
}

interface GuestAuthProviderProps {
  children: ReactNode
}

export function GuestAuthProvider({ children }: GuestAuthProviderProps) {
  const [user, setUser] = useState<User | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [guestWeightEntries, setGuestWeightEntries] = useState<GuestWeightEntry[]>([])
  const [guestDogProfile, setGuestDogProfile] = useState<GuestDogProfile | null>(null)

  const isGuest = !user

  // Refs to hold latest values for effects
  const latestGuestEntriesRef = useRef(guestWeightEntries)
  const syncRef = useRef<(() => Promise<void>) | null>(null)

  // Helper actions (defined before syncGuestDataToUser to avoid TDZ)
  const clearGuestData = useCallback(() => {
    latestGuestEntriesRef.current = []
    setGuestWeightEntries([])
    setGuestDogProfile(null)
    localStorage.removeItem(GUEST_DATA_KEY)
    localStorage.removeItem(GUEST_PROFILE_KEY)
  }, [])

  const saveGuestWeightEntries = useCallback((entries: GuestWeightEntry[]) => {
    localStorage.setItem(GUEST_DATA_KEY, JSON.stringify(entries))
    latestGuestEntriesRef.current = entries
    setGuestWeightEntries(entries)
  }, [])

  const addGuestWeightEntry = useCallback((weight: number, date = localDay()) => {
    const newEntry: GuestWeightEntry = {
      id: `guest-${crypto.randomUUID()}`,
      date,
      weight,
      created_at: new Date().toISOString()
    }

    const previous = readGuestWeightEntries()
    saveGuestWeightEntries([newEntry, ...previous])
    return previous.length === 0
  }, [saveGuestWeightEntries])

  const updateGuestWeightEntry = useCallback((id: string, measurement: Pick<GuestWeightEntry, 'date' | 'weight'>) => {
    const previous = readGuestWeightEntries()
    if (!previous.some(entry => entry.id === id)) throw new Error('Missing guest measurement')
    saveGuestWeightEntries(previous.map(entry => entry.id === id ? { ...entry, ...measurement } : entry))
  }, [saveGuestWeightEntries])

  const updateGuestDogProfile = useCallback((profile: GuestDogProfile) => {
    setGuestDogProfile(profile)
  }, [])

  const syncGuestDataToUser = useCallback(async (): Promise<void> => {
    if (!user || guestWeightEntries.length === 0) return

    try {
      // First, create a dog profile if guest has one
      let dogId: string | null = null

      if (guestDogProfile) {
        const { data: dogData, error: dogError } = await supabase
          .from('dogs')
          .insert({
            user_id: user.id,
            name: guestDogProfile.name,
            breed: guestDogProfile.breed,
          })
          .select()
          .maybeSingle()

        if (dogError) {
          console.error('Error creating dog profile:', dogError)
        } else if (dogData) {
          dogId = dogData.id
        }
      }

      // Sync weight entries
      const weightEntriesToSync = guestWeightEntries.map(entry => ({
        user_id: user.id,
        dog_id: dogId,
        date: entry.date,
        weight: entry.weight
      }))

      const { error: weightError } = await supabase
        .from('weight_entries')
        .insert(weightEntriesToSync)

      if (weightError) {
        console.error('Error syncing weight entries:', weightError)
        throw weightError
      }

      // Create a puppy book if we created a dog
      if (dogId && guestDogProfile) {
        const { error: bookError } = await supabase
          .from('puppy_books')
          .insert({
            owner_id: user.id,
            dog_id: dogId,
            title: `${guestDogProfile.name}n elämäntarina`,
            birth_date: guestDogProfile.birthDate || null
          })

        if (bookError) {
          console.error('Error creating puppy book:', bookError)
        }
      }

      // Clear guest data after successful sync
      clearGuestData()
    } catch (error) {
      console.error('Error syncing guest data to user:', error)
      throw error
    }
  }, [user, guestWeightEntries, guestDogProfile, clearGuestData])

  // Update refs when values change
  useEffect(() => {
    latestGuestEntriesRef.current = guestWeightEntries
  }, [guestWeightEntries])

  useEffect(() => {
    syncRef.current = syncGuestDataToUser
  }, [syncGuestDataToUser])

  // Load guest data from localStorage on mount
  useEffect(() => {
    const loadEntries = () => {
      try {
        const entries = readGuestWeightEntries()
        latestGuestEntriesRef.current = entries
        setGuestWeightEntries(entries)
      } catch (error) {
        console.error('Failed to parse guest weight entries:', error)
      }
    }
    loadEntries()

    const savedProfile = localStorage.getItem(GUEST_PROFILE_KEY)
    if (savedProfile) {
      try {
        setGuestDogProfile(JSON.parse(savedProfile))
      } catch (error) {
        console.error('Failed to parse guest profile:', error)
      }
    }
    const onStorage = (event: StorageEvent) => {
      if (event.key === GUEST_DATA_KEY || event.key === null) loadEntries()
    }
    window.addEventListener('storage', onStorage)
    return () => window.removeEventListener('storage', onStorage)
  }, [])

  // Initialize auth state
  useEffect(() => {
    // Get initial session
    supabase.auth.getSession().then(({ data: { session } }) => {
      setUser(session?.user ?? null)
      setIsLoading(false)
    })

    // Listen for auth changes
    const { data: { subscription } } = supabase.auth.onAuthStateChange(async (event, session) => {
      const newUser = session?.user ?? null
      setUser(newUser)
      setIsLoading(false)

      // Handle OAuth guest data sync
      if (event === 'SIGNED_IN' && newUser && sessionStorage.getItem('pentulaskuri-oauth-guest-sync') === 'true') {
        const guestCount = sessionStorage.getItem('pentulaskuri-oauth-guest-count')

        // Clear the session storage flags
        sessionStorage.removeItem('pentulaskuri-oauth-guest-sync')
        sessionStorage.removeItem('pentulaskuri-oauth-guest-count')

        // Attempt to sync guest data if available using refs
        const currentEntries = latestGuestEntriesRef.current
        const currentSync = syncRef.current
        
        if (currentEntries.length > 0 && currentSync) {
          try {
            await currentSync()
            console.log(`OAuth login: Successfully synced ${currentEntries.length} guest weight entries`)
          } catch (error) {
            console.error('OAuth login: Failed to sync guest data:', error)
          }
        }
      }
    })

    return () => subscription.unsubscribe()
  }, []) // Empty dependency array using refs instead

  useEffect(() => {
    if (guestDogProfile) {
      localStorage.setItem(GUEST_PROFILE_KEY, JSON.stringify(guestDogProfile))
    }
  }, [guestDogProfile])

  const signInWithEmail = async (email: string, password: string): Promise<boolean> => {
    try {
      const { error } = await supabase.auth.signInWithPassword({ email, password })
      if (error) throw error
      return true
    } catch (error) {
      console.error('Sign in error:', error)
      return false
    }
  }

  const signUpWithEmail = async (email: string, password: string): Promise<boolean> => {
    try {
      const { error } = await supabase.auth.signUp({
        email,
        password,
        options: {
          emailRedirectTo: `${window.location.origin}/`
        }
      })
      if (error) throw error
      return true
    } catch (error) {
      console.error('Sign up error:', error)
      return false
    }
  }

  const signInWithOAuth = async (provider: 'google' | 'apple'): Promise<boolean> => {
    try {
      const { error } = await signInWithEnabledProvider(provider, {
        redirectTo: `${window.location.origin}/`,
        queryParams: {
          access_type: 'offline',
          prompt: 'consent'
        }
      })
      if (error) throw error
      return true
    } catch (error) {
      console.error('OAuth sign in error:', error)
      return false
    }
  }

  const signOut = async (): Promise<void> => {
    try {
      await supabase.auth.signOut()
      // Keep guest data when signing out
    } catch (error) {
      console.error('Sign out error:', error)
    }
  }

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
    syncGuestDataToUser
  }

  return (
    <GuestAuthContext.Provider value={value}>
      {children}
    </GuestAuthContext.Provider>
  )
}

export function useGuestAuth() {
  const context = useContext(GuestAuthContext)
  if (context === undefined) {
    throw new Error('useGuestAuth must be used within a GuestAuthProvider')
  }
  return context
}
