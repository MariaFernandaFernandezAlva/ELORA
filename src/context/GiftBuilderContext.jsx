import { createContext, useCallback, useContext, useEffect, useMemo, useReducer } from 'react'
import { BOXES, STEPS, getBox, getColor, getDesign } from '../data/boxes.js'

// ─────────────────────────────────────────────────────────────
// Estado del regalo que se está armando, compartido por los 4 pasos.
// Usamos useReducer (en vez de varios useState) porque cada acción
// cambia varias cosas a la vez y así toda la lógica queda en un solo lugar.
// ─────────────────────────────────────────────────────────────

const GiftBuilderContext = createContext(null)

// sessionStorage = memoria del navegador que dura mientras la pestaña esté abierta.
// Sirve para que, si el usuario recarga la página, no pierda lo que eligió.
const STORAGE_KEY = 'elora-gift-draft'

// Estado inicial:
// - step: índice del paso actual (0 = "Elige tu caja")
// - boxId: caja seleccionada. Arranca en la "más elegida", como en tu diseño.
// - custom: color y exterior elegidos EN CADA tarjeta (cada caja recuerda los suyos).
const INITIAL = {
  step: 0,
  boxId: BOXES.find((b) => b.featured)?.id ?? null,
  custom: Object.fromEntries(BOXES.map((b) => [b.id, { ...b.defaults }])),
}

// El reducer recibe el estado actual + una acción y devuelve el estado nuevo.
// Nunca modifica el objeto anterior: siempre crea uno nuevo con "...".
function reducer(state, action) {
  switch (action.type) {
    case 'select':
      return { ...state, boxId: action.boxId }

    case 'customize':
      // Cambiar el color/exterior de una tarjeta también la selecciona:
      // si la estás personalizando, lo natural es que sea la que quieres.
      return {
        ...state,
        boxId: action.boxId,
        custom: {
          ...state.custom,
          [action.boxId]: { ...state.custom[action.boxId], ...action.patch },
        },
      }

    case 'goTo':
      // Math.min/max evita pasos fuera de rango (menor a 0 o mayor a 3)
      return { ...state, step: Math.max(0, Math.min(STEPS.length - 1, action.step)) }

    case 'reset':
      return INITIAL

    default:
      return state
  }
}

// Lee el borrador guardado. Si no existe o está dañado, usa el estado inicial.
function loadDraft() {
  try {
    const raw = sessionStorage.getItem(STORAGE_KEY)
    if (!raw) return INITIAL
    const saved = JSON.parse(raw)
    return {
      ...INITIAL,
      ...saved,
      // si una caja guardada ya no existe en boxes.js, la descartamos
      boxId: getBox(saved.boxId) ? saved.boxId : INITIAL.boxId,
      custom: { ...INITIAL.custom, ...saved.custom },
    }
  } catch {
    return INITIAL
  }
}

export function GiftBuilderProvider({ children }) {
  // El tercer argumento (loadDraft) se ejecuta una sola vez para calcular el estado inicial
  const [state, dispatch] = useReducer(reducer, undefined, loadDraft)

  // Cada vez que cambia el estado, lo guardamos
  useEffect(() => {
    try { sessionStorage.setItem(STORAGE_KEY, JSON.stringify(state)) } catch { /* almacenamiento bloqueado */ }
  }, [state])

  // Funciones que usan los componentes. useCallback las mantiene "estables"
  // para que React no vuelva a dibujar hijos sin necesidad.
  const selectBox = useCallback((boxId) => dispatch({ type: 'select', boxId }), [])
  const customize = useCallback((boxId, patch) => dispatch({ type: 'customize', boxId, patch }), [])
  const goTo = useCallback((step) => dispatch({ type: 'goTo', step }), [])
  const reset = useCallback(() => dispatch({ type: 'reset' }), [])

  // "selection" junta los objetos completos (no solo los ids) de lo que eligió el usuario.
  // Los pasos 2, 3 y 4 lo usarán (por ejemplo, maxItems para limitar productos).
  const selection = useMemo(() => {
    const box = getBox(state.boxId)
    if (!box) return null
    const c = state.custom[box.id]
    return { box, color: getColor(c.color), design: getDesign(c.design) }
  }, [state.boxId, state.custom])

  const value = useMemo(
    () => ({
      ...state,
      selection,
      selectBox,
      customize,
      goTo,
      next: () => goTo(state.step + 1),
      back: () => goTo(state.step - 1),
      reset,
    }),
    [state, selection, selectBox, customize, goTo, reset]
  )

  return <GiftBuilderContext.Provider value={value}>{children}</GiftBuilderContext.Provider>
}

// Hook para leer el estado desde cualquier componente del constructor
// eslint-disable-next-line react-refresh/only-export-components
export function useGiftBuilder() {
  const ctx = useContext(GiftBuilderContext)
  if (!ctx) throw new Error('useGiftBuilder debe usarse dentro de <GiftBuilderProvider>')
  return ctx
}
