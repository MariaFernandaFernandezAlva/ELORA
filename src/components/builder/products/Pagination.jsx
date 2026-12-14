import { ChevronLeft, ChevronRight } from 'lucide-react'

// Paginación simple: flecha anterior, números de página y flecha siguiente.
// No guarda estado propio: el padre le dice en qué página está y qué hacer al cambiar.
// - page: página actual (empieza en 1)
// - totalPages: cuántas páginas hay
// - onChange(n): se llama con la página nueva
export default function Pagination({ page, totalPages, onChange }) {
  // Con una sola página no tiene sentido mostrar nada
  if (totalPages <= 1) return null

  // [1, 2, 3, ...] un número por página
  const pages = Array.from({ length: totalPages }, (_, i) => i + 1)

  const arrow =
    'flex h-9 w-9 items-center justify-center rounded-full border border-primary/15 text-primary transition hover:bg-blush disabled:pointer-events-none disabled:opacity-30'

  return (
    <nav aria-label="Páginas del catálogo" className="flex items-center justify-center gap-2">
      <button
        type="button"
        onClick={() => onChange(page - 1)}
        disabled={page === 1}
        aria-label="Página anterior"
        className={arrow}
      >
        <ChevronLeft className="size-4" />
      </button>

      {pages.map((n) => {
        const active = n === page
        return (
          <button
            key={n}
            type="button"
            onClick={() => onChange(n)}
            aria-current={active ? 'page' : undefined}   // los lectores de pantalla anuncian "página actual"
            aria-label={`Página ${n}`}
            className={`h-9 min-w-9 rounded-full px-3 text-sm font-semibold transition ${
              active ? 'bg-primary text-white shadow-md shadow-primary/20' : 'text-ink/70 hover:bg-blush hover:text-primary'
            }`}
          >
            {n}
          </button>
        )
      })}

      <button
        type="button"
        onClick={() => onChange(page + 1)}
        disabled={page === totalPages}
        aria-label="Página siguiente"
        className={arrow}
      >
        <ChevronRight className="size-4" />
      </button>
    </nav>
  )
}