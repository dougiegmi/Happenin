import { createContext, useContext, useState, useCallback } from 'react'

const LocationContext = createContext(null)

const DEFAULT_LOCATION = {
  lat: 41.7959,
  lng: -88.0923,
  label: 'Lisle, IL',
  zip: '60532',
  radiusMiles: 10,
}

export function LocationProvider({ children }) {
  const [location, setLocationState] = useState(() => {
    try {
      const saved = localStorage.getItem('happenin-location')
      return saved ? JSON.parse(saved) : DEFAULT_LOCATION
    } catch {
      return DEFAULT_LOCATION
    }
  })

  const [isLocating, setIsLocating] = useState(false)
  const [locationError, setLocationError] = useState(null)

  const setLocation = useCallback((newLocation) => {
    const updated = { ...location, ...newLocation }
    setLocationState(updated)
    try {
      localStorage.setItem('happenin-location', JSON.stringify(updated))
    } catch {}
  }, [location])

  const setRadius = useCallback((radiusMiles) => {
    setLocationState(prev => {
      const updated = { ...prev, radiusMiles }
      try {
        localStorage.setItem('happenin-location', JSON.stringify(updated))
      } catch {}
      return updated
    })
  }, [])

  /**
   * Geocode a city name or ZIP using OpenStreetMap Nominatim
   */
  const geocodeLocation = useCallback(async (query) => {
    if (!query?.trim()) return false
    setIsLocating(true)
    setLocationError(null)

    try {
      const url = `https://nominatim.openstreetmap.org/search?q=${encodeURIComponent(query)}&format=json&limit=1&countrycodes=us`
      const res = await fetch(url, {
        headers: { 'Accept-Language': 'en', 'User-Agent': 'HappeninApp/1.0' }
      })
      const data = await res.json()

      if (!data?.length) {
        setLocationError('Location not found. Try a city name or ZIP code.')
        return false
      }

      const result = data[0]
      const lat = parseFloat(result.lat)
      const lng = parseFloat(result.lon)
      const label = result.display_name?.split(',').slice(0, 2).join(',').trim() || query

      setLocation({ lat, lng, label, zip: query })
      console.log('[Happenin] Location updated:', { lat, lng, label })
      return true
    } catch (err) {
      console.error('geocodeLocation error:', err)
      setLocationError('Could not find location. Please try again.')
      return false
    } finally {
      setIsLocating(false)
    }
  }, [setLocation])

  /**
   * Use browser geolocation to detect current position
   */
  const detectLocation = useCallback(() => {
    if (!navigator.geolocation) {
      setLocationError('Geolocation not supported by your browser.')
      return
    }
    setIsLocating(true)
    setLocationError(null)

    navigator.geolocation.getCurrentPosition(
      async (pos) => {
        const { latitude: lat, longitude: lng } = pos.coords
        try {
          const url = `https://nominatim.openstreetmap.org/reverse?lat=${lat}&lon=${lng}&format=json`
          const res = await fetch(url, {
            headers: { 'Accept-Language': 'en', 'User-Agent': 'HappeninApp/1.0' }
          })
          const data = await res.json()
          const city = data?.address?.city || data?.address?.town || data?.address?.village || ''
          const state = data?.address?.state_code || data?.address?.state || ''
          const zip = data?.address?.postcode || ''
          const label = [city, state].filter(Boolean).join(', ')
          setLocation({ lat, lng, label, zip })
        } catch {
          setLocation({ lat, lng, label: 'Current Location', zip: '' })
        } finally {
          setIsLocating(false)
        }
      },
      (err) => {
        console.error('detectLocation error:', err)
        setLocationError('Could not detect your location.')
        setIsLocating(false)
      },
      { timeout: 10000 }
    )
  }, [setLocation])

  return (
    <LocationContext.Provider value={{
      location,
      setLocation,
      setRadius,
      geocodeLocation,
      detectLocation,
      isLocating,
      locationError,
    }}>
      {children}
    </LocationContext.Provider>
  )
}

export function useLocation() {
  const ctx = useContext(LocationContext)
  if (!ctx) throw new Error('useLocation must be used within LocationProvider')
  return ctx
}
