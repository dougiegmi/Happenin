import { useState, useEffect } from 'react'
import { useAuth } from '../context/AuthContext'
import { loadStripe } from '@stripe/stripe-js'
import AuthModal from '../components/AuthModal'

const stripePromise = loadStripe(import.meta.env.VITE_STRIPE_PUBLISHABLE_KEY || '')

export default function Profile() {
  const { user, profile, isProUser, signOut, loading } = useAuth()
  const [showAuth, setShowAuth] = useState(false)
  const [upgrading, setUpgrading] = useState(false)
  const [upgradeError, setUpgradeError] = useState(null)

  // Auto-open upgrade if redirected from pro gate
  useEffect(() => {
    const params = new URLSearchParams(window.location.search)
    if (params.get('upgrade') === 'true' && user) {
      handleUpgrade()
    }
  }, [user])

  async function handleUpgrade() {
    if (!user?.email) { setShowAuth(true); return }
    setUpgrading(true)
    setUpgradeError(null)

    try {
      // Call your Supabase edge function or API route to create Stripe checkout
      const res = await fetch('/api/create-checkout', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: user.email, priceId: import.meta.env.VITE_STRIPE_PRICE_ID })
      })

      if (!res.ok) throw new Error('Failed to start checkout')
      const { sessionId, url } = await res.json()

      if (url) {
        window.location.href = url
      } else if (sessionId) {
        const stripe = await stripePromise
        await stripe.redirectToCheckout({ sessionId })
      }
    } catch (err) {
      console.error('Upgrade error:', err)
      setUpgradeError('Could not start checkout. Please try again.')
    } finally {
      setUpgrading(false)
    }
  }

  if (loading) {
    return (
      <div className="page-container pt-6">
        <div className="h-24 bg-card rounded-2xl animate-pulse mb-4"/>
      </div>
    )
  }

  if (!user) {
    return (
      <div className="page-container pt-6">
        <div className="pt-2 mb-6">
          <h2 className="font-display font-extrabold text-white text-2xl mb-1">Profile</h2>
        </div>

        <div className="text-center py-12 space-y-4">
          <div className="w-20 h-20 rounded-full bg-card border border-border flex items-center justify-center mx-auto">
            <svg width="32" height="32" fill="none" viewBox="0 0 24 24">
              <circle cx="12" cy="8" r="4" stroke="#666" strokeWidth="1.8"/>
              <path d="M4 20c0-4 3.58-7 8-7s8 3 8 7" stroke="#666" strokeWidth="1.8" strokeLinecap="round"/>
            </svg>
          </div>
          <div>
            <h3 className="font-display font-bold text-white text-lg">Sign in to Happenin'</h3>
            <p className="text-muted text-sm font-body mt-1">Save events, RSVP, and track what's happening near you.</p>
          </div>
          <button onClick={() => setShowAuth(true)} className="btn-primary w-full max-w-xs">
            Sign In with Magic Link ✨
          </button>
        </div>

        {showAuth && <AuthModal onClose={() => setShowAuth(false)} />}
      </div>
    )
  }

  const rsvpUsed = profile?.rsvp_count_this_month ?? 0
  const favUsed = profile?.favorite_count_this_month ?? 0
  const rsvpLimit = isProUser ? '∞' : '3'
  const favLimit = isProUser ? '∞' : '5'

  return (
    <div className="page-container">
      <div className="pt-2 mb-6">
        <h2 className="font-display font-extrabold text-white text-2xl mb-1">Profile</h2>
      </div>

      {/* User card */}
      <div className="bg-card border border-border rounded-2xl p-5 mb-4">
        <div className="flex items-center gap-4">
          <div className="w-14 h-14 rounded-full bg-accent/20 border border-accent/30 flex items-center justify-center">
            <span className="font-display font-extrabold text-accent text-xl">
              {(profile?.name || user.email)?.[0]?.toUpperCase()}
            </span>
          </div>
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2">
              <p className="font-display font-bold text-white text-base truncate">
                {profile?.name || user.email?.split('@')[0]}
              </p>
              {isProUser && (
                <span className="bg-accent text-black text-[10px] font-display font-bold px-2 py-0.5 rounded-full shrink-0">PRO</span>
              )}
            </div>
            <p className="text-muted text-xs font-body truncate">{user.email}</p>
          </div>
        </div>
      </div>

      {/* Usage */}
      {!isProUser && (
        <div className="bg-card border border-border rounded-2xl p-4 mb-4 space-y-3">
          <h4 className="font-display font-bold text-white text-sm">This Month</h4>
          <div className="space-y-2">
            <div>
              <div className="flex justify-between text-xs font-body mb-1">
                <span className="text-muted">RSVPs</span>
                <span className="text-white">{rsvpUsed} / 3</span>
              </div>
              <div className="h-1.5 bg-border rounded-full overflow-hidden">
                <div className="h-full bg-accent rounded-full transition-all" style={{ width: `${Math.min((rsvpUsed / 3) * 100, 100)}%` }}/>
              </div>
            </div>
            <div>
              <div className="flex justify-between text-xs font-body mb-1">
                <span className="text-muted">Favorites</span>
                <span className="text-white">{favUsed} / 5</span>
              </div>
              <div className="h-1.5 bg-border rounded-full overflow-hidden">
                <div className="h-full bg-accent rounded-full transition-all" style={{ width: `${Math.min((favUsed / 5) * 100, 100)}%` }}/>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Pro upgrade */}
      {!isProUser && (
        <div className="bg-card border border-accent/30 rounded-2xl p-5 mb-4 space-y-4">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <span className="text-lg">⚡</span>
              <h4 className="font-display font-bold text-accent text-base">Happenin' Pro</h4>
            </div>
            <p className="text-muted text-xs font-body">Unlimited RSVPs, favorites, and early access to events.</p>
          </div>

          <div className="space-y-1.5">
            {['Unlimited RSVPs', 'Unlimited favorites', 'Early access badge', 'Pro profile badge'].map(f => (
              <div key={f} className="flex items-center gap-2 text-xs font-body text-white">
                <span className="text-accent font-bold">✓</span>
                {f}
              </div>
            ))}
          </div>

          {upgradeError && <p className="text-xs text-red-400 font-body">{upgradeError}</p>}

          <button
            onClick={handleUpgrade}
            disabled={upgrading}
            className="btn-primary w-full"
          >
            {upgrading ? 'Loading...' : 'Go Pro — $4.99/month'}
          </button>
        </div>
      )}

      {isProUser && (
        <div className="bg-accent/10 border border-accent/30 rounded-2xl p-4 mb-4 flex items-center gap-3">
          <span className="text-2xl">⚡</span>
          <div>
            <p className="font-display font-bold text-accent text-sm">You're on Pro</p>
            <p className="text-muted text-xs font-body">Unlimited everything. Thanks for supporting Happenin'!</p>
          </div>
        </div>
      )}

      {/* Sign out */}
      <button
        onClick={signOut}
        className="btn-ghost w-full text-sm"
      >
        Sign Out
      </button>
    </div>
  )
}
