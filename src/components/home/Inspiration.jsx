import { ArrowRight, Award } from 'lucide-react'
import Reveal from '../ui/Reveal.jsx'
import Eyebrow from '../ui/Eyebrow.jsx'
import { useAuth } from '../../context/AuthContext.jsx'
import { INSPIRATIONS } from '../../data/content.js'

// Foto con zoom suave al pasar el mouse y etiqueta flotante
function CardImage({ src, alt, tag }) {
  return (
    <div className="relative aspect-[16/10] overflow-hidden bg-blush">
      <img
        src={src} alt={alt} loading="lazy"
        className="size-full object-cover transition-transform duration-[1.2s] ease-out group-hover:scale-105"
        onError={(e) => { e.currentTarget.style.opacity = 0 }}
      />
      <span className="absolute top-4 left-4 rounded-full bg-white/90 px-3 py-1.5 text-[10px] font-semibold uppercase tracking-[0.12em] text-ink backdrop-blur">
        {tag}
      </span>
    </div>
  )
}

export default function Inspiration() {
  const { requireAuth } = useAuth()
  const [featured, secondary] = INSPIRATIONS

  return (
    <section id="inspiracion" className="bg-sand/60 py-24 lg:py-32">
      <div className="mx-auto max-w-7xl px-5 sm:px-8 lg:px-24">
        <Reveal className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <Eyebrow icon={Award}>Piezas emblemáticas</Eyebrow>
            <h2 className="mt-3 text-4xl text-ink lg:text-[44px]">Inspiración desde nuestro atelier.</h2>
          </div>
          <button onClick={() => requireAuth('/arma-tu-regalo')} className="group flex items-center gap-2 text-sm text-muted transition-colors hover:text-primary">
            Configurar un diseño similar
            <ArrowRight className="size-4 transition-transform group-hover:translate-x-1" />
          </button>
        </Reveal>

        {/* La primera tarjeta ocupa más ancho (7 de 12 columnas), como en el diseño */}
        <div className="mt-12 grid gap-6 lg:grid-cols-12">
          <Reveal className="card group flex flex-col overflow-hidden lg:col-span-7">
            <CardImage src={featured.image} alt={featured.title} tag={featured.tag} />
            <div className="flex flex-1 flex-col justify-end gap-5 p-7 sm:flex-row sm:items-end sm:justify-between sm:p-8">
              <div className="max-w-sm">
                <h3 className="text-xl text-ink">{featured.title}</h3>
                <p className="mt-1.5 text-sm leading-relaxed text-muted">{featured.text}</p>
              </div>
              <button
                onClick={() => requireAuth('/arma-tu-regalo')}
                className="shrink-0 rounded-full bg-primary px-5 py-2.5 text-xs font-semibold text-white transition-all hover:-translate-y-0.5 hover:bg-primary-hover"
              >
                {featured.cta}
              </button>
            </div>
          </Reveal>

          <Reveal delay={140} className="card group flex flex-col overflow-hidden lg:col-span-5">
            <CardImage src={secondary.image} alt={secondary.title} tag={secondary.tag} />
            <div className="flex flex-1 flex-col justify-end p-7 sm:p-8">
              <h3 className="text-xl text-ink">{secondary.title}</h3>
              <p className="mt-1.5 text-sm leading-relaxed text-muted">{secondary.text}</p>
              <div className="mt-5 flex items-center justify-between">
                <span className="font-display text-xl text-ink">{secondary.price}</span>
                <a href="#sellos" className="group/link flex items-center gap-1.5 text-xs font-medium text-muted transition-colors hover:text-primary">
                  {secondary.link}
                  <ArrowRight className="size-3.5 transition-transform group-hover/link:translate-x-1" />
                </a>
              </div>
            </div>
          </Reveal>
        </div>
      </div>
    </section>
  )
}
