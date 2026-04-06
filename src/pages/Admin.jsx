import { useState, useEffect } from 'react'
import { getAllFeedback, updateFeedbackStatus } from '../lib/supabase'
import { format } from 'date-fns'
import { safeDate } from '../hooks/useEvents'

const ADMIN_PASSWORD = import.meta.env.VITE_ADMIN_PASSWORD || 'happenin-admin'

export default function Admin() {
  const [authed, setAuthed] = useState(false)
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [feedback, setFeedback] = useState([])
  const [loading, setLoading] = useState(false)
  const [typeFilter, setTypeFilter] = useState('all')
  const [statusFilter, setStatusFilter] = useState('all')

  function handleLogin(e) {
    e.preventDefault()
    if (password === ADMIN_PASSWORD) {
      setAuthed(true)
    } else {
      setError('Incorrect password')
    }
  }

  useEffect(() => {
    if (!authed) return
    setLoading(true)
    getAllFeedback().then(data => {
      setFeedback(data)
      setLoading(false)
    })
  }, [authed])

  async function updateStatus(id, status) {
    await updateFeedbackStatus(id, status)
    setFeedback(prev => prev.map(f => f.id === id ? { ...f, status } : f))
  }

  function exportCSV() {
    const headers = ['id', 'type', 'message', 'page', 'device', 'user_email', 'status', 'created_at']
    const rows = filtered.map(f => headers.map(h => `"${(f[h] || '').toString().replace(/"/g, '""')}"`).join(','))
    const csv = [headers.join(','), ...rows].join('\n')
    const blob = new Blob([csv], { type: 'text/csv' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `happenin-feedback-${Date.now()}.csv`
    a.click()
    URL.revokeObjectURL(url)
  }

  const filtered = feedback.filter(f => {
    if (typeFilter !== 'all' && f.type !== typeFilter) return false
    if (statusFilter !== 'all' && f.status !== statusFilter) return false
    return true
  })

  const STATUS_COLORS = { new: 'text-accent', in_review: 'text-yellow-400', resolved: 'text-green-400' }

  if (!authed) {
    return (
      <div className="min-h-dvh flex items-center justify-center bg-black p-6">
        <div className="w-full max-w-sm space-y-5">
          <div className="text-center">
            <h1 className="font-display font-extrabold text-white text-2xl">Admin</h1>
            <p className="text-muted text-sm font-body mt-1">Happenin' dashboard</p>
          </div>
          <form onSubmit={handleLogin} className="space-y-3">
            <input
              type="password"
              className="input"
              placeholder="Password"
              value={password}
              onChange={e => setPassword(e.target.value)}
              autoFocus
            />
            {error && <p className="text-red-400 text-xs font-body">{error}</p>}
            <button type="submit" className="btn-primary w-full">Enter</button>
          </form>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-dvh bg-black p-4">
      <div className="max-w-4xl mx-auto">
        <div className="flex items-center justify-between mb-6 pt-2">
          <div>
            <h1 className="font-display font-extrabold text-white text-2xl">Feedback Admin</h1>
            <p className="text-muted text-xs font-body">{filtered.length} submissions</p>
          </div>
          <button onClick={exportCSV} className="btn-ghost text-xs px-4 py-2">Export CSV</button>
        </div>

        {/* Filters */}
        <div className="flex gap-3 mb-4 flex-wrap">
          <div className="flex gap-2">
            {['all', 'bug', 'feature', 'general'].map(t => (
              <button key={t} onClick={() => setTypeFilter(t)}
                className={`px-3 py-1.5 rounded-full text-xs font-body font-medium transition-all ${typeFilter === t ? 'bg-accent text-black' : 'border border-border text-muted'}`}>
                {t}
              </button>
            ))}
          </div>
          <div className="flex gap-2">
            {['all', 'new', 'in_review', 'resolved'].map(s => (
              <button key={s} onClick={() => setStatusFilter(s)}
                className={`px-3 py-1.5 rounded-full text-xs font-body font-medium transition-all ${statusFilter === s ? 'bg-accent text-black' : 'border border-border text-muted'}`}>
                {s}
              </button>
            ))}
          </div>
        </div>

        {loading && <div className="text-muted font-body text-sm">Loading...</div>}

        {!loading && filtered.length === 0 && (
          <div className="text-center py-12 text-muted font-body">No feedback yet</div>
        )}

        <div className="space-y-3">
          {filtered.map(f => {
            const d = safeDate(f.created_at)
            return (
              <div key={f.id} className="bg-card border border-border rounded-xl p-4 space-y-2">
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className={`text-xs font-body font-bold px-2 py-0.5 rounded-full border ${
                      f.type === 'bug' ? 'border-red-500/30 text-red-400' :
                      f.type === 'feature' ? 'border-blue-500/30 text-blue-400' :
                      'border-border text-muted'}`}>
                      {f.type}
                    </span>
                    <span className={`text-xs font-body font-medium ${STATUS_COLORS[f.status] || 'text-muted'}`}>
                      {f.status}
                    </span>
                    {f.page && <span className="text-xs text-muted font-body">{f.page}</span>}
                    {f.device && <span className="text-xs text-muted font-body">· {f.device}</span>}
                    {d && <span className="text-xs text-muted font-body">· {format(d, 'MMM d, h:mm a')}</span>}
                  </div>
                </div>

                <p className="text-white text-sm font-body leading-relaxed">{f.message}</p>

                {f.user_email && (
                  <p className="text-muted text-xs font-body">{f.user_email}</p>
                )}

                {/* Status controls */}
                <div className="flex gap-2 pt-1">
                  {['new', 'in_review', 'resolved'].map(s => (
                    <button key={s} onClick={() => updateStatus(f.id, s)}
                      disabled={f.status === s}
                      className={`text-xs px-3 py-1 rounded-lg font-body transition-all ${f.status === s ? 'bg-accent/20 text-accent cursor-default' : 'border border-border text-muted hover:border-accent/50 hover:text-accent'}`}>
                      {s}
                    </button>
                  ))}
                </div>
              </div>
            )
          })}
        </div>
      </div>
    </div>
  )
}
