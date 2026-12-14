// ─────────────────────────────────────────────────────────────
// Datos del Paso 4 "Confirma": horarios, distritos, pagos y reglas de fecha.
// OJO: los costos de envío, los distritos y las reglas del calendario son
// VALORES DE EJEMPLO. Cámbialos aquí cuando estén definidos.
// ─────────────────────────────────────────────────────────────
import { Landmark, Link2, QrCode } from 'lucide-react'

export const TIME_SLOTS = [
  { id: 'matutino', name: 'Matutino Atelier', time: '09:00 – 13:00', hint: 'Hidratación y floración óptima matinal.', extra: 0 },
  { id: 'tarde', name: 'Tarde Dorada', time: '14:00 – 18:30', hint: 'Ideal para veladas y celebraciones en cena.', extra: 0 },
  { id: 'preciso', name: 'Preciso Concierge', time: 'Ventana 30 min', hint: 'Sincronización milimétrica vía WhatsApp.', extra: 15 },
]

export const DISTRICTS = [
  { id: 'san-isidro', name: 'San Isidro', fee: 20 },
  { id: 'miraflores', name: 'Miraflores', fee: 20 },
  { id: 'san-borja', name: 'San Borja', fee: 20 },
  { id: 'surco', name: 'Santiago de Surco', fee: 25 },
  { id: 'barranco', name: 'Barranco', fee: 25 },
  { id: 'la-molina', name: 'La Molina', fee: 30 },
  { id: 'magdalena', name: 'Magdalena del Mar', fee: 22 },
  { id: 'jesus-maria', name: 'Jesús María', fee: 22 },
  { id: 'lince', name: 'Lince', fee: 22 },
  { id: 'pueblo-libre', name: 'Pueblo Libre', fee: 22 },
]

export const PAYMENT_METHODS = [
  { id: 'yape', name: 'Yape / Plin', icon: QrCode, text: 'Billeteras móviles peruanas con acreditación instantánea.', note: 'Sin comisión extra' },
  { id: 'transferencia', name: 'Transferencia', icon: Landmark, text: 'BCP, BBVA o Interbank. Acreditación vía constancia digital.', note: 'Directo a cuentas del atelier' },
  { id: 'link', name: 'Link de Pago', icon: Link2, text: 'Tarjeta Visa o Mastercard por link seguro Niubiz / Izipay.', note: 'Enlace generado en WhatsApp' },
]

export const MIN_LEAD_DAYS = 1 // con cuántos días de anticipación se puede pedir
export const MAX_MONTHS_AHEAD = 3 // hasta cuántos meses hacia adelante

// recipient: null = aún no lo editó, se usa el "Para" de la carta
export const INITIAL_DELIVERY = {
  date: null, slot: 'matutino', recipient: null, phone: '', address: '', district: '', reference: '',
  surprise: true, invoice: false, ruc: '', businessName: '', payment: 'yape',
}

export const getSlot = (id) => TIME_SLOTS.find((s) => s.id === id) ?? TIME_SLOTS[0]
export const getDistrict = (id) => DISTRICTS.find((d) => d.id === id) ?? null

// ── Fechas: se guardan como "AAAA-MM-DD" en hora local ──
export const toISO = (d) =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`

export function dateLimits(now = new Date()) {
  const min = new Date(now.getFullYear(), now.getMonth(), now.getDate() + MIN_LEAD_DAYS)
  // día 0 del mes siguiente = último día del mes
  const max = new Date(now.getFullYear(), now.getMonth() + MAX_MONTHS_AHEAD + 1, 0)
  return { min, max }
}

export const isDateAvailable = (iso) => {
  const { min, max } = dateLimits()
  return Boolean(iso) && iso >= toISO(min) && iso <= toISO(max)
}

// Domingos, 24 de diciembre y 14 de febrero
export const isHighDemand = (d) =>
  d.getDay() === 0 || (d.getMonth() === 11 && d.getDate() === 24) || (d.getMonth() === 1 && d.getDate() === 14)

export function formatLongDate(iso) {
  const [y, m, d] = iso.split('-').map(Number)
  const text = new Intl.DateTimeFormat('es-PE', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }).format(new Date(y, m - 1, d))
  return text.charAt(0).toUpperCase() + text.slice(1)
}

// Devuelve { campo: mensaje } con lo que falta. Objeto vacío = todo listo.
export function validateDelivery(delivery, recipient) {
  const e = {}
  if (!isDateAvailable(delivery.date)) e.date = 'Elige una fecha de entrega.'
  if (recipient.trim().length < 2) e.recipient = 'Indica quién recibe.'
  if (!/^9\d{8}$/.test(delivery.phone)) e.phone = 'Celular de 9 dígitos que empiece con 9.'
  if (delivery.address.trim().length < 5) e.address = 'Escribe la dirección completa.'
  if (!getDistrict(delivery.district)) e.district = 'Elige un distrito.'
  if (delivery.invoice && !/^(10|20)\d{9}$/.test(delivery.ruc)) e.ruc = 'RUC de 11 dígitos (empieza con 10 o 20).'
  if (delivery.invoice && delivery.businessName.trim().length < 3) e.businessName = 'Escribe la razón social.'
  return e
}
