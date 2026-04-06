import { useState, useMemo, useEffect } from 'react'
import { MapContainer, TileLayer, Marker, Popup, useMap } from 'react-leaflet'
import L from 'leaflet'
import { format, addDays } from 'date-fns'
import { useLocation } from '../context/LocationContext'
import { useEvents } from '../hooks/useEvents'
import { safeDate } from '../hooks/useEvents'
import { useNavigate } from 'react-router-dom'
import 'leaflet/dist/leaflet.css'

// Fix leaflet default marker icons
delete L.Icon.Default.prototype._getIconUrl
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon-2x.png',
  iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-shadow.png',
})

// Custom accent marker
function createMarker(color = '#E8FF47') {
  return L.divIcon({
    html: `<div style="width:28px;height:28px;background:${color};border-radius:50% 50% 50% 0;transform:rotate(-45deg);border:2px solid rgba(0,0,0,0.3);box-shadow:0 2px 8px rgba(0,0,0,0.5)"></div>`,
    iconSize: [28, 28],
    iconAnchor: [14, 28],
    popupAnchor: [0, -28],
    className: '',
  })
}

// Recenter map when location changes
function MapController({ center }) {
  const map = useMap()
  useEffect(() => {
    if (center?.lat && center?.lng) {
      map.setView([center.lat, center.lng], map.getZoom(), { animate: true })
    }
  }, [center?.lat, center?.lng, map])
  return null
}

export default function MapView() {
  const { location } = useLocation()
  const navigate = useNavigate()
  const [selectedEvent, setSelectedEvent] = useState(null)

  // 30-day rolling window — recalculated each render
  const now = new Date()
  const windowEnd = addDays(now, 30)

  const { events, loading } = useEvents({
    location,
    filters: { dateRange: 'all', types: [], freeOnly: false }
  })

  // Filter to 30-day window and ensure valid coordinates
  const mapEvents = useMemo(() => {
    return events.filter(e => {
      const d = safeDate(e.start_date)
      if (!d) return false
      if (d < now || d > windowEnd) return false
      if (e.location?.lat == null || e.location?.lng == null) return false
      return true
    })
  }, [events])

  const windowLabel = `${format(now, 'MMM d')} — ${format(windowEnd, 'MMM d')}`

  return (
    <div className="flex flex-col h-[100dvh] pb-16">
      {/* Header */}
      <div className="px-4 pt-4 pb-3 bg-black/80 backdrop-blur-sm z-10 border-b border-border">
        <div className="flex items-center justify-between max-w-lg mx-auto">
          <div>
            <h2 className="font-display font-extrabold text-white text-xl leading-none">Map</h2>
            <p className="text-muted text-xs font-body mt-0.5">{windowLabel} · {mapEvents.length} events</p>
          </div>
          <div className="flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-accent animate-pulse-dot"/>
            <span className="text-xs text-muted font-body">{location.label}</span>
          </div>
        </div>
      </div>

      {/* Map */}
      <div className="flex-1 relative">
        {loading && (
          <div className="absolute inset-0 z-10 flex items-center justify-center bg-black/50">
            <div className="text-white font-body text-sm">Loading map...</div>
          </div>
        )}

        <MapContainer
          center={[location.lat, location.lng]}
          zoom={11}
          className="w-full h-full"
          zoomControl={false}
        >
          <TileLayer
            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
            attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
          />
          <MapController center={location} />

          {/* User location dot */}
          <Marker
            position={[location.lat, location.lng]}
            icon={L.divIcon({
              html: `<div style="width:16px;height:16px;background:#E8FF47;border-radius:50%;border:3px solid black;box-shadow:0 0 0 4px rgba(232,255,71,0.3)"></div>`,
              iconSize: [16, 16],
              iconAnchor: [8, 8],
              className: '',
            })}
          />

          {mapEvents.map(event => (
            <Marker
              key={event.id}
              position={[event.location.lat, event.location.lng]}
              icon={createMarker(selectedEvent?.id === event.id ? '#fff' : '#E8FF47')}
              eventHandlers={{ click: () => setSelectedEvent(event) }}
            >
              <Popup>
                <div className="font-body" style={{ minWidth: '200px' }}>
                  <p className="font-display font-bold text-white text-sm mb-1">{event.title}</p>
                  <p className="text-muted text-xs mb-1">{event.location?.name}</p>
                  {safeDate(event.start_date) && (
                    <p className="text-muted text-xs mb-2">{format(safeDate(event.start_date), 'MMM d · h:mm a')}</p>
                  )}
                  <span className={`text-xs font-bold ${(event.price ?? 0) === 0 ? 'text-[#E8FF47]' : 'text-white'}`}>
                    {(event.price ?? 0) === 0 ? 'FREE' : `$${event.price}`}
                  </span>
                  <button
                    onClick={() => navigate(`/event/${event.id}`)}
                    style={{ background: '#E8FF47', color: '#000', border: 'none', borderRadius: '8px', padding: '6px 12px', fontSize: '12px', fontWeight: 'bold', cursor: 'pointer', marginTop: '8px', display: 'block', width: '100%' }}
                  >
                    View Event →
                  </button>
                </div>
              </Popup>
            </Marker>
          ))}
        </MapContainer>
      </div>

      {/* Bottom event strip */}
      {mapEvents.length > 0 && (
        <div className="absolute bottom-16 left-0 right-0 z-10 px-4 pb-2">
          <div className="flex gap-3 overflow-x-auto pb-1 scrollbar-hide max-w-lg mx-auto">
            {mapEvents.slice(0, 10).map(event => {
              const d = safeDate(event.start_date)
              return (
                <button
                  key={event.id}
                  onClick={() => navigate(`/event/${event.id}`)}
                  className="shrink-0 w-48 bg-card/95 backdrop-blur-sm border border-border rounded-xl p-3 text-left active:scale-95 transition-transform hover:border-accent/30"
                >
                  <p className="font-display font-bold text-white text-xs truncate mb-0.5">{event.title}</p>
                  <p className="text-muted text-[10px] font-body truncate">{d ? format(d, 'MMM d') : ''} · {event.location?.name}</p>
                </button>
              )
            })}
          </div>
        </div>
      )}
    </div>
  )
}
