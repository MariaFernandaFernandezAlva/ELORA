import { createContext, useCallback, useContext, useEffect, useMemo, useReducer } from 'react'
import { BOXES, STEPS, getColor, getDesign } from '../data/boxes.js'
import { useCatalog } from './CatalogContext.jsx'
import { countSlots } from '../utils/cofre.js'
import { INITIAL_CARD, isCardComplete } from '../data/card.js'
import { INITIAL_DELIVERY } from '../data/delivery.js'

// ─────────────────────────────────────────────────────────────
// Estado del regalo que se está armando, compartido por los 4 pasos.
// Usamos useReducer (en vez de varios useState) porque cada acción
// cambia varias cosas a la vez y así toda la lógica queda en un solo lugar.
// ─────────────────────────────────────────────────────────────

const GiftBuilderContext = createContext(null)

// sessionStorage = memoria del navegador que dura mientras la pestaña esté abierta.
const STORAGE_KEY = 'elora-gift-draft'

// Estado inicial:
// - step:   índice del paso actual (0 = "Elige tu caja")
// - boxId:  caja seleccionada. Arranca en la "más elegida".
// - custom: color y exterior elegidos EN CADA tarjeta.
// - items:  productos del cofre EN EL ORDEN en que se eligieron: [{ product, qty }]
// - card:   la carta del paso 3 (motivo, caligrafía, sello, nombres y mensaje).
// - delivery: entrega y pago del paso 4 (fecha, franja, dirección, etc.).
// - notice: aviso flotante del momento ({ kind, at, ... }) o null. No se guarda en sessionStorage.
// - orderKey: clave única del intento de pedido. Si el envío se repite (doble clic, reintento)
//   la base de datos devuelve el MISMO pedido en vez de crear otro. Se renueva si el borrador cambia.
// - sealing: true mientras se muestra la pantalla de "armado del pedido". No se guarda.
const INITIAL = {
  step: 0,
  boxId: BOXES.find((b) => b.featured)?.id ?? null,
  custom: Object.fromEntries(BOXES.map((b) => [b.id, { ...b.defaults }])),
  items: [],
  card: INITIAL_CARD,
  delivery: INITIAL_DELIVERY,
  notice: null,
  orderKey: null,
  sealing: false,
}

// Guardamos una "foto" del producto con solo lo que el cofre necesita para dibujarse.
// El precio aquí es solo para mostrar: en el paso 4 la base de datos recalcula todo.
const snapshot = (p) => ({
  id: p.id,
  name: p.name,
  subtitle: p.subtitle,
  category: p.category,
  price: Number(p.price),
  image_url: p.image_url ?? null,
})

// "at" (la hora) hace que dos avisos iguales seguidos cuenten como avisos distintos,
// así el temporizador del aviso se reinicia si el usuario repite la acción.
const makeNotice = (kind, at, extra = {}) => ({ kind, at, ...extra })

// Acciones que cambian lo que se va a pedir: invalidan la clave de idempotencia
const EDITS = new Set(['select', 'customize', 'addItem', 'removeOne', 'setCard', 'setDelivery'])

function reducer(state, action) {
  const next = baseReducer(state, action)
  return EDITS.has(action.type) && next !== state && next.orderKey ? { ...next, orderKey: null } : next
}

// Las acciones que consultan cajas reciben "boxes" (precios y capacidad vienen de Supabase)
const findBox = (boxes, id) => boxes.find((b) => b.id === id) ?? null

