import { useGiftBuilder } from '../../context/GiftBuilderContext.jsx'
import { InfoIcon } from './products/icons.jsx'

// Aparece en el paso 1 solo cuando el usuario llegó desde "Cambiar tamaño"
// (es decir, cuando el cofre ya tiene productos). Le recuerda la regla y le da la salida.
export default function ResizeBanner() {
  const { summary, selection, goTo } = useGiftBuilder()
  if (summary.slots === 0) return null

  const n = summary.slots
  return (
    <div className="card mb-10 flex flex-col gap-4 border-l-4 border-tertiary p-5 sm:flex-row sm:items-center sm:justify-between">
      <div className="flex gap-3">
        <InfoIcon className="mt-0.5 h-5 w-5 shrink-0 text-tertiary" />
        <div>
          <p className="font-semibold text-ink">Estás cambiando el tamaño de tu cofre</p>
          <p className="mt-1 text-sm leading-relaxed text-muted">
            Llevas {n} {n === 1 ? 'producto' : 'productos'}. Puedes quedarte con tu {selection.box.name} o pasar a una caja más
            grande; las que tienen menos ranuras están bloqueadas.
          </p>
        </div>
      </div>
      <button
        type="button"
        onClick={() => goTo(1)}
        className="shrink-0 rounded-md border border-primary/20 px-5 py-3 text-sm font-semibold text-primary transition hover:bg-blush"
      >
        Volver a mis productos
      </button>
    </div>
  )
}