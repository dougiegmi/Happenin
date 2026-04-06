const EVENT_TYPES = [
  { value: 'music', label: '🎵 Music' },
  { value: 'sports', label: '⚽ Sports' },
  { value: 'networking', label: '🤝 Network' },
  { value: 'nightlife', label: '🌙 Nightlife' },
  { value: 'arts', label: '🎨 Arts' },
  { value: 'outdoor', label: '🌿 Outdoor' },
  { value: 'food_drink', label: '🍺 Food' },
  { value: 'tech', label: '💻 Tech' },
  { value: 'wellness', label: '🧘 Wellness' },
  { value: 'comedy', label: '😂 Comedy' },
]

const DATE_RANGES = [
  { value: 'all', label: 'All' },
  { value: 'today', label: 'Today' },
  { value: 'week', label: 'This Week' },
  { value: 'weekend', label: 'Weekend' },
  { value: 'month', label: 'This Month' },
]

export default function EventFilters({ filters, onChange }) {
  function toggleType(type) {
    const current = filters.types || []
    const updated = current.includes(type)
      ? current.filter(t => t !== type)
      : [...current, type]
    onChange({ ...filters, types: updated })
  }

  function setDateRange(range) {
    onChange({ ...filters, dateRange: range })
  }

  function toggleFree() {
    onChange({ ...filters, freeOnly: !filters.freeOnly, maxPrice: null })
  }

  return (
    <div className="space-y-4">
      {/* Date Range */}
      <div>
        <p className="text-xs font-body text-muted mb-2 uppercase tracking-wider">When</p>
        <div className="flex gap-2 overflow-x-auto pb-1 scrollbar-hide">
          {DATE_RANGES.map(d => (
            <button
              key={d.value}
              onClick={() => setDateRange(d.value)}
              className={`shrink-0 px-3 py-1.5 rounded-full text-xs font-body font-medium transition-all ${
                (filters.dateRange || 'all') === d.value
                  ? 'bg-accent text-black'
                  : 'border border-border text-muted hover:border-accent/50'
              }`}
            >
              {d.label}
            </button>
          ))}
        </div>
      </div>

      {/* Event Types */}
      <div>
        <p className="text-xs font-body text-muted mb-2 uppercase tracking-wider">Category</p>
        <div className="flex gap-2 flex-wrap">
          {EVENT_TYPES.map(t => (
            <button
              key={t.value}
              onClick={() => toggleType(t.value)}
              className={`px-3 py-1.5 rounded-full text-xs font-body font-medium transition-all ${
                filters.types?.includes(t.value)
                  ? 'bg-accent text-black'
                  : 'border border-border text-muted hover:border-accent/50'
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>
      </div>

      {/* Price */}
      <div>
        <p className="text-xs font-body text-muted mb-2 uppercase tracking-wider">Price</p>
        <div className="flex items-center gap-3">
          <button
            onClick={toggleFree}
            className={`px-3 py-1.5 rounded-full text-xs font-body font-medium transition-all ${
              filters.freeOnly
                ? 'bg-accent text-black'
                : 'border border-border text-muted hover:border-accent/50'
            }`}
          >
            Free Only
          </button>
          {!filters.freeOnly && (
            <div className="flex items-center gap-2 flex-1">
              <span className="text-xs text-muted shrink-0">Max $</span>
              <input
                type="range"
                min="0"
                max="200"
                step="5"
                value={filters.maxPrice ?? 200}
                onChange={e => onChange({ ...filters, maxPrice: parseInt(e.target.value) })}
                className="flex-1 accent-[#E8FF47]"
              />
              <span className="text-xs text-white font-body font-medium w-8 text-right shrink-0">
                {filters.maxPrice ?? 200 >= 200 ? 'Any' : `$${filters.maxPrice}`}
              </span>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
