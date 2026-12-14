import { ArrowLeft, ArrowRight } from 'lucide-react'
import { STEPS } from '../../data/boxes.js'
import { useGiftBuilder } from '../../context/GiftBuilderContext.jsx'

// Pantalla temporal para los pasos 2, 3 y 4 mientras se diseñan.
// Sirve para probar que la navegación y el estado guardado funcionan.
export default function StepPlaceholder() {
  const { step, selection, back, next } = useGiftBuilder()
  const isLast = step === STEPS.length - 1

  return (
    <section className="mx-auto max-w-xl py-16 text-center">
      <p className="eyebrow">Paso {String(step + 1).padStart(2, '0')} · {STEPS[step].label}</p>
      <h1 className="mt-4 text-4xl text-primary">Muy pronto.</h1>
      {selection && (
        <p className="mt-4 text-sm text-muted">
          Tu <strong className="text-ink">{selection.box.name}</strong> en {selection.color.name.toLowerCase()} con {selection.design.name.toLowerCase()} admite {selection.box.capacityLabel.toLowerCase()}.
        </p>
      )}
      <div className="mt-10 flex justify-center gap-3">
        <button onClick={back} className="inline-flex items-center gap-2 rounded-md border border-secondary/40 px-5 py-3 text-sm text-ink transition-colors hover:bg-blush">
          <ArrowLeft className="size-4" /> Volver
        </button>
        {!isLast && (
          <button onClick={next} className="btn-primary">Siguiente <ArrowRight className="size-4" /></button>
        )}
      </div>
    </section>
  )
}
