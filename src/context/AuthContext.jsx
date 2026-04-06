import { createContext, useContext, useEffect, useState } from 'react'
import { supabase, getUserProfile, upsertUserProfile } from '../lib/supabase'

const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null)
  const [profile, setProfile] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    // Get initial session
    supabase.auth.getSession().then(({ data: { session } }) => {
      setUser(session?.user ?? null)
      if (session?.user) loadProfile(session.user.email)
      setLoading(false)
    })

    // Listen for auth changes
    const { data: { subscription } } = supabase.auth.onAuthStateChange(async (_event, session) => {
      setUser(session?.user ?? null)
      if (session?.user) {
        await loadProfile(session.user.email)
      } else {
        setProfile(null)
      }
    })

    return () => subscription.unsubscribe()
  }, [])

  async function loadProfile(email) {
    let p = await getUserProfile(email)
    if (!p) {
      // Create profile on first login
      await upsertUserProfile({
        email,
        name: email.split('@')[0],
        subscription_status: 'free',
        rsvp_count_this_month: 0,
        favorite_count_this_month: 0,
        month_reset_date: new Date().toISOString().slice(0, 10),
      })
      p = await getUserProfile(email)
    }
    setProfile(p)
  }

  async function sendMagicLink(email) {
    const redirectTo = `${window.location.origin}/auth/callback`
    const { error } = await supabase.auth.signInWithOtp({
      email,
      options: { emailRedirectTo: redirectTo }
    })
    return { error }
  }

  async function signOut() {
    await supabase.auth.signOut()
    setUser(null)
    setProfile(null)
  }

  async function refreshProfile() {
    if (user?.email) await loadProfile(user.email)
  }

  const isProUser = profile?.subscription_status === 'pro'
  const canRSVP = isProUser || (profile?.rsvp_count_this_month ?? 0) < 3
  const canFavorite = isProUser || (profile?.favorite_count_this_month ?? 0) < 5

  return (
    <AuthContext.Provider value={{
      user,
      profile,
      loading,
      isProUser,
      canRSVP,
      canFavorite,
      sendMagicLink,
      signOut,
      refreshProfile,
    }}>
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth must be used within AuthProvider')
  return ctx
}
