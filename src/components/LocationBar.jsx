import { useState } from 'react'
import { useLocation } from '../context/LocationContext'

export default function LocationBar() {
  const { location, geocodeLocation, detectLocation, setRadius, isLocating, locationError } = useLocation()
  const [input, setInput] = useState('')
  const [showRadius, setShowRadius] = useState(false)

  async function handleSubmit(e) {
    e.preventDefault()
    if (!input.trim()) return
    const ok = await geocodeLocation(input.trim())
    if (ok) setInput('')
  }

  return (
    <div className="mb-4 space-y-2">
      {/* Location input */}
      <form onSubmit={handleSubmit} className="flex gap-2">
        <div className="flex-1 relative">
          <svg className="absolute left-3 top-1/2 -translate-y-1/2 text-muted" width="14" height="14" fill="none" viewBox="0 0 24 24">
            <path d="M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7z" stroke="currentColor" strokeWidth="2"/>
            <circle cx="12" cy="9" r="2.5" stroke="currentColor" strokeWidth="2"/>
          </svg>
          <input
            className="input pl-8 pr-3 text-sm"
            placeholder={location.label || 'City or ZIP code'}
            value={input}
            onChange={e => setInput(e.target.value)}
          />
        </div>
        <button
          type="submit"
          disabled={isLocating}
          className="btn-primary px-4 py-2 text-xs shrink-0"
        >
          {isLocating ? '...' : 'Go'}
        </button>
        <button
          type="button"
          onClick={detectLocation}
          disabled={isLocating}
          className="w-10 h-10 rounded-xl border border-border flex items-center justify-center text-muted hover:border-accent hover:text-accent transition-colors shrink-0"
          title="Detect my location"
        >
          <svg width="16" height="16" fill="none" viewBox="0 0 24 24">
            <circle cx="12" cy="12" r="3" stroke="currentColor" strokeWidth="2"/>
            <path d="M12 2v3M12 19v3M2 12h3M19 12h3" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/>
          </svg>
        </button>
      </form>

      {/* Current location + radius */}
      <div className="flex items-center justify-between">
        <button
          onClick={() => setShowRadius(prev => !prev)}
          className="flex items-center gap-1.5 text-xs text-muted hover:text-white transition-colors"
        >
          <span className="text-accent font-medium">{location.label}</span>
          <span>·</span>
          <span>{location.radiusMiles} mi radius</span>
          <svg width="12" height="12" fill="none" viewBox="0 0 24 24" className={`transition-transform ${showRadius ? 'rotate-180' : ''}`}>
            <path d="M6 9l6 6 6-6" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/>
          </svg>
        </button>
      </div>

      {/* Radius slider - inline, no re-submit needed */}
      {showRadius && (
        <div className="flex items-center gap-3 py-2 px-3 bg-surface rounded-xl border border-border">
          <span className="text-xs text-muted shrink-0">Radius</span>
          <input
            type="range"
            min="1"
            max="50"
            step="1"
            value={location.radiusMiles}
            onChange={e => setRadius(parseInt(e.target.value))}
            className="flex-1 accent-[#E8FF47]"
          />
          <span className="text-xs font-body font-semibold text-white w-12 text-right shrink-0">
            {location.radiusMiles} mi
          </span>
        </div>
      )}

      {locationError && (
        <p className="text-xs text-red-400 font-body">{locationError}</p>
      )}
    </div>
  )
}
