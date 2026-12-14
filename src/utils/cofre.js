// ─────────────────────────────────────────────────────────────
// Cálculos pequeños sobre los productos del cofre.
// Viven aparte porque los usan el contexto, el visualizador y la barra flotante.
// "items" tiene esta forma: [{ product: {...}, qty: 2 }, ...]
// ─────────────────────────────────────────────────────────────

// Cuántas ranuras ocupa el cofre: cada unidad ocupa 1 ranura.
// Ej.: 2 trufas + 1 vela = 3 ranuras.
export const countSlots = (items) => items.reduce((sum, it) => sum + it.qty, 0)

// Convierte [{ product, qty: 2 }] en dos "unidades" sueltas, una por ranura.
// El orden se respeta: primero todas las unidades del 1er producto elegido, luego el 2do, etc.
// "key" es único por unidad para que React no confunda las ranuras al redibujar.
export const expandUnits = (items) =>
  items.flatMap((it) =>
    Array.from({ length: it.qty }, (_, k) => ({ product: it.product, key: `${it.product.id}-${k}` }))
  )