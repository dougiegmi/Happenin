import { useState, useMemo } from 'react'
import { format, startOfMonth, endOfMonth, eachDayOfInterval, isSameDay, isSameMonth, startOfWeek, endOfWeek, isToday } from 'date-fns'
import { useLocation } from '../context/LocationContext'
import { useEvents } from '../hooks/useEvents'
import { safeDate } from '../hooks/useEvents'
import { useNavigate } from 'react-router-dom'

export default function Calendar() {
  const { location } = useLocation()
  const navigate = useNavigate()
  const [viewMonth, setViewMonth] = useState(new Date())
  const [selectedDate, setSelectedDate] = useState(null)

  const { events, loading } = useEvents({
    location,
    filters: { dateRange: 'all', types: [], freeOnly: false }
  })

  // Events in the current view month only
  const monthEvents = useMemo(() => {
    return events.filter(e => {
      const d = safeDate(e.start_date)
      return d && isSameMonth(d, viewMonth)
    })
  }, [events, viewMonth])

  // Events for selected date
  const selectedEvents = useMemo(() => {
    if (!selectedDate) return null
    return events.filter(e => {
      const d = safeDate(e.start_date)
      return d && isSameDay(d, selectedDate)
    })
  }, [events, selectedDate])

  // Days with events
  const daysWithEvents = useMemo(() => {
    const set = new Set()
    monthEvents.forEach(e => {
      const d = safeDate(e.start_date)
      if (d) set.add(format(d, 'yyyy-MM-dd'))
    })
    return set
  }, [monthEvents])

  // Calendar grid
  const calendarDays = useMemo(() => {
    const start = startOfWeek(startOfMonth(viewMonth))
    const end = endOfWeek(endOfMonth(viewMonth))
    return eachDayOfInterval({ start, end })
  }, [viewMonth])

  function prevMonth() {
    setViewMonth(prev => new Date(prev.getFullYear(), prev.getMonth() - 1))
    setSelectedDate(null)
  }

  function nextMonth() {
    setViewMonth(prev => new Date(prev.getFullYear(), prev.getMonth() + 1))
    setSelectedDate(null)
  }

  function handleDayClick(day) {
    if (!isSameMonth(day, viewMonth)) return
    const key = format(day, 'yyyy-MM-dd')
    if (!daysWithEvents.has(key)) return
    setSelectedDate(prev => prev && isSameDay(prev, day) ? null : day)
  }

  const displayEvents = selectedDate ? selectedEvents : monthEvents

  return (
    <div className="page-container">
      <div className="pt-2 mb-4">
        <h2 className="font-display font-extrabold text-white text-2xl mb-1">Calendar</h2>
        <p className="text-muted text-xs font-body">Browse events by date</p>
      </div>

      {/* Month navigation */}
      <div className="flex items-center justify-between mb-4">
        <button onClick={prevMonth} className="w-9 h-9 rounded-xl border border-border flex items-center justify-center text-muted hover:border-accent hover:text-accent transition-colors">
          <svg width="16" height="16" fill="none" viewBox="0 0 24 24"><path d="M15 18l-6-6 6-6" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/></svg>
        </button>
        <h3 className="font-display font-bold text-white text-lg">{format(viewMonth, 'MMMM yyyy')}</h3>
        <button onClick={nextMonth} className="w-9 h-9 rounded-xl border border-border flex items-center justify-center text-muted hover:border-accent hover:text-accent transition-colors">
          <svg width="16" height="16" fill="none" viewBox="0 0 24 24"><path d="M9 18l6-6-6-6" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/></svg>
        </button>
      </div>

      {/* Calendar grid */}
      <div className="bg-card border border-border rounded-2xl p-4 mb-4">
        {/* Day headers */}
        <div className="grid grid-cols-7 mb-2">
          {['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'].map(d => (
            <div key={d} className="text-center text-xs font-body text-muted py-1">{d}</div>
          ))}
        </div>

        {/* Days */}
        <div className="grid grid-cols-7 gap-y-1">
          {calendarDays.map(day => {
            const key = format(day, 'yyyy-MM-dd')
            const inMonth = isSameMonth(day, viewMonth)
            const hasEvents = daysWithEvents.has(key)
            const isSelected = selectedDate && isSameDay(day, selectedDate)
            const isCurrentDay = isToday(day)

            return (
              <button
                key={key}
                onClick={() => handleDayClick(day)}
                disabled={!inMonth || !hasEvents}
                className={`relative flex flex-col items-center justify-center h-10 w-10 mx-auto rounded-xl text-sm font-body font-medium transition-all ${
                  !inMonth ? 'text-transparent cursor-default' :
                  isSelected ? 'bg-accent text-black' :
                  isCurrentDay ? 'border border-accent text-accent' :
                  hasEvents ? 'text-white hover:bg-white/10 cursor-pointer' :
                  'text-muted cursor-default'
                }`}
              >
                {format(day, 'd')}
                {inMonth && hasEvents && !isSelected && (
                  <span className="absolute bottom-1 w-1 h-1 rounded-full bg-accent animate-pulse-dot" />
                )}
              </button>
            )
          })}
        </div>
      </div>

      {/* Events list */}
      <div>
        <div className="flex items-center justify-between mb-3">
          <h4 className="font-display font-bold text-white text-sm">
            {selectedDate
              ? `${format(selectedDate, 'MMMM d')} — ${selectedEvents?.length || 0} event${selectedEvents?.length === 1 ? '' : 's'}`
              : `Featured in ${format(viewMonth, 'MMMM')}`
            }
          </h4>
          {selectedDate && (
            <button onClick={() => setSelectedDate(null)} className="text-xs text-muted hover:text-accent transition-colors font-body">
              Show all
            </button>
          )}
        </div>

        {loading && <div className="space-y-3">{[1,2].map(i => <div key={i} className="card h-20 animate-pulse"/>)}</div>}

        {!loading && displayEvents?.length === 0 && (
          <div className="text-center py-8 text-muted font-body text-sm">
            No events in {format(viewMonth, 'MMMM')}
          </div>
        )}

        {!loading && displayEvents?.map(event => {
          const d = safeDate(event.start_date)
          return (
            <button
              key={event.id}
              onClick={() => navigate(`/event/${event.id}`)}
              className="w-full flex items-center gap-3 bg-card border border-border rounded-xl p-3 mb-2 text-left hover:border-accent/30 transition-colors active:scale-[0.98]"
            >
              {/* Date badge */}
              <div className="shrink-0 w-12 h-12 rounded-xl bg-accent/10 border border-accent/20 flex flex-col items-center justify-center">
                <span className="text-accent text-xs font-display font-bold leading-none">{d ? format(d, 'MMM') : '--'}</span>
                <span className="text-white text-lg font-display font-extrabold leading-none">{d ? format(d, 'd') : '--'}</span>
              </div>

              <div className="flex-1 min-w-0">
                <p className="font-display font-bold text-white text-sm truncate">{event.title}</p>
                <p className="text-muted text-xs font-body truncate">{event.location?.name} · {d ? format(d, 'h:mm a') : ''}</p>
              </div>

              <div className="shrink-0">
                <span className={`text-xs font-display font-bold px-2 py-1 rounded-full ${(event.price ?? 0) === 0 ? 'bg-accent/20 text-accent' : 'text-muted'}`}>
                  {(event.price ?? 0) === 0 ? 'FREE' : `$${event.price}`}
                </span>
              </div>
            </button>
          )
        })}
      </div>
    </div>
  )
}
