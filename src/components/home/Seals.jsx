import { BadgeCheck, CircleCheck, Gem, Hand, Headset } from 'lucide-react'
import Reveal from '../ui/Reveal.jsx'
import Eyebrow from '../ui/Eyebrow.jsx'
import { SEALS } from '../../data/content.js'

const ICONS = { gem: Gem, hand: Hand, headset: Headset }

export default function Seals() {
  return (
    <section id="sellos" className="mx-auto max-w-7xl px-5 py-24 sm:px-8 lg:px-24 lg:py-32">
      <Reveal className="text-center">
        <Eyebrow icon={BadgeCheck} className="justify-center text-ink/80">Sellos de autenticidad</Eyebrow>
        <h2 className="mt-3 text-4xl text-ink lg:text-[44px]">Compromiso &amp; Distinción Atelier</h2>
      </Reveal>

      <div className="mt-14 grid gap-6 md:grid-cols-3">
        {SEALS.map((seal, i) => {
          const Icon = ICONS[seal.icon]
          return (
            <Reveal
              key={seal.title}
              delay={i * 120}
              className="card group flex flex-col items-center px-8 py-11 text-center transition-all duration-500 hover:-translate-y-1.5 hover:shadow-[0_20px_50px_rgba(74,30,45,0.10)]"
            >
              <span className="grid size-12 place-items-center rounded-full bg-blush text-primary transition-transform duration-500 group-hover:scale-110 group-hover:rotate-6">
                <Icon className="size-5" strokeWidth={1.6} />
              </span>
              <h3 className="mt-6 text-xl text-ink">{seal.title}</h3>
              <p className="mt-3 text-sm leading-relaxed text-muted">{seal.text}</p>
              <p className="mt-auto flex items-center gap-1.5 pt-6 text-[10px] font-semibold uppercase tracking-[0.12em] text-muted">
                <CircleCheck className="size-3.5" /> {seal.badge}
              </p>
            </Reveal>
          )
        })}
      </div>
    </section>
  )
}
