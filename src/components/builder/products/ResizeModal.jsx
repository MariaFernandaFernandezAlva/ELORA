import { useEffect } from 'react'
import { createPortal } from 'react-dom'
import { useGiftBuilder } from '../../../context/GiftBuilderContext.jsx'
import { useCatalog } from '../../../context/CatalogContext.jsx'
import { formatPrice } from '../../../data/boxes.js'

// Panel que explica las reglas ANTES de volver al paso 1.
// createPortal lo dibuja directo en <body>: el contenedor del paso tiene transform
// (animación fade-up) y eso rompería el position: fixed del fondo oscuro.
export default function ResizeModal({ open, onClose }) {
  const { selection, summary, canUseBox, startResize } = useGiftBuilder()
  const { boxes } = useCatalog()

  // Cerrar con la tecla Escape
  useEffect(() => {
    if (!open) return
    const onKey = (e) => { if (e.key === 'Escape') onClose() }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [open, onClose])

  if (!open) return null

  const n = summary.slots
  const word = (k) => (k === 1 ? 'producto' : 'productos')

  return createPortal(
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-ink/50 backdrop-blur-sm animate-fade-in" onClick={onClose} aria-hidden="true" />

      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="resize-title"
        className="card relative w-full max-w-md p-6 animate-modal-in"
      >
        <p className="eyebrow">Cambiar tamaño</p>
        <h3 id="resize-title" className="mt-2 text-2xl text-ink">Antes de cambiar tu caja</h3>
        <p className="mt-3 text-sm leading-relaxed text-muted">
          {n === 0
            ? 'Tu cofre está vacío, así que puedes elegir cualquier caja.'
            : `Tu cofre tiene ${n} ${word(n)}. En el paso 1 solo podrás quedarte con tu caja actual o pasar a una más grande. Si quieres una caja más pequeña, primero quita productos aquí.`}
        </p>

        {/* Qué cajas quedan disponibles con lo que lleva ahora */}
        <ul className="mt-5 space-y-2">
          {boxes.map((b) => {
            const ok = canUseBox(b.id)
            const current = b.id === selection.box.id
            const extra = n - b.maxItems
            return (
              <li
                key={b.id}
                className={`flex items-center justify-between gap-3 rounded-xl border px-4 py-3 text-sm ${
                  ok ? 'border-primary/15 bg-white' : 'border-transparent bg-sand'
                }`}
              >
                <div>
                  <p className={`font-semibold ${ok ? 'text-ink' : 'text-muted'}`}>
                    {b.name}
                    {current && (
                      <span className="ml-2 rounded-full bg-blush px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-primary">
                        Actual
                      </span>
                    )}
                  </p>
                  <p className="text-xs text-muted">{b.capacityLabel} · {formatPrice(b.price)}</p>
                </div>
                <span className={`shrink-0 text-[11px] font-semibold ${ok ? 'text-primary' : 'text-muted'}`}>
                  {ok ? 'Disponible' : `Quita ${extra} ${word(extra)}`}
                </span>
              </li>
            )
          })}
        </ul>

        <div className="mt-6 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
          <button
            type="button"
            onClick={onClose}
            className="rounded-md px-5 py-3 text-sm font-semibold text-primary transition hover:bg-blush"
          >
            Seguir aquí
          </button>
          <button
            type="button"
            onClick={() => { onClose(); startResize() }}
            className="btn-primary justify-center"
          >
            Ir a elegir tamaño
          </button>
        </div>
      </div>
    </div>,
    document.body
  )
}