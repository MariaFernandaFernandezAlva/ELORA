import { formatPrice } from '../../../data/boxes.js'
import ProductImage from './ProductImage.jsx'
import { MinusIcon, PlusIcon, SlotIcon } from './icons.jsx'

export default function ProductCard({ product, inBox, canAdd, onAdd, onRemove }) {
  const qty = inBox?.qty ?? 0
  const selected = qty > 0
  const fullHint = canAdd ? undefined : 'Tu cofre está completo'

  return (
    <article
      className={`card flex flex-col p-3 transition-colors duration-300 ${
        selected ? 'bg-blush/50 ring-1 ring-secondary/40' : ''
      }`}
    >
      {/* Foto con sus etiquetas encima */}
      <div className="relative aspect-4/3 overflow-hidden rounded-xl">
        <ProductImage product={product} className="transition-transform duration-700 hover:scale-105" />

        {selected && (
          <span className="absolute top-3 left-3 inline-flex items-center gap-1.5 rounded-full bg-primary py-1 pr-2.5 pl-1 text-[10px] font-semibold uppercase tracking-[0.12em] text-white shadow-md animate-modal-in">
            {/* número de orden de elección */}
            <span className="flex h-4 min-w-4 items-center justify-center rounded-full bg-tertiary px-1 text-[9px] text-primary">
              {inBox.order}
            </span>
            En cofre × {qty}
          </span>
        )}

        {product.tag && (
          <span className="absolute right-3 bottom-3 rounded-full bg-white/90 px-2.5 py-1 text-[10px] font-medium text-ink backdrop-blur">
            {product.tag}
          </span>
        )}
      </div>

      {/* Textos */}
      <div className="flex flex-1 flex-col px-1 pt-4">
        <div className="flex items-start justify-between gap-3">
          <p className="eyebrow">{product.subtitle}</p>
          <p className="shrink-0 text-sm font-semibold text-ink">{formatPrice(product.price)}</p>
        </div>
        <h3 className="mt-1.5 text-lg leading-snug text-ink">{product.name}</h3>
        <p className="mt-1.5 line-clamp-3 text-sm leading-relaxed text-muted">{product.description}</p>

        {/* Pie: espacio que ocupa + controles. mt-auto lo empuja al fondo para alinear tarjetas */}
        <div className="mt-auto flex items-center justify-between gap-3 pt-4">
          <span className="inline-flex items-center gap-1.5 text-[11px] font-medium text-muted">
            <SlotIcon className="h-3.5 w-3.5 text-tertiary" />
            1 espacio del cofre
          </span>

          {selected ? (
            <div className="flex items-center gap-1 rounded-full border border-primary/15 bg-white p-1">
              <button
                type="button"
                onClick={onRemove}
                aria-label={`Quitar una unidad de ${product.name}`}
                className="flex h-7 w-7 items-center justify-center rounded-full text-primary transition hover:bg-blush"
              >
                <MinusIcon className="h-3.5 w-3.5" />
              </button>
              <span className="w-6 text-center text-sm font-semibold text-ink" aria-live="polite">{qty}</span>
              <button
                type="button"
                onClick={onAdd}
                aria-disabled={!canAdd}
                title={fullHint}
                aria-label={`Agregar otra unidad de ${product.name}`}
                className={`flex h-7 w-7 items-center justify-center rounded-full text-primary transition hover:bg-blush ${
                  canAdd ? '' : 'cursor-not-allowed opacity-40'
                }`}
              >
                <PlusIcon className="h-3.5 w-3.5" />
              </button>
            </div>
          ) : (
            <button
              type="button"
              onClick={onAdd}
              aria-disabled={!canAdd}
              title={fullHint}
              className={`inline-flex items-center gap-1.5 rounded-full border border-primary/20 px-3.5 py-2 text-xs font-semibold text-primary transition ${
                canAdd ? 'hover:bg-primary hover:text-white' : 'cursor-not-allowed opacity-50'
              }`}
            >
              <PlusIcon className="h-3.5 w-3.5" />
              {canAdd ? 'Agregar al cofre' : 'Cofre lleno'}
            </button>
          )}
        </div>
      </div>
    </article>
  )
}