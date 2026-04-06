import { BrowserRouter, Routes, Route } from 'react-router-dom'
import { LocationProvider } from './context/LocationContext'
import { AuthProvider } from './context/AuthContext'
import BottomNav from './components/BottomNav'
import FeedbackButton from './components/FeedbackButton'

import Discover from './pages/Discover'
import Search from './pages/Search'
import Calendar from './pages/Calendar'
import MapView from './pages/MapView'
import Profile from './pages/Profile'
import EventDetail from './pages/EventDetail'
import AuthCallback from './pages/AuthCallback'
import Admin from './pages/Admin'

function Layout({ children, hideNav = false }) {
  return (
    <div className="min-h-dvh bg-black">
      {children}
      {!hideNav && <BottomNav />}
      {!hideNav && <FeedbackButton />}
    </div>
  )
}

export default function App() {
  return (
    <BrowserRouter>
      <LocationProvider>
        <AuthProvider>
          <Routes>
            <Route path="/" element={<Layout><Discover /></Layout>} />
            <Route path="/search" element={<Layout><Search /></Layout>} />
            <Route path="/calendar" element={<Layout><Calendar /></Layout>} />
            <Route path="/map" element={<Layout hideNav={false}><MapView /></Layout>} />
            <Route path="/profile" element={<Layout><Profile /></Layout>} />
            <Route path="/event/:id" element={<Layout><EventDetail /></Layout>} />
            <Route path="/auth/callback" element={<AuthCallback />} />
            <Route path="/admin" element={<Admin />} />
          </Routes>
        </AuthProvider>
      </LocationProvider>
    </BrowserRouter>
  )
}
