import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react'
import { supabase, isSupabaseConfigured } from '../lib/supabase.js'
import { BOXES } from '../data/boxes.js'

// ─────────────────────────────────────────────────────────────
// Precios y reglas que vienen de Supabase (supabase/catalog.sql):
// cajas, distritos, franjas horarias y reglas del calendario.
// Es la ÚNICA fuente de estos números; la función create_order usa las mismas tablas.
// Las cajas se unen con sus datos visuales de src/data/boxes.js por "id".
// ─────────────────────────────────────────────────────────────

const CatalogContext = createContext(null)

const MISSING_ENV = 'Falta conectar Supabase: configura VITE_SUPABASE_URL y VITE_SUPABASE_ANON_KEY en el archivo .env.'
const LOAD_ERROR = 'No pudimos cargar los precios y reglas de entrega. Revisa tu conexión e inténtalo otra vez.'

async function fetchCatalog() {
  const [boxes, districts, slots, rules] = await Promise.all([
    supabase.from('boxes').select('id, name, price, max_items').order('sort_order'),
    supabase.from('districts').select('id, name, fee').order('sort_order'),
    supabase.from('time_slots').select('id, name, time_label, hint, extra').order('sort_order'),
    supabase.from('delivery_rules').select('min_lead_days, max_months_ahead, high_demand_weekdays, high_demand_dates').limit(1).maybeSingle(),
  ])
  const failed = [boxes, districts, slots, rules].find((r) => r.error)
  if (failed) throw failed.error
  if (!rules.data) throw new Error('delivery_rules está vacía')

  return {
    // Solo las cajas que existen en la BD Y tienen dibujo/textos en boxes.js
    boxes: boxes.data
      .map((b) => {
        const visual = BOXES.find((v) => v.id === b.id)
        return visual && { ...visual, name: b.name, price: Number(b.price), maxItems: b.max_items }
      })
      .filter(Boolean),
    districts: districts.data.map((d) => ({ id: d.id, name: d.name, fee: Number(d.fee) })),
    slots: slots.data.map((s) => ({ id: s.id, name: s.name, time: s.time_label, hint: s.hint, extra: Number(s.extra) })),
    rules: {
      minLeadDays: rules.data.min_lead_days,
      maxMonthsAhead: rules.data.max_months_ahead,
      highDemandWeekdays: rules.data.high_demand_weekdays,
      highDemandDates: rules.data.high_demand_dates,
    },
  }
}

export function CatalogProvider({ children }) {
  const [state, setState] = useState({ data: null, loading: isSupabaseConfigured, error: isSupabaseConfigured ? null : MISSING_ENV })
  const [attempt, setAttempt] = useState(0)

  useEffect(() => {
    if (!isSupabaseConfigured) return
    let ignore = false
    fetchCatalog()
      .then((data) => { if (!ignore) setState({ data, loading: false, error: null }) })
      .catch((err) => {
        console.error('[CatalogContext]', err)
        if (!ignore) setState({ data: null, loading: false, error: LOAD_ERROR })
      })
    return () => { ignore = true }
  }, [attempt])

  const retry = useCallback(() => {
    setState((s) => ({ ...s, loading: true, error: null }))
    setAttempt((a) => a + 1)
  }, [])

  const value = useMemo(() => {
    const d = state.data
    return {
      loading: state.loading,
      error: state.error,
      retry,
      boxes: d?.boxes ?? [],
      districts: d?.districts ?? [],
      slots: d?.slots ?? [],
      rules: d?.rules ?? null,
      getBox: (id) => d?.boxes.find((b) => b.id === id) ?? null,
      getDistrict: (id) => d?.districts.find((x) => x.id === id) ?? null,
      getSlot: (id) => d?.slots.find((s) => s.id === id) ?? d?.slots[0] ?? null,
    }
  }, [state, retry])

  return <CatalogContext.Provider value={value}>{children}</CatalogContext.Provider>
}

// eslint-disable-next-line react-refresh/only-export-components
export function useCatalog() {
  const ctx = useContext(CatalogContext)
  if (!ctx) throw new Error('useCatalog debe usarse dentro de <CatalogProvider>')
  return ctx
}
