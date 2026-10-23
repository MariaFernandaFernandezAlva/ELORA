import { useCallback, useMemo, useState } from 'react'
import { useGiftBuilder } from '../../../context/GiftBuilderContext.jsx'
import { formatPrice } from '../../../data/boxes.js'
import { expandUnits } from '../../../utils/cofre.js'
import ProductImage from './ProductImage.jsx'
import ResizeModal from './ResizeModal.jsx'
import { PlusIcon, ResizeIcon, XIcon } from './icons.jsx'

// Vista desde arriba del cofre: una ranura por unidad, numeradas en el orden de elección.
// La forma de la cuadrícula sale de box.layout (en boxes.js):
// - cols: columnas
// - hero: [columnas, filas] que ocupa la ranura #1 (la pieza protagonista)
export default function BoxVisualizer() {
  const { selection, items, summary, removeOne } = useGiftBuilder()
  const [askResize, setAskResize] = useState(false)
  const closeModal = useCallback(() => setAskResize(false), [])

  const { box, color, design } = selection
  const { cols, hero } = box.layout

  // Una posición por cada ranura de la caja: con producto o null (vacía)
  const slots = useMemo(() => {
    const units = expandUnits(items)
    return Array.from({ length: box.maxItems }, (_, i) => units[i] ?? null)
  }, [items, box.maxItems])

  return (
    <section className="card p-5">
      <header className="flex items-start justify-between gap-3">
        <div>
          <p className="eyebrow">Tu cofre</p>
          <h2 className="mt-1 text-xl text-ink">{box.name}</h2>
          <span className="mt-2 inline-block rounded-full bg-sand px-2.5 py-1 text-[11px] font-medium text-muted">
            {box.dimensions}
          </span>
        </div>
        <button
          type="button"
          onClick={() => setAskResize(true)}
          className="inline-flex shrink-0 items-center gap-1.5 rounded-full border border-primary/15 px-3 py-2 text-[11px] font-semibold uppercase tracking-widest text-primary transition hover:bg-blush"
        >
          <ResizeIcon className="h-3.5 w-3.5" />
          Cambiar tamaño
        </button>
      </header>

      {/* Bandeja teñida con el color elegido en el paso 1 (color-mix lo aclara para que se lea) */}
      <div
        className="mt-5 rounded-2xl p-3"
        style={{ backgroundColor: `color-mix(in srgb, ${color.hex} 28%, #ffffff)` }}
      >
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2 px-1">
          <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-ink/70">Vista cenital</p>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-white/80 px-2.5 py-1 text-[11px] text-muted">
            <span className="h-2.5 w-2.5 rounded-full ring-1 ring-black/10" style={{ backgroundColor: color.hex }} />
            {color.name} · {design.name}
          </span>
        </div>

        <ol
          className="grid gap-2"
          style={{ gridTemplateColumns: `repeat(${cols}, minmax(0, 1fr))`, gridAutoRows: '7rem' }}
          aria-label={`${summary.slots} de ${summary.capacity} ranuras ocupadas`}
        >
          {slots.map((unit, i) => (
            <li
              key={unit?.key ?? `empty-${i}`}
              style={i === 0 ? { gridColumn: `span ${hero[0]}`, gridRow: `span ${hero[1]}` } : undefined}
            >
              {unit ? (
                <FilledSlot n={i + 1} product={unit.product} big={i === 0} onRemove={() => removeOne(unit.product.id)} />
              ) : (
                <EmptySlot n={i + 1} />
              )}
            </li>
          ))}
        </ol>
      </div>

      <p className="mt-3 text-center text-xs text-muted">
        {summary.slots} de {summary.capacity} ranuras ocupadas
      </p>

      <ResizeModal open={askResize} onClose={closeModal} />
    </section>
  )
}

function FilledSlot({ n, product, big, onRemove }) {
  return (
    <div className="relative flex h-full flex-col overflow-hidden rounded-xl bg-white p-1.5 shadow-sm animate-modal-in">
      <div className="relative min-h-0 flex-1 overflow-hidden rounded-lg">
        <ProductImage product={product} letterClass={big ? 'text-4xl' : 'text-xl'} />
        <span className="absolute top-1 left-1 rounded-full bg-primary px-1.5 py-0.5 text-[9px] font-semibold text-white">
          #{n}
        </span>
      </div>
      <button
        type="button"
        onClick={onRemove}
        aria-label={`Quitar ${product.name} de la ranura ${n}`}
        className="absolute top-2 right-2 flex h-5 w-5 items-center justify-center rounded-full bg-white/95 text-ink shadow transition hover:bg-primary hover:text-white"
      >
        <XIcon className="h-3 w-3" />
      </button>
      <p className="mt-1 truncate text-[10px] font-medium text-ink" title={product.name}>{product.name}</p>
      {big && <p className="text-[11px] font-semibold text-primary">{formatPrice(product.price)}</p>}
    </div>
  )
}

function EmptySlot({ n }) {
  return (
    <div className="flex h-full flex-col items-center justify-center gap-1 rounded-xl border border-dashed border-primary/25 bg-white/40 text-center">
      <PlusIcon className="h-4 w-4 text-tertiary" />
      <p className="text-[10px] font-semibold text-ink/70">Ranura #{n}</p>
      <p className="text-[9px] text-muted">Disponible</p>
    </div>
  )
}