import { createClient } from '@supabase/supabase-js'

// Vite solo expone al navegador las variables que empiezan con VITE_
const url = import.meta.env.VITE_SUPABASE_URL
const anonKey = import.meta.env.VITE_SUPABASE_ANON_KEY

// Si aún no configuraste el .env, la app funciona en "modo demo"
// (guarda la sesión en localStorage) para que puedas ver el diseño igual.
export const isSupabaseConfigured = Boolean(url && anonKey)

export const supabase = isSupabaseConfigured ? createClient(url, anonKey) : null
