import { supabase } from './supabase.js'

// ─────────────────────────────────────────────────────────────
// Pedidos en Supabase (ver supabase/orders.sql).
// El navegador solo manda IDs y datos; los precios y el total los calcula la base de datos.
// ─────────────────────────────────────────────────────────────

// Los mensajes de la base de datos que empiezan con "ELORA:" están pensados para el cliente
function friendlyError(error) {
  const msg = error?.message ?? ''
  if (msg.startsWith('ELORA:')) return new Error(msg.replace(/^ELORA:\s*/, ''))
  console.error('[orders]', error)
  return new Error('No pudimos guardar tu pedido. Revisa tu conexión e inténtalo otra vez.')
}

// Guarda el pedido y devuelve su id. Repetir la misma idempotencyKey devuelve el mismo pedido.
export async function createOrder({ idempotencyKey, boxId, color, design, items, card, delivery, recipient }) {
  const { data, error } = await supabase.rpc('create_order', {
    payload: {
      idempotency_key: idempotencyKey,
      box_id: boxId,
      box_color: color,
      box_design: design,
      items: items.map((it) => ({ product_id: it.product.id, qty: it.qty })),
      card: { motive: card.motive, script: card.script, seal: card.seal, to: card.to, from: card.from, message: card.message },
      delivery: {
        date: delivery.date,
        slot: delivery.slot,
        recipient,
        phone: delivery.phone,
        address: delivery.address,
        district: delivery.district,
        reference: delivery.reference,
        surprise: delivery.surprise,
        invoice: delivery.invoice,
        ruc: delivery.ruc,
        business_name: delivery.businessName,
        payment: delivery.payment,
      },
    },
  })
  if (error) throw friendlyError(error)
  return data // uuid del pedido
}

// Pedido completo con sus productos (RLS: solo devuelve pedidos del usuario que inició sesión)
export async function fetchOrder(id) {
  const { data, error } = await supabase
    .from('orders')
    .select('*, order_items(*)')
    .eq('id', id)
    .maybeSingle()
  if (error) throw friendlyError(error)
  if (!data) return null
  return {
    ...data,
    order_items: [...data.order_items].sort((a, b) => a.position - b.position),
  }
}

// El cliente abrió WhatsApp: el pedido pasa de "borrador" a "enviado"
export async function markOrderSent(id) {
  const { error } = await supabase.rpc('mark_order_sent', { p_order_id: id })
  if (error) throw friendlyError(error)
}