function baseReducer(state, action) {
  // Ranuras ocupadas ahora mismo; varias acciones la necesitan
  const slots = countSlots(state.items)

  switch (action.type) {
    case 'select': {
      const box = findBox(action.boxes, action.boxId)
      if (!box) return state
      // Regla del cambio de tamaño: no se puede elegir una caja donde no entra lo que ya hay
      if (box.maxItems < slots) {
        return { ...state, notice: makeNotice('box-too-small', action.at, { slots, max: box.maxItems }) }
      }
      return { ...state, boxId: box.id }
    }

    case 'customize': {
      const box = findBox(action.boxes, action.boxId)
      if (!box) return state
      // Puede cambiar el color de cualquier tarjeta, pero solo la selecciona si cabe
      const fits = box.maxItems >= slots
      return {
        ...state,
        boxId: fits ? box.id : state.boxId,
        custom: {
          ...state.custom,
          [box.id]: { ...state.custom[box.id], ...action.patch },
        },
      }
    }

    case 'addItem': {
      const box = findBox(action.boxes, state.boxId)
      // Cofre lleno: no agregamos y avisamos
      if (!box || slots >= box.maxItems) {
        return { ...state, notice: makeNotice('box-full', action.at) }
      }
      const exists = state.items.some((it) => it.product.id === action.product.id)
      const items = exists
        // Ya estaba: sube su cantidad y CONSERVA su posición en el orden
        ? state.items.map((it) => (it.product.id === action.product.id ? { ...it, qty: it.qty + 1 } : it))
        // Es nuevo: va al final, así el orden refleja cómo se fue eligiendo
        : [...state.items, { product: snapshot(action.product), qty: 1 }]
      return { ...state, items }
    }

    case 'removeOne': {
      const items = state.items
        .map((it) => (it.product.id === action.productId ? { ...it, qty: it.qty - 1 } : it))
        .filter((it) => it.qty > 0) // si llegó a 0, sale del cofre
      return { ...state, items }
    }

    // patch trae solo lo que cambió, ej. { motive: 'gratitud' } o { to: 'Ana' }
    case 'setCard':
      return { ...state, card: { ...state.card, ...action.patch }, notice: null }

    case 'setDelivery':
      return { ...state, delivery: { ...state.delivery, ...action.patch }, notice: null }

    case 'notify':
      return { ...state, notice: makeNotice(action.kind, action.at) }

    case 'goTo': {
      // Math.min/max evita pasos fuera de rango (menor a 0 o mayor a 3)
      const target = Math.max(0, Math.min(STEPS.length - 1, action.step))
      if (target === state.step) return state

      // Volver al paso 1 con productos solo se permite desde "Cambiar tamaño" (force)
      if (target === 0 && slots > 0 && !action.force) {
        return { ...state, notice: makeNotice('use-resize', action.at) }
      }
      // No se puede avanzar a Personaliza/Confirma con el cofre vacío
      if (target >= 2 && slots === 0) {
        return { ...state, notice: makeNotice('need-items', action.at) }
      }
      // No se puede pasar a Confirma sin los datos obligatorios de la carta
      if (target === 3 && !isCardComplete(state.card)) {
        return { ...state, notice: makeNotice('need-card', action.at) }
      }
      return { ...state, step: target, notice: null }
    }

    case 'dismissNotice':
      return { ...state, notice: null }

    // Pasa a la pantalla de armado. La clave se crea una sola vez por intento (la manda el handler: el reducer es puro)
    case 'startSealing':
      return { ...state, sealing: true, notice: null, orderKey: state.orderKey ?? action.key }

    case 'cancelSealing':
      return { ...state, sealing: false }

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
    // Solo aceptamos ítems con la forma correcta (protege contra borradores viejos o editados a mano)
    const items = Array.isArray(saved.items)
      ? saved.items.filter((it) => it?.product?.id && Number.isInteger(it.qty) && it.qty > 0)
      : []
    return {
      ...INITIAL,
      ...saved,
      boxId: BOXES.some((b) => b.id === saved.boxId) ? saved.boxId : INITIAL.boxId,
      custom: { ...INITIAL.custom, ...saved.custom },
      items,
      card: { ...INITIAL.card, ...saved.card },
      delivery: { ...INITIAL.delivery, ...saved.delivery },
      notice: null,
      sealing: false,
      orderKey: typeof saved.orderKey === 'string' ? saved.orderKey : null,
    }
  } catch {
    return INITIAL
  }
}

