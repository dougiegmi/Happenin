import { useState, useCallback } from 'react'
import { useLocation } from '../context/LocationContext'
import { useEvents } from '../hooks/useEvents'
import EventCard from '../components/EventCard'
import ProGate from '../components/ProGate'

export default function Search() {
  const { location } = useLocation()
  const [query, setQuery] = useState('')
  const [proGateReason, setProGateReason] = useState(null)
  const [rsvpMap, setRsvpMap] = useState({})
  const [favMap, setFavMap] = useState({})

  const filters = { search: query, dateRange: 'all', types: [], freeOnly: false }
  const { events, loading } = useEvents({ location, filters })

  return (
    <div className="page-container">
      <div className="pt-2 mb-4">
        <h2 className="font-display font-extrabold text-white text-2xl mb-1">Search</h2>
        <p className="text-muted text-xs font-body">Find events by name, vibe, or location</p>
      </div>

      {/* Search input */}
      <div className="relative mb-4">
        <svg className="absolute left-3 top-1/2 -translate-y-1/2 text-muted" width="16" height="16" fill="none" viewBox="0 0 24 24">
          <circle cx="11" cy="11" r="7" stroke="currentColor" strokeWidth="2"/>
          <path d="M20 20l-3-3" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/>
        </svg>
        <input
          className="input pl-10"
          placeholder="Karaoke, hiking, happy hour..."
          value={query}
          onChange={e => setQuery(e.target.value)}
          autoFocus
        />
        {query && (
          <button
            onClick={() => setQuery('')}
            className="absolute right-3 top-1/2 -translate-y-1/2 text-muted hover:text-white transition-colors"
          >
            <svg width="16" height="16" fill="none" viewBox="0 0 24 24">
              <path d="M18 6L6 18M6 6l12 12" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/>
            </svg>
          </button>
        )}
      </div>

      {/* Results */}
      {!query && (
        <div className="text-center py-16 space-y-2">
          <div className="text-5xl">🎯</div>
          <p className="font-display font-bold text-white">What are you looking for?</p>
          <p className="text-muted text-sm font-body">Search events near {location.label}</p>
          <div className="flex flex-wrap gap-2 justify-center pt-3">
            {['Free events', 'Live music', 'Networking', 'Sports', 'Food'].map(s => (
              <button
                key={s}
                onClick={() => setQuery(s)}
                className="tag hover:border-accent/50 hover:text-white transition-colors"
              >
                {s}
              </button>
            ))}
          </div>
        </div>
      )}

      {query && loading && (
        <div className="space-y-3">
          {[1, 2].map(i => <div key={i} className="card h-64 animate-pulse" />)}
        </div>
      )}

      {query && !loading && events.length === 0 && (
        <div className="text-center py-12 space-y-2">
          <div className="text-4xl">😶</div>
          <p className="font-display font-bold text-white">No results for "{query}"</p>
          <p className="text-muted text-sm font-body">Try different keywords or expand your radius</p>
        </div>
      )}

      {query && !loading && events.map((event, i) => (
        <div key={event.id} style={{ animationDelay: `${i * 40}ms` }} className="animate-fade-up">
          <EventCard
            event={event}
            rsvpStatus={rsvpMap[event.id] || null}
            isFavorited={favMap[event.id] || false}
            onRSVPChange={(id, status) => setRsvpMap(prev => ({ ...prev, [id]: status }))}
            onFavoriteChange={(id, val) => setFavMap(prev => ({ ...prev, [id]: val }))}
            onProGate={setProGateReason}
          />
        </div>
      ))}

      {proGateReason && <ProGate reason={proGateReason} onClose={() => setProGateReason(null)} />}
    </div>
  )
}
