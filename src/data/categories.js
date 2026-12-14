// ─────────────────────────────────────────────────────────────
// Filtros del Paso 2 "Añadir productos".
// El "id" debe coincidir EXACTAMENTE con los valores permitidos en la
// columna products.category de Supabase (ver supabase/products.sql).
// "todos" no existe en la base de datos: es solo para mostrar todo.
// ─────────────────────────────────────────────────────────────

export const CATEGORIES = [
  { id: 'todos', label: 'Todos' },
  { id: 'flores', label: 'Flores' },
  { id: 'chocolates', label: 'Chocolates' },
  { id: 'velas', label: 'Velas' },
  { id: 'vino', label: 'Vinos' },
  { id: 'accesorios', label: 'Accesorios' },
]