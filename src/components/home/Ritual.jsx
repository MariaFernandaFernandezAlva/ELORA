import { Archive, ChevronRight, Flower2, PenLine, Sparkles } from 'lucide-react'
import Reveal from '../ui/Reveal.jsx'
import Eyebrow from '../ui/Eyebrow.jsx'
import { RITUAL_STEPS } from '../../data/content.js'

// Traduce el nombre del ícono guardado en content.js al componente real
const ICONS = { box: Archive, flower: Flower2, pen: PenLine }

export default function Ritual() {
  return (
    <section id="ritual" className="mx-auto max-w-7xl px-5 py-24 sm:px-8 lg:px-24 lg:py-32">
      <div className="grid items-end gap-6 md:grid-cols-2">
        <Reveal>
          <Eyebrow icon={Sparkles}>El ritual en tres actos</Eyebrow>
          <h2 className="mt-3 max-w-lg text-4xl leading-tight text-ink lg:text-[44px]">
            Una experiencia concebida para conmover.
          </h2>
        </Reveal>
        <Reveal delay={120} as="p" className="max-w-sm text-sm leading-relaxed text-muted md:justify-self-end">
          Cada detalle es ejecutado minuciosamente por maestros floristas y calígrafos para garantizar una impresión imborrable.
        </Reveal>
      </div>

      <div className="mt-14 grid gap-6 md:grid-cols-3">
        {RITUAL_STEPS.map((step, i) => {
          const Icon = ICONS[step.icon]
          return (
            <Reveal
              key={step.number}
              delay={i * 120}
              className="card group flex flex-col p-8 transition-all duration-500 hover:-translate-y-1.5 hover:shadow-[0_20px_50px_rgba(74,30,45,0.10)]"
            >
              <div className="flex items-start justify-between">
                <span className="font-display text-4xl italic text-secondary/60">{step.number}</span>
                <span className="grid size-11 place-items-center rounded-full bg-blush/70 text-primary transition-colors duration-500 group-hover:bg-primary group-hover:text-white">
                  <Icon className="size-4.5" strokeWidth={1.7} />
                </span>
              </div>
              <h3 className="mt-9 text-xl text-ink">{step.title}</h3>
              <p className="mt-3 text-sm leading-relaxed text-muted">{step.text}</p>
              <a href="#inspiracion" className="mt-auto flex items-center gap-1.5 pt-10 text-xs tracking-wide text-muted transition-colors hover:text-primary">
                {step.link}
                <ChevronRight className="size-3.5 transition-transform group-hover:translate-x-1" />
              </a>
            </Reveal>
          )
        })}
      </div>
    </section>
  )
}
