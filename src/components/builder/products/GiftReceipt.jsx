import { useGiftBuilder } from '../../../context/GiftBuilderContext.jsx'
import { formatPrice } from '../../../data/boxes.js'
import { ReceiptIcon } from './icons.jsx'

// Boleta de cómo va el cofre. Es solo informativa:
// el total REAL lo calcula la base de datos al crear el pedido en el paso 4.
export default function GiftReceipt() {
  const { selection, items, summary } = useGiftBuilder()
  const { box, color } = selection

  return (
    <section className="card p-5">
      <header className="flex items-start justify-between gap-3">
        <div>
          <p className="eyebrow">Tu boleta</p>
          <p className="mt-1 text-xs text-muted">Lo que llevas hasta ahora</p>
        </div>
        <ReceiptIcon className="h-5 w-5 text-tertiary" />
      </header>

      {/* La caja */}
      <div className="mt-4 flex items-baseline justify-between gap-3 text-sm">
        <p className="font-semibold text-ink">
          Cofre {box.name} <span className="font-normal text-muted">· {color.name}</span>
        </p>
        <p className="shrink-0 font-semibold text-ink">{formatPrice(box.price)}</p>
      </div>

      {/* Los productos, en el orden en que se eligieron */}
      {items.length > 0 ? (
        <ul className="mt-2 space-y-1.5 border-l border-secondary/40 pl-3">
          {items.map(({ product, qty }) => (
            <li key={product.id} className="flex items-baseline justify-between gap-3 text-[13px]">
              <span className="text-ink/80">
                {product.name} <span className="text-muted">× {qty}</span>
              </span>
              <span className="shrink-0 text-ink/80">{formatPrice(product.price * qty)}</span>
            </li>
          ))}
        </ul>
      ) : (
        <p className="mt-2 text-[13px] italic text-muted">Aún no agregas productos.</p>
      )}

      <div className="mt-4 space-y-1.5 border-t border-dashed border-primary/15 pt-3 text-[13px] text-muted">
        <div className="flex justify-between gap-3">
          <span>Subtotal productos ({summary.slots} {summary.slots === 1 ? 'ítem' : 'ítems'})</span>
          <span>{formatPrice(summary.itemsTotal)}</span>
        </div>
        <div className="flex justify-between gap-3">
          <span>Acondicionamiento y tarjeta</span>
          <span>Incluido</span>
        </div>
      </div>

      <div className="mt-4 flex items-end justify-between gap-3 border-t border-primary/10 pt-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.14em] text-ink">Total estimado</p>
          <p className="text-[11px] text-muted">El monto final se confirma en el paso 4</p>
        </div>
        <p className="font-display text-2xl text-primary">{formatPrice(summary.total)}</p>
      </div>
    </section>
  )
}