export function GiftBuilderProvider({ children }) {
  const [state, dispatch] = useReducer(reducer, undefined, loadDraft)
  const { boxes } = useCatalog()

  // Guardamos el borrador sin el aviso (un aviso no debe reaparecer al recargar)
  useEffect(() => {
    try {
      sessionStorage.setItem(STORAGE_KEY, JSON.stringify({ ...state, notice: null, sealing: false }))
    } catch { /* almacenamiento bloqueado */ }
  }, [state])

  // Date.now() se calcula AQUÍ y no en el reducer: el reducer debe ser "puro"
  // (mismo estado + misma acción = mismo resultado, sin leer la hora ni nada externo).
  const selectBox = useCallback((boxId) => dispatch({ type: 'select', boxId, boxes, at: Date.now() }), [boxes])
  const customize = useCallback((boxId, patch) => dispatch({ type: 'customize', boxId, patch, boxes }), [boxes])
  const goTo = useCallback((step) => dispatch({ type: 'goTo', step, at: Date.now() }), [])
  const startResize = useCallback(() => dispatch({ type: 'goTo', step: 0, force: true, at: Date.now() }), [])
  const addItem = useCallback((product) => dispatch({ type: 'addItem', product, boxes, at: Date.now() }), [boxes])
  const removeOne = useCallback((productId) => dispatch({ type: 'removeOne', productId }), [])
  const setCard = useCallback((patch) => dispatch({ type: 'setCard', patch }), [])
  const setDelivery = useCallback((patch) => dispatch({ type: 'setDelivery', patch }), [])
  const notify = useCallback((kind) => dispatch({ type: 'notify', kind, at: Date.now() }), [])
  const dismissNotice = useCallback(() => dispatch({ type: 'dismissNotice' }), [])
  const reset = useCallback(() => dispatch({ type: 'reset' }), [])
  const startSealing = useCallback(() => dispatch({ type: 'startSealing', key: crypto.randomUUID() }), [])
  const cancelSealing = useCallback(() => dispatch({ type: 'cancelSealing' }), [])

  // ¿Esta caja puede contener lo que ya hay en el cofre? (el paso 1 lo usa para bloquear tarjetas)
  const canUseBox = useCallback(
    (boxId) => (findBox(boxes, boxId)?.maxItems ?? 0) >= countSlots(state.items),
    [boxes, state.items]
  )

  // Objetos completos de lo que eligió el usuario
  const selection = useMemo(() => {
    // Si la caja guardada en el borrador ya no existe en el catálogo, usamos la primera disponible
    const box = findBox(boxes, state.boxId) ?? boxes[0]
    if (!box) return null
    const c = state.custom[box.id]
    return { box, color: getColor(c.color), design: getDesign(c.design) }
  }, [boxes, state.boxId, state.custom])

  // Números del cofre que muestran el visualizador, la boleta y la barra flotante
  const summary = useMemo(() => {
    const slots = countSlots(state.items)
    const capacity = selection?.box.maxItems ?? 0
    const itemsTotal = state.items.reduce((sum, it) => sum + it.product.price * it.qty, 0)
    return {
      slots,                                    // ranuras ocupadas
      capacity,                                 // ranuras totales de la caja
      free: Math.max(0, capacity - slots),      // ranuras libres
      itemsTotal,                               // suma de productos
      total: (selection?.box.price ?? 0) + itemsTotal, // estimado (el real lo calcula la BD)
    }
  }, [state.items, selection])

  const value = useMemo(
    () => ({
      ...state,
      boxId: selection?.box.id ?? state.boxId,
      selection,
      summary,
      selectBox,
      customize,
      goTo,
      next: () => goTo(state.step + 1),
      back: () => goTo(state.step - 1),
      startResize,
      addItem,
      removeOne,
      setCard,
      setDelivery,
      notify,
      canUseBox,
      dismissNotice,
      startSealing,
      cancelSealing,
      reset,
    }),
    [state, selection, summary, selectBox, customize, goTo, startResize, addItem, removeOne, setCard, setDelivery, notify, canUseBox, dismissNotice, startSealing, cancelSealing, reset]
  )

  return <GiftBuilderContext.Provider value={value}>{children}</GiftBuilderContext.Provider>
}

// eslint-disable-next-line react-refresh/only-export-components
export function useGiftBuilder() {
  const ctx = useContext(GiftBuilderContext)
  if (!ctx) throw new Error('useGiftBuilder debe usarse dentro de <GiftBuilderProvider>')
  return ctx
}