/**
 * Haversine formula — calculates distance between two lat/lng points in miles
 */
export function calculateDistance(lat1, lng1, lat2, lng2) {
  if (lat1 == null || lng1 == null || lat2 == null || lng2 == null) return Infinity
  const R = 3958.8 // Earth radius in miles
  const dLat = toRad(lat2 - lat1)
  const dLng = toRad(lng2 - lng1)
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) *
    Math.sin(dLng / 2) * Math.sin(dLng / 2)
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a))
  return R * c
}

function toRad(deg) {
  return deg * (Math.PI / 180)
}

/**
 * Filter events by distance from user location
 */
export function filterByDistance(events, userLat, userLng, radiusMiles) {
  if (!userLat || !userLng || !events?.length) return events || []
  return events.filter(event => {
    const lat = event?.location?.lat
    const lng = event?.location?.lng
    if (lat == null || lng == null) return false
    const dist = calculateDistance(userLat, userLng, lat, lng)
    return dist <= radiusMiles
  })
}
