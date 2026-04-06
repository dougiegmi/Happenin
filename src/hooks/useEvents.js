import { useState, useEffect, useCallback, useRef } from 'react'
import { getEvents } from '../lib/supabase'
import { filterByDistance } from '../utils/haversine'
import { normalizeTicketmasterEvent, normalizeEventbriteEvent, deduplicateEvents } from '../utils/eventNormalizer'

const CACHE_TTL = 15 * 60 * 1000 // 15 minutes
const externalCache = { data: null, timestamp: 0, key: '' }

export function useEvents({ location, filters = {} }) {
  const [events, setEvents] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const debounceRef = useRef(null)

  const fetchEvents = useCallback(async () => {
    if (!location?.lat || !location?.lng) return
    setLoading(true)
    setError(null)

    try {
      // ── Internal events from Supabase ─────────────────────────────
      const internalEvents = await getEvents()

      // ── External events (Ticketmaster) ────────────────────────────
      let externalEvents = []
      const cacheKey = `${location.lat}-${location.lng}`
      const now = Date.now()
      const cacheValid = externalCache.key === cacheKey && (now - externalCache.timestamp) < CACHE_TTL

      if (cacheValid) {
        externalEvents = externalCache.data
      } else {
        externalEvents = await fetchExternalEvents(location.lat, location.lng, location.radiusMiles)
        externalCache.data = externalEvents
        externalCache.timestamp = now
        externalCache.key = cacheKey
      }

      // ── Merge and deduplicate ─────────────────────────────────────
      const allEvents = deduplicateEvents([...internalEvents, ...externalEvents])

      // ── Filter by distance ────────────────────────────────────────
      const nearby = filterByDistance(allEvents, location.lat, location.lng, location.radiusMiles)

      // ── Apply UI filters ──────────────────────────────────────────
      const filtered = applyFilters(nearby, filters)

      setEvents(filtered)
    } catch (err) {
      console.error('useEvents fetchEvents error:', err)
      setError('Failed to load events. Please try again.')
    } finally {
      setLoading(false)
    }
  }, [location?.lat, location?.lng, location?.radiusMiles, JSON.stringify(filters)])

  useEffect(() => {
    if (debounceRef.current) clearTimeout(debounceRef.current)
    debounceRef.current = setTimeout(fetchEvents, 150)
    return () => clearTimeout(debounceRef.current)
  }, [fetchEvents])

  return { events, loading, error, refetch: fetchEvents }
}

// ─── External event fetcher ────────────────────────────────────────

async function fetchExternalEvents(lat, lng, radiusMiles) {
  const events = []
  const tmKey = import.meta.env.VITE_TICKETMASTER_API_KEY

  if (tmKey) {
    try {
      const radius = Math.min(radiusMiles, 50)
      const url = `https://app.ticketmaster.com/discovery/v2/events.json?latlong=${lat},${lng}&radius=${radius}&unit=miles&apikey=${tmKey}&size=50&sort=date,asc&startDateTime=${new Date().toISOString()}`
      const res = await fetch(url)
      const data = await res.json()
      const tmEvents = data?._embedded?.events || []
      tmEvents.forEach(e => {
        const normalized = normalizeTicketmasterEvent(e)
        if (normalized) events.push(normalized)
      })
    } catch (err) {
      console.warn('Ticketmaster fetch failed:', err)
    }
  }

  return events
}

// ─── Filter logic ──────────────────────────────────────────────────

function applyFilters(events, filters) {
  let result = [...events]
  const now = new Date()

  // Date range filter
  if (filters.dateRange && filters.dateRange !== 'all') {
    const today = new Date(now)
    today.setHours(0, 0, 0, 0)

    const endOfToday = new Date(today)
    endOfToday.setHours(23, 59, 59, 999)

    let rangeStart = today
    let rangeEnd = null

    if (filters.dateRange === 'today') {
      rangeEnd = endOfToday
    } else if (filters.dateRange === 'week') {
      rangeEnd = new Date(today)
      rangeEnd.setDate(today.getDate() + 7)
    } else if (filters.dateRange === 'weekend') {
      const day = today.getDay()
      const daysUntilSat = day === 6 ? 0 : 6 - day
      rangeStart = new Date(today)
      rangeStart.setDate(today.getDate() + daysUntilSat)
      rangeEnd = new Date(rangeStart)
      rangeEnd.setDate(rangeStart.getDate() + 1)
      rangeEnd.setHours(23, 59, 59, 999)
    } else if (filters.dateRange === 'month') {
      rangeEnd = new Date(today.getFullYear(), today.getMonth() + 1, 0, 23, 59, 59)
    }

    result = result.filter(e => {
      const d = safeDate(e.start_date)
      if (!d) return false
      if (d < rangeStart) return false
      if (rangeEnd && d > rangeEnd) return false
      return true
    })
  }

  // Only upcoming events
  result = result.filter(e => {
    const d = safeDate(e.start_date)
    return d && d >= now
  })

  // Event type filter
  if (filters.types?.length) {
    result = result.filter(e => filters.types.includes(e.event_type))
  }

  // Free only
  if (filters.freeOnly) {
    result = result.filter(e => (e.price ?? 0) === 0)
  }

  // Max price
  if (filters.maxPrice != null && !filters.freeOnly) {
    result = result.filter(e => (e.price ?? 0) <= filters.maxPrice)
  }

  // Text search
  if (filters.search?.trim()) {
    const q = filters.search.toLowerCase().trim()
    result = result.filter(e =>
      e.title?.toLowerCase().includes(q) ||
      e.description?.toLowerCase().includes(q) ||
      e.location?.name?.toLowerCase().includes(q) ||
      e.tags?.some(t => t?.toLowerCase().includes(q))
    )
  }

  // Sort by date
  result.sort((a, b) => {
    const da = safeDate(a.start_date)
    const db = safeDate(b.start_date)
    if (!da) return 1
    if (!db) return -1
    return da - db
  })

  return result
}

export function safeDate(dateStr) {
  if (!dateStr) return null
  try {
    const d = new Date(dateStr)
    return isNaN(d.getTime()) ? null : d
  } catch {
    return null
  }
}
