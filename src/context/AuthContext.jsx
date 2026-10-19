import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { supabase, isSupabaseConfigured } from '../lib/supabase.js'

const AuthContext = createContext(null)
const DEMO_KEY = 'elora-demo-profile'

// Lee el perfil (nombre + teléfono) de la tabla "profiles".
// Si la fila aún no existe, usa los datos guardados en la metadata del usuario.
async function fetchProfile(user) {
  const { data } = await supabase
    .from('profiles')
    .select('full_name, phone')
    .eq('id', user.id)
    .maybeSingle()
  return data ?? {
    full_name: user.user_metadata?.full_name ?? '',
    phone: user.user_metadata?.phone ?? '',
  }
}

export function AuthProvider({ children }) {
  const navigate = useNavigate()

  const [profile, setProfile] = useState(null)   // { full_name, phone } o null si no hay sesión
  const [loading, setLoading] = useState(true)   // true mientras se revisa si ya había sesión
  const [authOpen, setAuthOpen] = useState(false) // ¿el panel de registro está abierto?
  const [redirectTo, setRedirectTo] = useState(null) // a dónde ir después de registrarse

  // 1) Al cargar la página: ¿ya había una sesión abierta?
  useEffect(() => {
    if (!isSupabaseConfigured) {
      try {
        const saved = localStorage.getItem(DEMO_KEY)
        if (saved) setProfile(JSON.parse(saved))
      } catch { /* localStorage bloqueado: seguimos sin sesión */ }
      setLoading(false)
      return
    }

    // Supabase guarda la sesión en el navegador; getSession() la recupera.
    supabase.auth.getSession().then(async ({ data: { session } }) => {
      if (session?.user) setProfile(await fetchProfile(session.user))
      setLoading(false)
    })

    // Escucha cambios (inicio/cierre de sesión) para mantener el estado sincronizado.
    const { data: { subscription } } = supabase.auth.onAuthStateChange((event, session) => {
      if (event === 'SIGNED_OUT' || !session) setProfile(null)
    })
    return () => subscription.unsubscribe()
  }, [])

  // 2) Abrir/cerrar el panel. "path" es la página a la que quería ir el usuario.
  const openAuth = useCallback((path = null) => {
    setRedirectTo(path)
    setAuthOpen(true)
  }, [])
  const closeAuth = useCallback(() => setAuthOpen(false), [])

  // 3) Registro con nombre/apodo + teléfono.
  const register = useCallback(async ({ fullName, phone }) => {
    const data = { full_name: fullName.trim(), phone }

    if (isSupabaseConfigured) {
      // Inicio de sesión ANÓNIMO: crea un usuario real en Supabase sin pedir correo
      // ni contraseña. Así cumplimos con "solo nombre y teléfono".
      const { data: auth, error } = await supabase.auth.signInAnonymously({
        options: { data }, // se guarda también en user_metadata como respaldo
      })
      if (error) throw error

      // Guardamos el perfil en nuestra tabla (protegida con RLS, ver supabase/schema.sql)
      const { error: profileError } = await supabase
        .from('profiles')
        .upsert({ id: auth.user.id, ...data })
      if (profileError) throw profileError
    } else {
      localStorage.setItem(DEMO_KEY, JSON.stringify(data))
    }

    setProfile(data)
    setAuthOpen(false)
    if (redirectTo) navigate(redirectTo)
    setRedirectTo(null)
  }, [navigate, redirectTo])

  const signOut = useCallback(async () => {
    if (isSupabaseConfigured) await supabase.auth.signOut()
    else localStorage.removeItem(DEMO_KEY)
    setProfile(null)
    navigate('/')
  }, [navigate])

  // 4) Atajo para botones: "ve a X si hay sesión; si no, pide registro".
  const requireAuth = useCallback((path) => {
    if (profile) navigate(path)
    else openAuth(path)
  }, [profile, navigate, openAuth])

  const value = useMemo(() => ({
    profile, loading, isLoggedIn: Boolean(profile),
    authOpen, openAuth, closeAuth, register, signOut, requireAuth,
  }), [profile, loading, authOpen, openAuth, closeAuth, register, signOut, requireAuth])

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

// Hook para usar la sesión en cualquier componente: const { profile } = useAuth()
// eslint-disable-next-line react-refresh/only-export-components
export function useAuth() {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth debe usarse dentro de <AuthProvider>')
  return ctx
}
