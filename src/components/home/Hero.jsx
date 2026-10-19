import { ArrowRight } from 'lucide-react'
import { useAuth } from '../../context/AuthContext.jsx'
import { IMAGES } from '../../data/content.js'

export default function Hero() {
  const { requireAuth } = useAuth()

  return (
    <section className="relative isolate flex min-h-[100svh] items-center overflow-hidden bg-[#f6ece8]">
      {/* Imagen de fondo con un zoom lento de entrada */}
      <img
        src={IMAGES.hero}
        alt="Cofre de regalo con lazo burdeos y sello de lacre dorado"
        className="absolute inset-0 -z-20 size-full animate-slow-zoom object-cover object-[70%_center]"
        onError={(e) => { e.currentTarget.style.display = 'none' }}
      />
      {/* Degradado: marfil sólido a la izquierda para que el texto se lea, transparente a la derecha */}
      <div className="absolute inset-0 -z-10 bg-gradient-to-r from-neutral via-neutral/85 to-neutral/0 md:via-neutral/70" />
      <div className="absolute inset-x-0 bottom-0 -z-10 h-32 bg-gradient-to-t from-neutral to-transparent" />

      <div className="mx-auto w-full max-w-7xl px-5 pt-28 pb-24 sm:px-8 lg:px-24">
        <div className="max-w-xl">
          <p className="eyebrow flex animate-fade-up items-center gap-4 text-muted">
            <span className="h-px w-8 bg-tertiary" /> El arte de regalar
          </p>

          <h1 className="mt-7 animate-fade-up text-5xl leading-[1.08] text-primary [animation-delay:120ms] sm:text-6xl lg:text-[68px]">
            Hay regalos que se abren
            <br />
            y otros que <em className="font-normal text-tertiary">se sienten</em>.
          </h1>

          <p className="mt-7 max-w-md animate-fade-up text-[15px] leading-relaxed text-muted [animation-delay:260ms]">
            Compón un cofre a la medida de tu historia: elige la caja, llena cada espacio con intención y déjanos envolverlo con la elegancia que merece.
          </p>

          <div className="mt-10 flex animate-fade-up flex-wrap items-center gap-x-6 gap-y-4 [animation-delay:400ms]">
            {/* Si hay sesión → va a "Arma tu regalo"; si no → abre el registro */}
            <button onClick={() => requireAuth('/arma-tu-regalo')} className="btn-primary group">
              Empieza a diseñar
              <ArrowRight className="size-4 transition-transform duration-300 group-hover:translate-x-1" />
            </button>
            <span className="text-xs text-muted">Tres cofres artesanales · desde S/ 45.00</span>
          </div>
        </div>
      </div>

      <p className="absolute right-5 bottom-10 hidden animate-fade-in items-center gap-4 text-[10px] font-medium uppercase tracking-[0.22em] text-secondary [animation-delay:800ms] sm:right-8 md:flex lg:right-24">
        <span className="h-px w-8 bg-secondary/60" /> Caligrafía a mano · Lacre botánico · Cinta de satén
      </p>
    </section>
  )
}
