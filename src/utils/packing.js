// ─────────────────────────────────────────────────────────────
// Convierte los productos de un pedido en los dibujos que caen al cofre.
// Los productos reales no tienen dibujo propio, así que se elige uno por categoría
// (y se va rotando para que dos productos de la misma categoría no se vean idénticos).
// Los nombres son claves de ITEM_ART (art/GiftItems.jsx).
// ─────────────────────────────────────────────────────────────

const ART_BY_CATEGORY = {
  flores: ['bouquet', 'vase', 'hydrangea'],
  chocolates: ['truffles', 'gourmet'],
  velas: ['candle'],
  vino: ['wine', 'champagne', 'liquor'],
  accesorios: ['glasses', 'perfume'],
}

// orderItems: [{ name, category, qty }, ...] → una entrada por unidad: [{ art, label }]
export function packingItems(orderItems) {
  const seen = {} // cuántos productos distintos de cada categoría llevamos
  return orderItems.flatMap((it) => {
    const options = ART_BY_CATEGORY[it.category] ?? ['gourmet']
    const art = options[(seen[it.category] = (seen[it.category] ?? -1) + 1) % options.length]
    return Array.from({ length: it.qty }, () => ({ art, label: it.name }))
  })
}
