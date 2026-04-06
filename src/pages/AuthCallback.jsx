import { useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { supabase } from '../lib/supabase'

export default function AuthCallback() {
  const navigate = useNavigate()

  useEffect(() => {
    // Supabase handles the session from the URL hash automatically
    // Just wait for the auth state to settle then redirect
    const { data: { subscription } } = supabase.auth.onAuthStateChange((event, session) => {
      if (event === 'SIGNED_IN' || session) {
        navigate('/', { replace: true })
      }
    })

    // Also check immediately in case session is already set
    supabase.auth.getSession().then(({ data: { session } }) => {
      if (session) navigate('/', { replace: true })
    })

    return () => subscription.unsubscribe()
  }, [navigate])

  return (
    <div className="min-h-dvh flex flex-col items-center justify-center bg-black gap-4 p-6">
      <div className="w-16 h-16 rounded-full border-2 border-accent border-t-transparent animate-spin"/>
      <div className="text-center">
        <h2 className="font-display font-bold text-white text-xl mb-1">Signing you in...</h2>
        <p className="text-muted text-sm font-body">Just a moment</p>
      </div>
    </div>
  )
}
