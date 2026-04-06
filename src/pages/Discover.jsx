import { useState, useMemo } from 'react'
import { useLocation } from '../context/LocationContext'
import { useAuth } from '../context/AuthContext'
import { useEvents } from '../hooks/useEvents'
import EventCard from '../components/EventCard'
import EventFilters from '../components/EventFilters'
import LocationBar from '../components/LocationBar'
import ProGate from '../components/ProGate'

export default function Discover() {
  const { location } = useLocation()
  const { user } = useAuth()
  const [filters, setFilters] = useState({ dateRange: 'all', types: [], freeOnly: false, maxPrice: null })
  const [showFilters, setShowFilters] = useState(false)
  const [proGateReason, setProGateReason] = useState(null)
  const [rsvpMap, setRsvpMap] = useState({})
  const [favMap, setFavMap] = useState({})

  const { events, loading, error } = useEvents({ location, filters })

  const activeFilterCount = useMemo(() => {
    let count = 0
    if (filters.dateRange && filters.dateRange !== 'all') count++
    if (filters.types?.length) count++
    if (filters.freeOnly) count++
    if (filters.maxPrice != null && filters.maxPrice < 200) count++
    return count
  }, [filters])

  return (
    <div className="page-container">
      {/* Header */}
      <div className="flex items-center justify-between mb-4 pt-2">
        <div>
          <h1 className="font-display font-extrabold text-white text-2xl leading-none">Happenin'</h1>
          <p className="text-muted text-xs font-body mt-0.5">Your local social radar</p>
        </div>
        <button
          onClick={() => setShowFilters(prev => !prev)}
          className={`relative flex items-center gap-2 px-3 py-2 rounded-xl border transition-all text-xs font-body font-medium ${
            showFilters || activeFilterCount > 0
              ? 'border-accent text-accent bg-accent/10'
              : 'border-border text-muted hover:border-accent/50'
          }`}
        >
          <svg width="14" height="14" fill="none" viewBox="0 0 24 24">
            <path d="M4 6h16M7 12h10M10 18h4" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/>
          </svg>
          Filters
          {activeFilterCount > 0 && (
            <span className="w-4 h-4 rounded-full bg-accent text-black text-[10px] font-bold flex items-center justify-center">
              {activeFilterCount}
            </span>
          )}
        </button>
      </div>

      {/* Location */}
      <LocationBar />

      {/* Filters panel */}
      {showFilters && (
        <div className="bg-card border border-border rounded-2xl p-4 mb-4 animate-fade-up">
          <EventFilters filters={filters} onChange={setFilters} />
          {activeFilterCount > 0 && (
            <button
              onClick={() => setFilters({ dateRange: 'all', types: [], freeOnly: false, maxPrice: null })}
              className="mt-3 text-xs text-muted hover:text-accent transition-colors font-body"
            >
              Clear all filters
            </button>
          )}
        </div>
      )}

      {/* Results summary */}
      {!loading && (
        <p className="text-xs text-muted font-body mb-3">
          {events.length === 0
            ? 'No events found'
            : `${events.length} event${events.length === 1 ? '' : 's'} near ${location.label}`
          }
        </p>
      )}

      {/* Loading */}
      {loading && (
        <div className="space-y-3">
          {[1, 2, 3].map(i => (
            <div key={i} className="card h-64 animate-pulse bg-card" />
          ))}
        </div>
      )}

      {/* Error */}
      {error && (
        <div className="bg-red-500/10 border border-red-500/20 rounded-xl p-4 text-red-400 text-sm font-body">
          {error}
        </div>
      )}

      {/* Empty state */}
      {!loading && !error && events.length === 0 && (
        <div className="text-center py-16 space-y-3">
          <div className="text-5xl">🔍</div>
          <h3 className="font-display font-bold text-white text-lg">Nothing nearby</h3>
          <p className="text-muted text-sm font-body">Try expanding your radius or changing your location.</p>
          <button
            onClick={() => setFilters({ dateRange: 'all', types: [], freeOnly: false, maxPrice: null })}
            className="btn-ghost text-sm"
          >
            Clear filters
          </button>
        </div>
      )}

      {/* Event cards */}
      {!loading && events.map((event, i) => (
        <div key={event.id} style={{ animationDelay: `${i * 50}ms` }} className="animate-fade-up">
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

      {proGateReason && (
        <ProGate reason={proGateReason} onClose={() => setProGateReason(null)} />
      )}
    </div>
  )
}
