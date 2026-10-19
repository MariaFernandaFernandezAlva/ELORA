import { Flower2, ShieldCheck } from 'lucide-react'

export default function Footer() {
  return (
    <footer className="bg-sand">
      <div className="mx-auto grid max-w-7xl gap-12 px-5 pt-16 pb-10 sm:px-8 md:grid-cols-3 lg:px-24">
        {/* Columna 1: marca */}
        <div>
          <h4 className="flex items-center gap-2 text-xl text-primary">
            <Flower2 className="size-5 text-secondary" strokeWidth={1.7} /> Élora
          </h4>
          <p className="mt-3 text-sm leading-relaxed text-muted">
            Cofres que celebran afectos y momentos singulares. Cada regalo es compuesto a mano en nuestro atelier, con flores de corte fresco y dedicatorias en papel de algodón.
          </p>
          <p className="mt-4 flex items-center gap-2 text-xs font-semibold text-ink/80">
            <ShieldCheck className="size-4 text-tertiary" /> Garantía de frescura de 7 días
          </p>
        </div>

        {/* Columna 2: horarios */}
        <div>
          <h4 className="text-xl text-primary">Horarios de Atelier</h4>
          <ul className="mt-3 space-y-1.5 text-sm text-muted">
            <li>Lunes a Viernes: 08:30 — 19:30 hrs</li>
            <li>Sábados: 09:00 — 15:00 hrs</li>
            <li>Domingos: entregas programadas</li>
          </ul>
          <p className="mt-3 text-xs italic text-muted/80">Pedidos exprés con salida el mismo día antes de las 13:00 hrs.</p>
        </div>

        {/* Columna 3: garantía + recuadro de confirmación */}
        <div>
          <h4 className="text-xl text-primary">Garantía y Atención</h4>
          <p className="mt-3 text-sm leading-relaxed text-muted">
            Garantizamos hidratación en tránsito y reemplazo inmediato si alguna flor no llega en estado óptimo.
          </p>
          <div className="mt-4 rounded-lg bg-[#ece6e2] px-4 py-3.5">
            <p className="text-xs font-semibold text-ink">Confirmación personalizada</p>
            <p className="mt-1 text-xs leading-relaxed text-muted">Fotografía previa de tu cofre enviada por WhatsApp antes de partir a destino.</p>
          </div>
        </div>
      </div>

      <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 border-t border-secondary/15 px-5 py-6 text-xs text-muted sm:px-8 lg:px-24">
        <p>© {new Date().getFullYear()} Élora · El arte de regalar. Todos los derechos reservados.</p>
        <p className="font-medium tracking-wide text-ink/70 md:pr-60">Atelier privado &amp; regalos de autor</p>
      </div>
    </footer>
  )
}
