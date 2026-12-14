import { useCallback, useEffect, useState } from 'react'
import { supabase } from '../lib/supabase.js'

// ─────────────────────────────────────────────────────────────
// Lee el catálogo desde la tabla "products" de Supabase.
// No filtramos is_active aquí: la política RLS "Catálogo público"
// ya devuelve solo los productos activos.
// ─────────────────────────────────────────────────────────────

const COLUMNS = 'id, slug, category, subtitle, name, description, price, image_url, tag'

export function useProducts() {
  // Un solo objeto de estado para que productos, carga y error cambien juntos
  const [state, setState] = useState({ products: [], loading: true, error: null })
  // Cada vez que "attempt" sube, el efecto vuelve a pedir los datos (botón Reintentar)
  const [attempt, setAttempt] = useState(0)

  useEffect(() => {
    // Si el componente se desmonta antes de que llegue la respuesta,
    // "ignore" evita actualizar un estado que ya no existe
    let ignore = false

    async function load() {
      try {
        const { data, error } = await supabase
          .from('products')
          .select(COLUMNS)
          .order('sort_order', { ascending: true })

        if (ignore) return
        if (error) throw error

        // Number(): el precio llega de una columna numeric; lo aseguramos como número para sumar
        setState({ products: data.map((p) => ({ ...p, price: Number(p.price) })), loading: false, error: null })
      } catch (err) {
        if (ignore) return
        console.error('[useProducts]', err)
        setState({ products: [], loading: false, error: 'No pudimos cargar el catálogo. Revisa tu conexión e inténtalo otra vez.' })
      }
    }

    load()
    return () => { ignore = true }
  }, [attempt])

  // Ponemos "cargando" aquí (y no dentro del efecto) para no disparar un render extra
  const retry = useCallback(() => {
    setState((s) => ({ ...s, loading: true, error: null }))
    setAttempt((a) => a + 1)
  }, [])

  return { ...state, retry }
}