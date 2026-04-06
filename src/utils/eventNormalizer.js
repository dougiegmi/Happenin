/**
 * Normalize events from different sources into the standard Happenin' schema
 */

export function normalizeTicketmasterEvent(event) {
  try {
    const venue = event?._embedded?.venues?.[0]
    const lat = parseFloat(venue?.location?.latitude)
    const lng = parseFloat(venue?.location?.longitude)
    const priceRange = event?.priceRanges?.[0]
    const price = priceRange?.min ?? 0
    const imageUrl = event?.images?.find(i => i.ratio === '16_9' && i.width > 500)?.url
      || event?.images?.[0]?.url
      || null

    return {
      id: `tm-${event.id}`,
      title: event.name || 'Untitled Event',
      description: event?.info || event?.pleaseNote || '',
      event_type: mapTicketmasterType(event?.classifications?.[0]?.segment?.name),
      start_date: event?.dates?.start?.dateTime || event?.dates?.start?.localDate,
      end_date: event?.dates?.end?.dateTime || null,
      location: {
        name: venue?.name || 'TBD',
        address: [venue?.address?.line1, venue?.city?.name, venue?.state?.stateCode].filter(Boolean).join(', '),
        lat: isNaN(lat) ? null : lat,
        lng: isNaN(lng) ? null : lng,
      },
      price,
      image_url: imageUrl,
      ticket_url: event?.url || null,
      host_name: event?._embedded?.attractions?.[0]?.name || null,
      rsvp_count: 0,
      tags: [event?.classifications?.[0]?.genre?.name].filter(Boolean),
      source: 'ticketmaster',
      status: 'published',
      is_external: true,
    }
  } catch (err) {
    console.error('normalizeTicketmasterEvent error:', err)
    return null
  }
}

export function normalizeEventbriteEvent(event) {
  try {
    const lat = parseFloat(event?.venue?.latitude)
    const lng = parseFloat(event?.venue?.longitude)
    const price = event?.ticket_availability?.minimum_ticket_price?.major_value
      ? parseFloat(event.ticket_availability.minimum_ticket_price.major_value)
      : 0

    return {
      id: `eb-${event.id}`,
      title: event?.name?.text || 'Untitled Event',
      description: event?.description?.text || event?.summary || '',
      event_type: mapEventbriteType(event?.category?.name),
      start_date: event?.start?.utc || event?.start?.local,
      end_date: event?.end?.utc || event?.end?.local || null,
      location: {
        name: event?.venue?.name || 'TBD',
        address: event?.venue?.address?.localized_address_display || '',
        lat: isNaN(lat) ? null : lat,
        lng: isNaN(lng) ? null : lng,
      },
      price,
      image_url: event?.logo?.url || null,
      ticket_url: event?.url || null,
      host_name: event?.organizer?.name || null,
      rsvp_count: 0,
      tags: [event?.category?.name, event?.subcategory?.name].filter(Boolean),
      source: 'eventbrite',
      status: 'published',
      is_external: true,
    }
  } catch (err) {
    console.error('normalizeEventbriteEvent error:', err)
    return null
  }
}

// ─── Type mappers ──────────────────────────────────────────────────

function mapTicketmasterType(segment) {
  const map = {
    'Music': 'music',
    'Sports': 'sports',
    'Arts & Theatre': 'arts',
    'Film': 'arts',
    'Miscellaneous': 'networking',
    'Family': 'outdoor',
  }
  return map[segment] || 'other'
}

function mapEventbriteType(category) {
  const map = {
    'Music': 'music',
    'Sports & Fitness': 'sports',
    'Arts': 'arts',
    'Food & Drink': 'food_drink',
    'Technology': 'tech',
    'Health & Wellness': 'wellness',
    'Nightlife': 'nightlife',
    'Comedy': 'comedy',
    'Business': 'networking',
    'Networking': 'networking',
    'Outdoors & Adventure': 'outdoor',
  }
  return map[category] || 'other'
}

/**
 * Deduplicate events by title + date proximity
 */
export function deduplicateEvents(events) {
  const seen = new Map()
  return events.filter(event => {
    if (!event) return false
    const key = `${event.title?.toLowerCase()?.trim()}-${event.start_date?.slice(0, 10)}`
    if (seen.has(key)) return false
    seen.set(key, true)
    return true
  })
}
