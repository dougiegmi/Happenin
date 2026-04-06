import { useState, useEffect } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { format } from 'date-fns'
import { safeDate } from '../hooks/useEvents'
import { useAuth } from '../context/AuthContext'
import { getEvents, upsertRSVP, toggleFavorite } from '../lib/supabase'
import ProGate from '../components/ProGate'

const TYPE_LABELS = {
  music: '🎵 Music', sports: '⚽ Sports', networking: '🤝 Networking',
  nightlife: '🌙 Nightlife', arts: '🎨 Arts', outdoor: '🌿 Outdoor',
  food_drink: '🍺 Food & Drink', tech: '💻 Tech', wellness: '🧘 Wellness', comedy: '😂 Comedy',
}

export default function EventDetail() {
  const { id } = useParams()
  const navigate = useNavigate()
  const { user, canRSVP, canFavorite } = useAuth()
  const [event, setEvent] = useState(null)
  const [loading, setLoading] = useState(true)
  const [rsvp, setRsvp] = useState(null)
  const [favorited, setFavorited] = useState(false)
  const [proGateReason, setProGateReason] = useState(null)

  useEffect(() => {
    async function load() {
      const all = await getEvents()
      const found = all.find(e => e.id === id)
      setEvent(found || null)
      setLoading(false)
    }
    load()
  }, [id])

  async function handleRSVP(status) {
    if (!user) { setProGateReason('login'); return }
    const isDeselecting = rsvp === status
    if (!isDeselecting && !rsvp && !canRSVP) { setProGateReason('rsvp'); return }
    const newStatus = isDeselecting ? null : status
    setRsvp(newStatus)
    await upsertRSVP(user.email, id, newStatus)
  }

  async function handleFavorite() {
    if (!user) { setProGateReason('login'); return }
    if (!favorited && !canFavorite) { setProGateReason('favorite'); return }
    setFavorited(prev => !prev)
    await toggleFavorite(user.email, id, favorited)
  }

  if (loading) {
    return (
      <div className="page-container pt-6">
        <div className="h-64 bg-card rounded-2xl animate-pulse mb-4"/>
        <div className="h-6 bg-card rounded-xl animate-pulse mb-2 w-3/4"/>
        <div className="h-4 bg-card rounded-xl animate-pulse w-1/2"/>
      </div>
    )
  }

  if (!event) {
    return (
      <div className="page-container pt-6 text-center">
        <div className="text-4xl mb-3">🤷</div>
        <h2 className="font-display font-bold text-white text-xl mb-2">Event not found</h2>
        <button onClick={() => navigate('/')} className="btn-ghost">Back to Discover</button>
      </div>
    )
  }

  const startDate = safeDate(event.start_date)
  const endDate = safeDate(event.end_date)
  const isFree = (event.price ?? 0) === 0

  return (
    <div className="max-w-lg mx-auto w-full pb-24">
      {/* Hero image */}
      <div className="relative h-64 bg-card overflow-hidden">
        {event.image_url && (
          <img src={event.image_url} alt={event.title} className="w-full h-full object-cover"/>
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-black via-black/20 to-transparent"/>

        {/* Back button */}
        <button
          onClick={() => navigate(-1)}
          className="absolute top-4 left-4 w-9 h-9 rounded-full bg-black/60 backdrop-blur-sm flex items-center justify-center text-white"
        >
          <svg width="18" height="18" fill="none" viewBox="0 0 24 24">
            <path d="M19 12H5M12 5l-7 7 7 7" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/>
          </svg>
        </button>

        {/* Favorite */}
        <button
          onClick={handleFavorite}
          className="absolute top-4 right-4 w-9 h-9 rounded-full bg-black/60 backdrop-blur-sm flex items-center justify-center"
        >
          <svg width="18" height="18" viewBox="0 0 24 24" fill={favorited ? '#E8FF47' : 'none'}>
            <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z" stroke={favorited ? '#E8FF47' : '#fff'} strokeWidth="1.8"/>
          </svg>
        </button>
      </div>

      <div className="px-4 pt-5 space-y-5">
        {/* Title + type */}
        <div>
          {event.event_type && (
            <span className="tag mb-2 inline-block">{TYPE_LABELS[event.event_type] || event.event_type}</span>
          )}
          <h1 className="font-display font-extrabold text-white text-2xl leading-tight">{event.title}</h1>
          {event.host_name && <p className="text-muted text-sm font-body mt-1">by {event.host_name}</p>}
        </div>

        {/* Key details */}
        <div className="bg-card border border-border rounded-2xl p-4 space-y-3">
          {startDate && (
            <div className="flex items-start gap-3">
              <div className="w-9 h-9 rounded-xl bg-accent/10 flex items-center justify-center shrink-0">
                <svg width="16" height="16" fill="none" viewBox="0 0 24 24"><rect x="3" y="4" width="18" height="18" rx="3" stroke="#E8FF47" strokeWidth="2"/><path d="M3 9h18M8 2v4M16 2v4" stroke="#E8FF47" strokeWidth="2" strokeLinecap="round"/></svg>
              </div>
              <div>
                <p className="text-white text-sm font-body font-medium">{format(startDate, 'EEEE, MMMM d, yyyy')}</p>
                <p className="text-muted text-xs font-body">
                  {format(startDate, 'h:mm a')}
                  {endDate && ` — ${format(endDate, 'h:mm a')}`}
                </p>
              </div>
            </div>
          )}

          {event.location?.name && (
            <div className="flex items-start gap-3">
              <div className="w-9 h-9 rounded-xl bg-accent/10 flex items-center justify-center shrink-0">
                <svg width="16" height="16" fill="none" viewBox="0 0 24 24"><path d="M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7z" stroke="#E8FF47" strokeWidth="2"/><circle cx="12" cy="9" r="2.5" stroke="#E8FF47" strokeWidth="2"/></svg>
              </div>
              <div>
                <p className="text-white text-sm font-body font-medium">{event.location.name}</p>
                {event.location.address && <p className="text-muted text-xs font-body">{event.location.address}</p>}
              </div>
            </div>
          )}

          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-accent/10 flex items-center justify-center shrink-0">
              <svg width="16" height="16" fill="none" viewBox="0 0 24 24"><circle cx="12" cy="12" r="10" stroke="#E8FF47" strokeWidth="2"/><path d="M12 6v6l4 2" stroke="#E8FF47" strokeWidth="2" strokeLinecap="round"/></svg>
            </div>
            <p className={`text-sm font-display font-bold ${isFree ? 'text-accent' : 'text-white'}`}>
              {isFree ? 'Free admission' : `$${event.price} per person`}
            </p>
          </div>
        </div>

        {/* Description */}
        {event.description && (
          <div>
            <h3 className="font-display font-bold text-white text-sm mb-2">About this event</h3>
            <p className="text-muted text-sm font-body leading-relaxed">{event.description}</p>
          </div>
        )}

        {/* Tags */}
        {event.tags?.length > 0 && (
          <div className="flex flex-wrap gap-2">
            {event.tags.map((tag, i) => tag && <span key={i} className="tag">#{tag}</span>)}
          </div>
        )}

        {/* RSVP */}
        <div className="space-y-2">
          <h3 className="font-display font-bold text-white text-sm">Are you going?</h3>
          <div className="flex gap-3">
            <button
              onClick={() => handleRSVP('going')}
              className={`flex-1 py-3 rounded-xl font-display font-bold text-sm transition-all active:scale-95 ${rsvp === 'going' ? 'bg-accent text-black' : 'border border-border text-muted hover:border-accent hover:text-accent'}`}
            >
              {rsvp === 'going' ? '✓ Going!' : "I'm Going"}
            </button>
            <button
              onClick={() => handleRSVP('interested')}
              className={`flex-1 py-3 rounded-xl font-display font-bold text-sm transition-all active:scale-95 ${rsvp === 'interested' ? 'bg-white/10 text-white border border-white/20' : 'border border-border text-muted hover:border-white/30 hover:text-white'}`}
            >
              {rsvp === 'interested' ? '★ Interested' : 'Interested'}
            </button>
          </div>
          {event.rsvp_count > 0 && (
            <p className="text-xs text-muted font-body">{event.rsvp_count} people interested</p>
          )}
        </div>

        {/* Ticket link */}
        {event.ticket_url && (
          <a
            href={event.ticket_url}
            target="_blank"
            rel="noopener noreferrer"
            className="btn-ghost w-full flex items-center justify-center gap-2"
          >
            Get Tickets
            <svg width="14" height="14" fill="none" viewBox="0 0 24 24"><path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6M15 3h6v6M10 14L21 3" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/></svg>
          </a>
        )}
      </div>

      {proGateReason && <ProGate reason={proGateReason} onClose={() => setProGateReason(null)} />}
    </div>
  )
}
