import { ArrowRight } from 'lucide-react'
import BoxIllustration from './art/BoxIllustration.jsx'
import { formatPrice } from '../../data/boxes.js'

// Barra "pegajosa" (sticky) al pie del paso: resume la caja elegida y lleva al paso 2.
// sticky + bottom-4 = se queda flotando abajo mientras haces scroll por las tarjetas,
// pero no se sale de la sección (a diferencia de "fixed").
export default function SelectionBar({ selection, onContinue }) {
  return (
    <div className="sticky bottom-4 z-20 mt-10">
      <div className="flex flex-col gap-4 rounded-2xl border border-secondary/20 bg-white/95 px-5 py-3.5 shadow-[0_12px_40px_rgba(74,30,45,0.12)] backdrop-blur sm:flex-row sm:items-center sm:justify-between">
        {selection ? (
          <div className="flex min-w-0 items-center gap-3">
            {/* miniatura con el color/exterior actual */}
            <BoxIllustration shape={selection.box.shape} color={selection.color.hex} design={selection.design.id}
              label="" className="h-11 w-14 shrink-0" />
            <div className="min-w-0">
              <p className="text-[10px] font-bold uppercase tracking-[0.14em] text-muted">Cofre seleccionado</p>
              <p className="truncate font-display text-lg text-ink">
                {selection.box.name} <span className="font-sans text-sm text-muted">({formatPrice(selection.box.price)})</span>
              </p>
              <p className="truncate text-xs text-muted">{selection.color.name} · {selection.design.name}</p>
            </div>
          </div>
        ) : (
          <p className="text-sm text-muted">Elige una caja para continuar.</p>
        )}

        <button onClick={onContinue} disabled={!selection}
          className="btn-primary justify-center rounded-full text-xs uppercase tracking-[0.12em]">
          Continuar al paso 2: Complementos <ArrowRight className="size-4" />
        </button>
      </div>
    </div>
  )
}
