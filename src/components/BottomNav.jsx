import { NavLink } from 'react-router-dom'

const NAV_ITEMS = [
  {
    to: '/',
    label: 'Discover',
    icon: (active) => (
      <svg width="22" height="22" fill="none" viewBox="0 0 24 24">
        <path
          d="M12 2L2 9.5V22h7v-6h6v6h7V9.5L12 2z"
          stroke={active ? '#E8FF47' : '#666'}
          strokeWidth="1.8"
          strokeLinejoin="round"
          fill={active ? 'rgba(232,255,71,0.15)' : 'none'}
        />
      </svg>
    )
  },
  {
    to: '/search',
    label: 'Search',
    icon: (active) => (
      <svg width="22" height="22" fill="none" viewBox="0 0 24 24">
        <circle cx="11" cy="11" r="7" stroke={active ? '#E8FF47' : '#666'} strokeWidth="1.8" />
        <path d="M20 20l-3-3" stroke={active ? '#E8FF47' : '#666'} strokeWidth="1.8" strokeLinecap="round" />
      </svg>
    )
  },
  {
    to: '/calendar',
    label: 'Calendar',
    icon: (active) => (
      <svg width="22" height="22" fill="none" viewBox="0 0 24 24">
        <rect x="3" y="4" width="18" height="18" rx="3" stroke={active ? '#E8FF47' : '#666'} strokeWidth="1.8" />
        <path d="M3 9h18M8 2v4M16 2v4" stroke={active ? '#E8FF47' : '#666'} strokeWidth="1.8" strokeLinecap="round" />
        {active && <circle cx="8" cy="14" r="1.5" fill="#E8FF47" />}
        {active && <circle cx="12" cy="14" r="1.5" fill="#E8FF47" />}
        {active && <circle cx="16" cy="14" r="1.5" fill="#E8FF47" />}
      </svg>
    )
  },
  {
    to: '/map',
    label: 'Map',
    icon: (active) => (
      <svg width="22" height="22" fill="none" viewBox="0 0 24 24">
        <path
          d="M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7z"
          stroke={active ? '#E8FF47' : '#666'}
          strokeWidth="1.8"
          fill={active ? 'rgba(232,255,71,0.15)' : 'none'}
        />
        <circle cx="12" cy="9" r="2.5" stroke={active ? '#E8FF47' : '#666'} strokeWidth="1.8" />
      </svg>
    )
  },
  {
    to: '/profile',
    label: 'Profile',
    icon: (active) => (
      <svg width="22" height="22" fill="none" viewBox="0 0 24 24">
        <circle cx="12" cy="8" r="4" stroke={active ? '#E8FF47' : '#666'} strokeWidth="1.8" />
        <path d="M4 20c0-4 3.58-7 8-7s8 3 8 7" stroke={active ? '#E8FF47' : '#666'} strokeWidth="1.8" strokeLinecap="round" />
      </svg>
    )
  },
]

export default function BottomNav() {
  return (
    <nav className="fixed bottom-0 left-0 right-0 z-50 bg-surface border-t border-border">
      <div className="max-w-lg mx-auto flex items-center justify-around h-16 px-2">
        {NAV_ITEMS.map(item => (
          <NavLink
            key={item.to}
            to={item.to}
            end={item.to === '/'}
            className="flex flex-col items-center gap-1 px-3 py-2 rounded-xl transition-colors"
          >
            {({ isActive }) => (
              <>
                {item.icon(isActive)}
                <span
                  className="text-[10px] font-body font-medium"
                  style={{ color: isActive ? '#E8FF47' : '#666' }}
                >
                  {item.label}
                </span>
              </>
            )}
          </NavLink>
        ))}
      </div>
    </nav>
  )
}
