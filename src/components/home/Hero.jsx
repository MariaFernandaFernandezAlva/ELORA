import { ArrowRight } from "lucide-react";
import { useAuth } from "../../context/AuthContext.jsx";
import { IMAGES } from "../../data/content.js";

export default function Hero() {
  const { requireAuth } = useAuth();

  return (
    <section className="relative isolate flex min-h-svh items-center overflow-hidden bg-[#f6ece8]">
      {/* Imagen de fondo con un zoom lento de entrada */}
      <img
        src={IMAGES.hero}
        alt="Cofre de regalo con lazo burdeos y sello de lacre dorado"
        className="absolute inset-0 -z-20 size-full animate-slow-zoom object-cover object-[70%_center]"
        onError={(e) => {
          e.currentTarget.style.display = "none";
        }}
      />

      <div className="mx-auto w-full max-w-7xl px-5 pt-28 pb-24 sm:px-8 lg:px-24">
        <div className="max-w-xl">
          <p className="eyebrow flex animate-fade-up items-center gap-4 text-muted">
            <span className="h-px w-8 bg-tertiary" /> El arte de regalar
          </p>

          <h1 className="mt-7 animate-fade-up text-5xl leading-[1.08] [animation-delay:120ms] sm:text-7xl lg:text-[68px]">
            <span className="text-white drop-shadow-[0_1px_2px_black] sm:drop-shadow-[0_2px_4px_black]">
              Hay regalos <br /> que se abren
              <br />
              y otros que <br />
            </span>
            <em className="font-normal text-[#b18055]">se sienten</em>
          </h1>

          <p className="fondohero bg-clip-text text-xs text-transparent mt-7 max-w-md animate-fade-up sm:text-base leading-relaxed sm:text-muted [animation-delay:260ms]">
            Compón un cofre a la medida de tu historia: elige la caja, llena
            cada espacio con intención y déjanos envolverlo con la elegancia que
            merece.
          </p>

          <div className="mt-10 animate-fade-up [animation-delay:400ms]">
            {/* Si hay sesión → va a "Arma tu regalo"; si no → abre el registro */}
            <button
              onClick={() => requireAuth("/arma-tu-regalo")}
              className="btn-primary group"
            >
              Empieza a diseñar
              <ArrowRight className="size-4 transition-transform duration-300 group-hover:translate-x-1" />
            </button>
          </div>
        </div>
      </div>

      <p className="absolute right-5 bottom-10 hidden animate-fade-in items-center gap-4 text-[10px] font-medium uppercase tracking-[0.22em] text-secondary [animation-delay:800ms] sm:right-8 md:flex lg:right-24">
        <span className="h-px w-8 bg-secondary/60" /> Caligrafía a mano · Lacre
        botánico · Cinta de satén
      </p>
    </section>
  );
}
