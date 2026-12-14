import { useMemo, useRef, useState } from 'react'
import { useGiftBuilder } from '../../context/GiftBuilderContext.jsx'
import { useProducts } from '../../hooks/useProducts.js'
import { CATEGORIES } from '../../data/categories.js'
import ProductCard from './products/ProductCard.jsx'
import BoxVisualizer from './products/BoxVisualizer.jsx'
import GiftReceipt from './products/GiftReceipt.jsx'
import ItemsBar from './products/ItemsBar.jsx'
import Pagination from './products/Pagination.jsx'
import { InfoIcon } from './products/icons.jsx'

const PAGE_SIZE = 6 // productos por página (3 filas de 2 tarjetas)

// Paso 2 "Añadir productos": catálogo a la izquierda, cofre + boleta a la derecha.
export default function ProductStep() {
  const { products, loading, error, retry } = useProducts()
  const { items, summary, addItem, removeOne } = useGiftBuilder()
  const [category, setCategory] = useState('todos')
  const [page, setPage] = useState(1)
  // Referencia al inicio del catálogo, para subir hasta ahí al cambiar de página
  const catalogRef = useRef(null)

  // Cuántos productos hay por categoría (para mostrar "Flores (3)")
  const counts = useMemo(() => {
    const c = { todos: products.length }
    for (const p of products) c[p.category] = (c[p.category] ?? 0) + 1
    return c
  }, [products])

  // Filtramos en el navegador: son pocos productos y así cambiar de filtro es instantáneo
  const visible = useMemo(
    () => (category === 'todos' ? products : products.filter((p) => p.category === category)),
    [products, category]
  )

  // Paginación:
  // - totalPages: al menos 1, aunque no haya productos
  // - safePage: si el catálogo cambia y la página ya no existe, usamos la última válida
  // - pageItems: solo los 6 productos de la página actual
  const totalPages = Math.max(1, Math.ceil(visible.length / PAGE_SIZE))
  const safePage = Math.min(page, totalPages)
  const start = (safePage - 1) * PAGE_SIZE
  const pageItems = visible.slice(start, start + PAGE_SIZE)

  // Map id → { qty, order } para que cada tarjeta sepa si está en el cofre y en qué orden
  const inBoxById = useMemo(
    () => new Map(items.map((it, i) => [it.product.id, { qty: it.qty, order: i + 1 }])),
    [items]
  )

  const canAdd = summary.slots < summary.capacity

  // Cambiar de filtro siempre vuelve a la página 1
  // (la página 3 de "Todos" no existe en "Velas", que tiene 3 productos)
  const changeCategory = (id) => {
    setCategory(id)
    setPage(1)
  }

  // Al cambiar de página subimos al inicio del catálogo; si no, el usuario
  // se quedaría mirando el final de la página nueva
  const changePage = (n) => {
    setPage(n)
    catalogRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' })
  }

  return (
    <section>
      <header className="max-w-2xl">
        <p className="eyebrow flex items-center gap-3"><span className="h-px w-8 bg-tertiary" /> Paso 2 · Añadir productos</p>
        <h1 className="mt-4 text-4xl leading-[1.12] text-ink sm:text-5xl">Llena tu cofre</h1>
        <p className="mt-4 text-base leading-relaxed text-muted">
          Elige las piezas que irán dentro. Cada producto ocupa una ranura y puedes repetirlo las veces que quieras, mientras haya espacio.
        </p>
      </header>

      {/* Filtros */}
      <div
        ref={catalogRef}
        className="mt-8 flex flex-wrap scroll-mt-28 gap-2 overflow-x-auto pb-2 scrollbar-none"
        role="group"
        aria-label="Filtrar por categoría"
      >
        {CATEGORIES.map((c) => {
          const active = c.id === category
          return (
            <button
              key={c.id}
              type="button"
              aria-pressed={active}
              onClick={() => changeCategory(c.id)}
              className={`shrink-0 rounded-full px-4 py-2 text-xs font-semibold transition ${
                active ? 'bg-primary text-white shadow-md shadow-primary/20' : 'bg-sand text-ink/70 hover:bg-blush hover:text-primary'
              }`}
            >
              {c.label}
              {!loading && !error && (
                <span className={`ml-1.5 ${active ? 'text-white/70' : 'text-muted'}`}>({counts[c.id] ?? 0})</span>
              )}
            </button>
          )
        })}
      </div>

      <div className="mt-6 flex flex-col-reverse gap-8 lg:grid lg:grid-cols-[minmax(0,1fr)_380px] lg:items-start">
        {/* Columna izquierda: catálogo */}
        <div className="w-full min-w-0">
          {error ? (
            <div className="card flex flex-col items-start gap-4 p-6">
              <p className="text-sm text-muted">{error}</p>
              <button type="button" onClick={retry} className="btn-primary">Reintentar</button>
            </div>
          ) : loading ? (
            <div className="grid gap-5 sm:grid-cols-2" aria-busy="true" aria-label="Cargando productos">
              {Array.from({ length: 4 }, (_, i) => (
                <div key={i} className="card animate-pulse p-3">
                  <div className="aspect-4/3 rounded-xl bg-sand" />
                  <div className="mt-4 h-3 w-1/3 rounded bg-sand" />
                  <div className="mt-3 h-5 w-3/4 rounded bg-sand" />
                  <div className="mt-3 h-12 rounded bg-sand" />
                </div>
              ))}
            </div>
          ) : visible.length === 0 ? (
            <p className="card p-6 text-sm text-muted">No hay productos en esta categoría por ahora.</p>
          ) : (
            <>
              {/* key: al cambiar de página o filtro, la grilla entra de nuevo con fade-up */}
              <div key={`${category}-${safePage}`} className="grid gap-5 animate-fade-up sm:grid-cols-2">
                {pageItems.map((p) => (
                  <ProductCard
                    key={p.id}
                    product={p}
                    inBox={inBoxById.get(p.id)}
                    canAdd={canAdd}
                    onAdd={() => addItem(p)}
                    onRemove={() => removeOne(p.id)}
                  />
                ))}
              </div>

              <div className="mt-8 flex flex-col items-center gap-3">
                <Pagination page={safePage} totalPages={totalPages} onChange={changePage} />
                <p className="text-xs text-muted">
                  Mostrando {start + 1}–{start + pageItems.length} de {visible.length} productos
                </p>
              </div>
            </>
          )}
        </div>

        {/* Columna derecha: cofre, boleta y sugerencia */}
        <aside className="space-y-5">
          <BoxVisualizer />
          <GiftReceipt />
          <SpaceTip items={items} free={summary.free} />
        </aside>
      </div>

      <ItemsBar nextLabel="Continuar al paso 3: Personaliza tu carta" />
    </section>
  )
}

// Sugerencia según el espacio libre y las categorías que aún no tiene el cofre
function SpaceTip({ items, free }) {
  const present = new Set(items.map((it) => it.product.category))
  const missing = CATEGORIES.find((c) => c.id !== 'todos' && !present.has(c.id))

  let text
  if (free === 0) {
    text = 'Tu cofre está completo. Ya puedes pasar a personalizar tu carta.'
  } else {
    text = free === 1 ? 'Te queda 1 ranura libre.' : `Te quedan ${free} ranuras libres.`
    if (missing && items.length > 0) text += ` ¿Qué tal sumar algo de ${missing.label.toLowerCase()}? Le da equilibrio al regalo.`
  }

  return (
    <p className="flex gap-3 rounded-2xl bg-sand p-4 text-[13px] leading-relaxed text-muted">
      <InfoIcon className="mt-0.5 h-4 w-4 shrink-0 text-tertiary" />
      {text}
    </p>
  )
}