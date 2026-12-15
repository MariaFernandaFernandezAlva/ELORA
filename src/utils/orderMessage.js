import { formatPrice, getColor, getDesign } from '../data/boxes.js'
import { getMotive, getScript, getSeal } from '../data/card.js'
import { PAYMENT_METHODS, formatLongDate } from '../data/delivery.js'
import { WHATSAPP_URL } from '../data/content.js'

// Mensaje de WhatsApp con todo el detalle del pedido guardado en la base de datos.
// Usa los datos del PEDIDO (no del borrador), así siempre coincide con lo que se guardó.
// En WhatsApp *texto* se ve en negrita.
export function buildOrderMessage(order) {
  const pay = PAYMENT_METHODS.find((p) => p.id === order.payment_method)
  const pieces = order.order_items.reduce((n, it) => n + it.qty, 0)

  const lines = [
    `Hola ÉLORA, quiero confirmar mi pedido *${order.order_number}*.`,
    '',
    `*Cofre:* ${order.box_name} · ${getColor(order.box_color).name} · ${getDesign(order.box_design).name} — ${formatPrice(Number(order.box_price))}`,
    `*Productos (${pieces}):*`,
    ...order.order_items.map((it) => `• ${it.qty} × ${it.name} — ${formatPrice(Number(it.unit_price) * it.qty)}`),
    '',
    `*Carta (${getMotive(order.card_motive).name}):*`,
    `Para: ${order.card_to} · De: ${order.card_from}`,
    `“${order.card_message}”`,
    `Caligrafía ${getScript(order.card_script).name} · Lacre ${getSeal(order.card_seal).name}`,
    '',
    `*Entrega:* ${formatLongDate(order.delivery_date)}`,
    `Franja: ${order.slot_name} (${order.slot_time})`,
    `Recibe: ${order.recipient} · Tel. ${order.recipient_phone}`,
    `Dirección: ${order.address}, ${order.district_name}`,
    ...(order.reference ? [`Referencia: ${order.reference}`] : []),
    `Protocolo de sorpresa: ${order.surprise ? 'Sí' : 'No'}`,
    ...(order.invoice ? [`Factura con RUC: ${order.ruc} · ${order.business_name}`] : []),
    '',
    `*Pago preferido:* ${pay?.name ?? order.payment_method}`,
    `Envío (${order.district_name}): ${formatPrice(Number(order.shipping_fee))}`,
    ...(Number(order.slot_extra) > 0 ? [`${order.slot_name}: ${formatPrice(Number(order.slot_extra))}`] : []),
    `*Total: ${formatPrice(Number(order.total))}* (incluye IGV)`,
    '',
    `Comprador: ${order.sender_name} · ${order.sender_phone}`,
    'Quedo atento/a para coordinar la disponibilidad y el pago. ¡Gracias!',
  ]

  return lines.join('\n')
}

export const buildWhatsAppUrl = (order) => `${WHATSAPP_URL}?text=${encodeURIComponent(buildOrderMessage(order))}`
