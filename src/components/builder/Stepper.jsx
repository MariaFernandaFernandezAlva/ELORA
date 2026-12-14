import { Check } from 'lucide-react'
import { STEPS } from '../../data/boxes.js'
import { useGiftBuilder } from '../../context/GiftBuilderContext.jsx'

// Barra de los 4 pasos. Estados de cada círculo:
//   completado (i < step) → borde burdeos con ✓, se puede hacer clic para volver
//   actual     (i = step) → relleno burdeos con halo rosado
//   pendiente  (i > step) → blanco, deshabilitado
export default function Stepper() {
  const { step, goTo } = useGiftBuilder()

  return (
    <nav aria-label="Progreso del regalo">
      <ol className="flex items-start">
        {STEPS.map((s, i) => {
          const done = i < step
          const current = i === step
          return (
            // Fragment con key: cada paso + la línea que lo sigue
            <li key={s.id} className={`flex items-start ${i < STEPS.length - 1 ? 'flex-1' : ''}`}>
              <button
                type="button"
                onClick={() => done && goTo(i)}
                disabled={!done}
                aria-current={current ? 'step' : undefined}
                className="group flex w-20 shrink-0 flex-col items-center gap-2 sm:w-28"
              >
                <span
                  className={`grid size-10 place-items-center rounded-full font-display text-sm transition-all duration-500 ${
                    current
                      ? 'bg-primary text-white ring-4 ring-blush'
                      : done
                        ? 'border border-primary bg-white text-primary group-hover:bg-blush'
                        : 'border border-secondary/40 bg-white text-muted'
                  }`}
                >
                  {done ? <Check className="size-4" strokeWidth={2.5} /> : String(i + 1).padStart(2, '0')}
                </span>
                {/* En móvil no caben los nombres: los completados dicen "Listo" y el actual su nombre */}
                {done && <span className="text-[11px] leading-tight font-medium text-primary sm:hidden">Listo</span>}
                <span className={`text-center text-[11px] leading-tight sm:text-xs ${current ? 'font-medium text-ink' : 'hidden text-muted sm:block'}`}>
                  {s.label}
                </span>
              </button>

              {/* Línea entre pasos: el relleno burdeos crece cuando el paso se completa */}
              {i < STEPS.length - 1 && (
                <span className="relative mt-5 h-px flex-1 bg-secondary/30">
                  <span className={`absolute inset-0 origin-left bg-primary transition-transform duration-700 ${done ? 'scale-x-100' : 'scale-x-0'}`} />
                </span>
              )}
            </li>
          )
        })}
      </ol>
    </nav>
  )
}
