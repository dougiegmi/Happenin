import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { format } from 'date-fns'
import { safeDate } from '../hooks/useEvents'
import { useAuth } from '../context/AuthContext'
import { upsertRSVP, toggleFavorite } from '../lib/supabase'

const TYPE_COLORS = {
  music: '#FF6B6B',
  sports: '#4ECDC4',
  networking: '#45B7D1',
  nightlife: '#A855F7',
  arts: '#F59E0B',
  outdoor: '#10B981',
  food_drink: '#F97316',
  tech: '#3B82F6',
  wellness: '#EC4899',
  comedy: '#FBBF24',
}

const TYPE_LABELS = {
  music: '🎵 Music',
  sports: '⚽ Sports',
  networking: '🤝 Networking',
  nightlife: '🌙 Nightlife',
  arts: '🎨 Arts',
  outdoor: '🌿 Outdoor',
  food_drink: '🍺 Food & Drink',
  tech: '💻 Tech',
  wellness: '🧘 Wellness',
  comedy: '😂 Comedy',
}

export default function EventCard({ event, rsvpStatus, isFavorited, onRSVPChange, onFavoriteChange, onProGate }) {
  const navigate = useNavigate()
  const { user, canRSVP, canFavorite } = useAuth()
  const [localRsvp, setLocalRsvp] = useState(rsvpStatus || null)
  const [localFav, setLocalFav] = useState(isFavorited || false)
  const [rsvpLoading, setRsvpLoading] = useState(false)
  const [favLoading, setFavLoading] = useState(false)

  if (!event) return null

  const startDate = safeDate(event.start_date)
  const color = TYPE_COLORS[event.event_type] || '#666'
  const label = TYPE_LABELS[event.event_type] || event.event_type
  const isFree = (event.price ?? 0) === 0
  const hasExistingRsvp = localRsvp && localRsvp !== 'cancelled'

  async function handleRSVP(status) {
    if (!user) { onProGate?.('login'); return }

    // Always allow deselecting an existing RSVP
    const isDeselecting = localRsvp === status || status === null
    if (!isDeselecting && !hasExistingRsvp && !canRSVP) {
      onProGate?.('rsvp'); return
    }

    setRsvpLoading(true)
    const newStatus = isDeselecting ? null : status
    setLocalRsvp(newStatus)
    await upsertRSVP(user.email, event.id, newStatus)
    onRSVPChange?.(event.id, newStatus)
    setRsvpLoading(false)
  }

  async function handleFavorite(e) {
    e.stopPropagation()
    if (!user) { onProGate?.('login'); return }

    // Always allow unfavoriting
    if (!localFav && !canFavorite) {
      onProGate?.('favorite'); return
    }

    setFavLoading(true)
    setLocalFav(prev => !prev)
    await toggleFavorite(user.email, event.id, localFav)
    onFavoriteChange?.(event.id, !localFav)
    setFavLoading(false)
  }

  return (
    <div
      className="card mb-3 cursor-pointer active:scale-[0.98] transition-transform duration-150"
      style={{ animationDelay: '0ms' }}
      onClick={() => navigate(`/event/${event.id}`)}
    >
      {/* Image */}
      <div className="relative h-44 bg-card overflow-hidden">
        {event.image_url ? (
          <img
            src={event.image_url}
            alt={event.title}
            className="w-full h-full object-cover"
            loading="lazy"
            onError={(e) => { e.target.style.display = 'none' }}
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center" style={{ background: `${color}22` }}>
            <span className="text-4xl">{label.split(' ')[0]}</span>
          </div>
        )}

        {/* Gradient overlay */}
        <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent" />

        {/* Type badge */}
        <div className="absolute top-3 left-3">
          <span
            className="text-xs font-body font-semibold px-2.5 py-1 rounded-full"
            style={{ background: `${color}33`, color, border: `1px solid ${color}55` }}
          >
            {label}
          </span>
        </div>

        {/* Favorite button */}
        <button
          className="absolute top-3 right-3 w-8 h-8 rounded-full bg-black/50 backdrop-blur-sm flex items-center justify-center transition-transform active:scale-90"
          onClick={handleFavorite}
          disabled={favLoading}
        >
          <svg width="16" height="16" viewBox="0 0 24 24" fill={localFav ? '#E8FF47' : 'none'}>
            <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z" stroke={localFav ? '#E8FF47' : '#fff'} strokeWidth="1.8" />
          </svg>
        </button>

        {/* Price badge */}
        <div className="absolute bottom-3 right-3">
          <span className={`text-xs font-display font-bold px-2.5 py-1 rounded-full ${isFree ? 'bg-accent text-black' : 'bg-black/60 text-white border border-white/20'}`}>
            {isFree ? 'FREE' : `$${event.price}`}
          </span>
        </div>
      </div>

      {/* Content */}
      <div className="p-4">
        <h3 className="font-display font-bold text-white text-base leading-tight mb-1 line-clamp-2">
          {event.title}
        </h3>

        <div className="flex items-center gap-1.5 text-muted text-xs font-body mb-3">
          <svg width="12" height="12" fill="none" viewBox="0 0 24 24">
            <path d="M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7z" stroke="currentColor" strokeWidth="2" />
            <circle cx="12" cy="9" r="2.5" stroke="currentColor" strokeWidth="2" />
          </svg>
          <span className="truncate">{event.location?.name || 'Location TBD'}</span>
          {startDate && (
            <>
              <span>·</span>
              <span className="shrink-0">{format(startDate, 'MMM d, h:mm a')}</span>
            </>
          )}
        </div>

        {/* RSVP buttons */}
        <div
          className="flex gap-2"
          onClick={(e) => e.stopPropagation()}
        >
          <button
            onClick={() => handleRSVP('going')}
            disabled={rsvpLoading}
            className={`flex-1 py-2 rounded-xl text-xs font-display font-bold transition-all duration-200 active:scale-95 ${
              localRsvp === 'going'
                ? 'bg-accent text-black'
                : 'border border-border text-muted hover:border-accent hover:text-accent'
            }`}
          >
            {localRsvp === 'going' ? '✓ Going' : 'Going'}
          </button>
          <button
            onClick={() => handleRSVP('interested')}
            disabled={rsvpLoading}
            className={`flex-1 py-2 rounded-xl text-xs font-display font-bold transition-all duration-200 active:scale-95 ${
              localRsvp === 'interested'
                ? 'bg-white/10 text-white border border-white/20'
                : 'border border-border text-muted hover:border-white/30 hover:text-white'
            }`}
          >
            {localRsvp === 'interested' ? '★ Interested' : 'Interested'}
          </button>
        </div>
      </div>
    </div>
  )
}
