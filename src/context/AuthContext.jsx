import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { supabase, isSupabaseConfigured } from '../lib/supabase.js'

const AuthContext = createContext(null)
const DEMO_KEY = 'elora-demo-profile'

// Arma el perfil que usa la UI: nombre y celular de la tabla "profiles",
// y el correo desde el usuario de Supabase (auth.users).
async function fetchProfile(user) {
  const { data } = await supabase
    .from('profiles')
    .select('full_name, phone')
    .eq('id', user.id)
    .maybeSingle()
  return {
    full_name: data?.full_name ?? user.user_metadata?.full_name ?? '',
    phone: data?.phone ?? user.user_metadata?.phone ?? '',
    email: user.email,
  }
}

export function AuthProvider({ children }) {
  const navigate = useNavigate()

  const [profile, setProfile] = useState(null)       // { full_name, phone, email } o null
  const [loading, setLoading] = useState(true)       // revisando si ya había sesión
  const [authOpen, setAuthOpen] = useState(false)    // ¿panel abierto?
  const [authMode, setAuthMode] = useState('register') // 'register' | 'login'
  const [redirectTo, setRedirectTo] = useState(null) // a dónde ir al terminar

  // 1) Al cargar: recuperar sesión y escuchar cambios
  useEffect(() => {
    if (!isSupabaseConfigured) {
      try {
        const saved = localStorage.getItem(DEMO_KEY)
        if (saved) setProfile(JSON.parse(saved))
      } catch { /* sin localStorage: seguimos sin sesión */ }
      setLoading(false)
      return
    }

    supabase.auth.getSession().then(async ({ data: { session } }) => {
      if (session?.user) setProfile(await fetchProfile(session.user))
      setLoading(false)
    })

    const { data: { subscription } } = supabase.auth.onAuthStateChange((event, session) => {
      if (!session) { setProfile(null); return }
      // Supabase recomienda no hacer consultas "await" dentro de este callback
      // (puede bloquearse), por eso la diferimos con setTimeout.
      if (event === 'SIGNED_IN' || event === 'USER_UPDATED') {
        setTimeout(async () => setProfile(await fetchProfile(session.user)), 0)
      }
    })
    return () => subscription.unsubscribe()
  }, [])

  // 2) Abrir/cerrar el panel
  const openAuth = useCallback((path = null, mode = 'register') => {
    setRedirectTo(path)
    setAuthMode(mode)
    setAuthOpen(true)
  }, [])
  const closeAuth = useCallback(() => setAuthOpen(false), [])

  // Paso final común a registro e inicio de sesión
  const finish = useCallback((newProfile) => {
    setProfile(newProfile)
    setAuthOpen(false)
    if (redirectTo) navigate(redirectTo)
    setRedirectTo(null)
  }, [navigate, redirectTo])

  // 3) Registro: correo + contraseña (Supabase) + nombre y celular (metadata → trigger → profiles)
  //    Devuelve { needsConfirmation: true } si Supabase pide confirmar el correo.
  const register = useCallback(async ({ fullName, phone, email, password }) => {
    const extra = { full_name: fullName.trim(), phone }

    if (!isSupabaseConfigured) {
      const demo = { ...extra, email }
      localStorage.setItem(DEMO_KEY, JSON.stringify(demo))
      finish(demo)
      return {}
    }

    const { data, error } = await supabase.auth.signUp({
      email,
      password,
      options: { data: extra }, // el trigger de schema.sql copia esto a la tabla profiles
    })
    if (error) throw error

    // Con "Confirm email" activado, Supabase crea el usuario pero NO abre sesión
    if (!data.session) return { needsConfirmation: true }

    finish(await fetchProfile(data.user))
    return {}
  }, [finish])

  // 4) Inicio de sesión para quien ya tiene cuenta
  const login = useCallback(async ({ email, password }) => {
    if (!isSupabaseConfigured) {
      const saved = JSON.parse(localStorage.getItem(DEMO_KEY) || 'null')
      finish(saved ?? { full_name: email.split('@')[0], phone: '', email })
      return
    }
    const { data, error } = await supabase.auth.signInWithPassword({ email, password })
    if (error) throw error
    finish(await fetchProfile(data.user))
  }, [finish])

  const signOut = useCallback(async () => {
    if (isSupabaseConfigured) await supabase.auth.signOut()
    else localStorage.removeItem(DEMO_KEY)
    setProfile(null)
    navigate('/')
  }, [navigate])

  // 5) "Ve a X si hay sesión; si no, abre el panel"
  const requireAuth = useCallback((path) => {
    if (profile) navigate(path)
    else openAuth(path)
  }, [profile, navigate, openAuth])

  const value = useMemo(() => ({
    profile, loading, isLoggedIn: Boolean(profile),
    authOpen, authMode, setAuthMode, openAuth, closeAuth,
    register, login, signOut, requireAuth,
  }), [profile, loading, authOpen, authMode, openAuth, closeAuth, register, login, signOut, requireAuth])

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

// eslint-disable-next-line react-refresh/only-export-components
export function useAuth() {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth debe usarse dentro de <AuthProvider>')
  return ctx
}