// ─────────────────────────────────────────────────────────────
// Datos del Paso 4 "Confirma".
// Los DISTRITOS (envío), las FRANJAS (extra) y las REGLAS DEL CALENDARIO
// (anticipación, meses, "Alta demanda") ya NO están aquí: viven en Supabase
// (supabase/catalog.sql) y se leen con useCatalog(). Así hay una sola fuente
// y el total que ve el cliente es el mismo que calcula la base de datos.
// ─────────────────────────────────────────────────────────────
import { Landmark, Link2, QrCode } from 'lucide-react'

export const PAYMENT_METHODS = [
  { id: 'yape', name: 'Yape / Plin', icon: QrCode, text: 'Billeteras móviles peruanas con acreditación instantánea.', note: 'Sin comisión extra' },
  { id: 'transferencia', name: 'Transferencia', icon: Landmark, text: 'BCP, BBVA o Interbank. Acreditación vía constancia digital.', note: 'Directo a cuentas del atelier' },
  { id: 'link', name: 'Link de Pago', icon: Link2, text: 'Tarjeta Visa o Mastercard por link seguro Niubiz / Izipay.', note: 'Enlace generado en WhatsApp' },
]

// recipient: null = aún no lo editó, se usa el "Para" de la carta
export const INITIAL_DELIVERY = {
  date: null, slot: 'matutino', recipient: null, phone: '', address: '', district: '', reference: '',
  surprise: true, invoice: false, ruc: '', businessName: '', payment: 'yape',
}

// ── Fechas: se guardan como "AAAA-MM-DD" en hora local ──
export const toISO = (d) =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`

// "Hoy" según la hora de Perú (igual que la base de datos), no la del navegador
export function todayInLima(now = new Date()) {
  const [y, m, d] = new Intl.DateTimeFormat('en-CA', { timeZone: 'America/Lima' }).format(now).split('-').map(Number)
  return new Date(y, m - 1, d)
}

// rules = { minLeadDays, maxMonthsAhead, highDemandWeekdays, highDemandDates } (viene de useCatalog)
export function dateLimits(rules, now = new Date()) {
  const today = todayInLima(now)
  const min = new Date(today.getFullYear(), today.getMonth(), today.getDate() + rules.minLeadDays)
  // día 0 del mes siguiente = último día del mes
  const max = new Date(today.getFullYear(), today.getMonth() + rules.maxMonthsAhead + 1, 0)
  return { min, max }
}

export const isDateAvailable = (iso, rules) => {
  const { min, max } = dateLimits(rules)
  return Boolean(iso) && iso >= toISO(min) && iso <= toISO(max)
}

// Días de la semana y fechas fijas (MM-DD) que marca la base de datos
export const isHighDemand = (d, rules) =>
  rules.highDemandWeekdays.includes(d.getDay()) ||
  rules.highDemandDates.includes(toISO(d).slice(5))

export function formatLongDate(iso) {
  const [y, m, d] = iso.split('-').map(Number)
  const text = new Intl.DateTimeFormat('es-PE', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }).format(new Date(y, m - 1, d))
  return text.charAt(0).toUpperCase() + text.slice(1)
}

// Devuelve { campo: mensaje } con lo que falta. Objeto vacío = todo listo.
export function validateDelivery(delivery, recipient, { rules, districts }) {
  const e = {}
  if (!isDateAvailable(delivery.date, rules)) e.date = 'Elige una fecha de entrega.'
  if (recipient.trim().length < 2) e.recipient = 'Indica quién recibe.'
  if (!/^9\d{8}$/.test(delivery.phone)) e.phone = 'Celular de 9 dígitos que empiece con 9.'
  if (delivery.address.trim().length < 5) e.address = 'Escribe la dirección completa.'
  if (!districts.some((d) => d.id === delivery.district)) e.district = 'Elige un distrito.'
  if (delivery.invoice && !/^(10|20)\d{9}$/.test(delivery.ruc)) e.ruc = 'RUC de 11 dígitos (empieza con 10 o 20).'
  if (delivery.invoice && delivery.businessName.trim().length < 3) e.businessName = 'Escribe la razón social.'
  return e
}
