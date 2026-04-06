import { createClient } from '@supabase/supabase-js'

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY

if (!supabaseUrl || !supabaseAnonKey) {
  console.warn('Supabase environment variables not set. Auth and database features will not work.')
}

export const supabase = createClient(
  supabaseUrl || 'https://placeholder.supabase.co',
  supabaseAnonKey || 'placeholder-key',
  {
    auth: {
      autoRefreshToken: true,
      persistSession: true,
      detectSessionInUrl: true,
    }
  }
)

// ─── Database helpers ──────────────────────────────────────────────

export async function getRSVPs(userEmail) {
  const { data, error } = await supabase
    .from('rsvps')
    .select('*')
    .eq('user_email', userEmail)
  if (error) console.error('getRSVPs error:', error)
  return data || []
}

export async function upsertRSVP(userEmail, eventId, status) {
  if (status === null) {
    const { error } = await supabase
      .from('rsvps')
      .delete()
      .eq('user_email', userEmail)
      .eq('event_id', eventId)
    if (error) console.error('deleteRSVP error:', error)
    return
  }
  const { error } = await supabase
    .from('rsvps')
    .upsert({ user_email: userEmail, event_id: eventId, status }, { onConflict: 'user_email,event_id' })
  if (error) console.error('upsertRSVP error:', error)
}

export async function getFavorites(userEmail) {
  const { data, error } = await supabase
    .from('favorites')
    .select('*')
    .eq('user_email', userEmail)
  if (error) console.error('getFavorites error:', error)
  return data || []
}

export async function toggleFavorite(userEmail, eventId, isFavorited) {
  if (isFavorited) {
    const { error } = await supabase
      .from('favorites')
      .delete()
      .eq('user_email', userEmail)
      .eq('event_id', eventId)
    if (error) console.error('deleteFavorite error:', error)
  } else {
    const { error } = await supabase
      .from('favorites')
      .insert({ user_email: userEmail, event_id: eventId })
    if (error) console.error('insertFavorite error:', error)
  }
}

export async function getEvents() {
  const { data, error } = await supabase
    .from('events')
    .select('*')
    .eq('status', 'published')
    .gte('start_date', new Date().toISOString())
    .order('start_date', { ascending: true })
    .limit(200)
  if (error) console.error('getEvents error:', error)
  return data || []
}

export async function submitFeedback(payload) {
  const { error } = await supabase
    .from('feedback')
    .insert(payload)
  if (error) console.error('submitFeedback error:', error)
  return !error
}

export async function getAllFeedback() {
  const { data, error } = await supabase
    .from('feedback')
    .select('*')
    .order('created_at', { ascending: false })
  if (error) console.error('getAllFeedback error:', error)
  return data || []
}

export async function updateFeedbackStatus(id, status) {
  const { error } = await supabase
    .from('feedback')
    .update({ status })
    .eq('id', id)
  if (error) console.error('updateFeedbackStatus error:', error)
  return !error
}

export async function getUserProfile(userEmail) {
  const { data, error } = await supabase
    .from('profiles')
    .select('*')
    .eq('email', userEmail)
    .single()
  if (error && error.code !== 'PGRST116') console.error('getUserProfile error:', error)
  return data || null
}

export async function upsertUserProfile(profile) {
  const { error } = await supabase
    .from('profiles')
    .upsert(profile, { onConflict: 'email' })
  if (error) console.error('upsertUserProfile error:', error)
  return !error
}
