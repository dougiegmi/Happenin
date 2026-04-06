import { useState } from 'react'
import { useAuth } from '../context/AuthContext'

export default function AuthModal({ onClose, message }) {
  const { sendMagicLink } = useAuth()
  const [email, setEmail] = useState('')
  const [sent, setSent] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)

  async function handleSubmit(e) {
    e.preventDefault()
    if (!email.trim()) return
    setLoading(true)
    setError(null)
    const { error: err } = await sendMagicLink(email.trim())
    setLoading(false)
    if (err) {
      setError(err.message || 'Failed to send link. Try again.')
    } else {
      setSent(true)
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center p-4" onClick={onClose}>
      <div className="absolute inset-0 bg-black/70 backdrop-blur-sm" />
      <div
        className="relative w-full max-w-lg bg-card border border-border rounded-2xl p-6 animate-fade-up"
        onClick={e => e.stopPropagation()}
      >
        {sent ? (
          <div className="text-center space-y-4 py-4">
            <div className="text-5xl">📬</div>
            <h3 className="font-display font-bold text-white text-xl">Check your inbox</h3>
            <p className="text-muted font-body text-sm">
              We sent a magic link to <span className="text-white">{email}</span>. Click it to sign in — no password needed.
            </p>
            <button onClick={onClose} className="btn-ghost w-full">Close</button>
          </div>
        ) : (
          <div className="space-y-5">
            <div>
              <h3 className="font-display font-bold text-white text-xl mb-1">Sign in to Happenin'</h3>
              <p className="text-muted font-body text-sm">
                {message || 'RSVP and save events. No password, ever.'}
              </p>
            </div>

            <form onSubmit={handleSubmit} className="space-y-3">
              <input
                type="email"
                className="input"
                placeholder="your@email.com"
                value={email}
                onChange={e => setEmail(e.target.value)}
                required
                autoFocus
              />
              {error && <p className="text-xs text-red-400 font-body">{error}</p>}
              <button
                type="submit"
                disabled={loading}
                className="btn-primary w-full"
              >
                {loading ? 'Sending...' : 'Send Magic Link ✨'}
              </button>
            </form>

            <button onClick={onClose} className="text-muted text-sm font-body hover:text-white transition-colors block w-full text-center">
              Browse without signing in
            </button>
          </div>
        )}
      </div>
    </div>
  )
}
