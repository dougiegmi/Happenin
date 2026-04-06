import { useState } from 'react'
import { useAuth } from '../context/AuthContext'
import AuthModal from './AuthModal'

export default function ProGate({ reason, onClose }) {
  const { user } = useAuth()
  const [showAuth, setShowAuth] = useState(false)

  if (!reason) return null

  const isLogin = reason === 'login'

  if (isLogin && !user) {
    return <AuthModal onClose={onClose} />
  }

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center p-4" onClick={onClose}>
      <div className="absolute inset-0 bg-black/70 backdrop-blur-sm" />
      <div
        className="relative w-full max-w-lg bg-card border border-border rounded-2xl p-6 animate-fade-up"
        onClick={e => e.stopPropagation()}
      >
        <div className="text-center space-y-4">
          <div className="w-16 h-16 rounded-full bg-accent/10 border border-accent/30 flex items-center justify-center mx-auto">
            <span className="text-2xl">⚡</span>
          </div>

          <div>
            <h3 className="font-display font-bold text-white text-xl mb-1">
              {reason === 'rsvp' ? "You've hit your RSVP limit" : "You've hit your favorites limit"}
            </h3>
            <p className="text-muted font-body text-sm">
              {reason === 'rsvp'
                ? 'Free accounts get 3 RSVPs per month. Go Pro for unlimited.'
                : 'Free accounts get 5 favorites per month. Go Pro for unlimited.'
              }
            </p>
          </div>

          <div className="bg-surface border border-border rounded-xl p-4 text-left space-y-2">
            <p className="font-display font-bold text-accent text-sm">Happenin' Pro — $4.99/month</p>
            {[
              'Unlimited RSVPs',
              'Unlimited favorites',
              'Early access to new events',
              'Pro badge on profile',
            ].map(item => (
              <div key={item} className="flex items-center gap-2 text-xs font-body text-white">
                <span className="text-accent">✓</span>
                {item}
              </div>
            ))}
          </div>

          <button
            onClick={() => window.location.href = '/profile?upgrade=true'}
            className="btn-primary w-full text-base"
          >
            Go Pro →
          </button>
          <button onClick={onClose} className="text-muted text-sm font-body hover:text-white transition-colors">
            Maybe later
          </button>
        </div>
      </div>
    </div>
  )
}
