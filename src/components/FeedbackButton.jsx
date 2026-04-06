import { useState } from 'react'
import { useLocation as useRouterLocation } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { submitFeedback } from '../lib/supabase'

export default function FeedbackButton() {
  const [open, setOpen] = useState(false)
  const [type, setType] = useState('general')
  const [message, setMessage] = useState('')
  const [submitted, setSubmitted] = useState(false)
  const [loading, setLoading] = useState(false)
  const { user } = useAuth()
  const routerLocation = useRouterLocation()

  async function handleSubmit(e) {
    e.preventDefault()
    if (!message.trim()) return
    setLoading(true)

    const payload = {
      user_email: user?.email || null,
      type,
      message: message.trim(),
      page: routerLocation.pathname,
      device: /Mobi|Android/i.test(navigator.userAgent) ? 'mobile' : 'desktop',
      status: 'new',
    }

    const ok = await submitFeedback(payload)
    setLoading(false)
    if (ok) {
      setSubmitted(true)
      setTimeout(() => {
        setOpen(false)
        setSubmitted(false)
        setMessage('')
        setType('general')
      }, 2000)
    }
  }

  return (
    <>
      {/* Floating button */}
      <button
        onClick={() => setOpen(true)}
        className="fixed bottom-20 right-4 z-40 w-12 h-12 rounded-full bg-accent text-black flex items-center justify-center shadow-lg shadow-accent/20 active:scale-90 transition-transform"
        title="Send feedback"
      >
        <svg width="18" height="18" fill="none" viewBox="0 0 24 24">
          <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" stroke="currentColor" strokeWidth="2" strokeLinejoin="round" fill="none"/>
        </svg>
      </button>

      {/* Modal */}
      {open && (
        <div className="fixed inset-0 z-50 flex items-end justify-center p-4" onClick={() => setOpen(false)}>
          <div className="absolute inset-0 bg-black/70 backdrop-blur-sm" />
          <div
            className="relative w-full max-w-lg bg-card border border-border rounded-2xl p-6 space-y-4 animate-fade-up"
            onClick={e => e.stopPropagation()}
          >
            <div className="flex items-center justify-between">
              <h3 className="font-display font-bold text-white text-lg">Send Feedback</h3>
              <button onClick={() => setOpen(false)} className="text-muted hover:text-white transition-colors">
                <svg width="20" height="20" fill="none" viewBox="0 0 24 24">
                  <path d="M18 6L6 18M6 6l12 12" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/>
                </svg>
              </button>
            </div>

            {submitted ? (
              <div className="text-center py-6">
                <div className="text-4xl mb-2">✓</div>
                <p className="font-display font-bold text-accent">Thanks for the feedback!</p>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-4">
                {/* Type selector */}
                <div className="flex gap-2">
                  {[
                    { value: 'bug', label: '🐛 Bug' },
                    { value: 'feature', label: '💡 Feature' },
                    { value: 'general', label: '💬 General' },
                  ].map(t => (
                    <button
                      key={t.value}
                      type="button"
                      onClick={() => setType(t.value)}
                      className={`flex-1 py-2 rounded-xl text-xs font-body font-medium transition-all ${
                        type === t.value ? 'bg-accent text-black' : 'border border-border text-muted'
                      }`}
                    >
                      {t.label}
                    </button>
                  ))}
                </div>

                <textarea
                  className="input resize-none h-28 text-sm"
                  placeholder="Tell us what's on your mind..."
                  value={message}
                  onChange={e => setMessage(e.target.value)}
                  required
                />

                <p className="text-xs text-muted font-body">
                  Auto-captured: page ({routerLocation.pathname}), device, timestamp
                  {user && `, email`}
                </p>

                <button
                  type="submit"
                  disabled={loading || !message.trim()}
                  className="btn-primary w-full"
                >
                  {loading ? 'Sending...' : 'Send Feedback'}
                </button>
              </form>
            )}
          </div>
        </div>
      )}
    </>
  )
}
