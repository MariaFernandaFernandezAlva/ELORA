import { BadgeCheck, Infinity as LoopIcon } from 'lucide-react'
import { getMotive, getScript, getSeal } from '../../../data/card.js'
import EnvelopeScene from './EnvelopeScene.jsx'

// "Visualizador en vivo": dibuja la carta con lo que se va eligiendo.
// El truco de las animaciones es "key": cuando cambia, React vuelve a crear
// el elemento y su animación CSS se reproduce otra vez.
// Los nombres y el mensaje no llevan key propia, para no parpadear en cada tecla.
// sealRun: 0 = carta abierta; 1, 2, 3… = guardada en el sobre. Al subir, la animación se repite.
export default function CardPreview({ card, sealRun, onOpen }) {
  const motive = getMotive(card.motive)
  const script = getScript(card.script)
  const seal = getSeal(card.seal)

  const to = card.to.trim()
  const from = card.from.trim()
  const message = card.message.trim()
  const initials = [from, to].map((n) => n.charAt(0).toUpperCase()).filter(Boolean).join('&')

  return (
    <section className="card p-5" aria-label="Vista previa de tu carta">
      <header className="flex items-center justify-between gap-3 text-[11px] font-semibold uppercase tracking-widest">
        <p className="flex items-center gap-2 text-ink">
          <span className="size-2.5 animate-pulse rounded-full bg-tertiary" /> Visualizador en vivo
        </p>
        <p className="text-muted">Tarjeta 15 × 10 cm</p>
      </header>

      {sealRun > 0 ? (
        <div key={sealRun} className="mt-4 animate-fade-in [animation-duration:0.3s]">
          <EnvelopeScene to={to} scriptClass={script.className} seal={seal} />
          <button type="button" onClick={onOpen} className="mx-auto block text-xs font-semibold text-primary underline underline-offset-4">
            Ver la carta
          </button>
        </div>
      ) : (
      /* El papel: el punteado de fondo imita la textura del algodón */
      <div
        key={card.script}
        className="mt-4 flex min-h-72 animate-modal-in flex-col rounded-xl border border-secondary/15 bg-neutral bg-[radial-gradient(rgba(196,139,159,0.28)_1px,transparent_1px)] bg-size-[14px_14px] p-5 shadow-[0_10px_30px_rgba(74,30,45,0.10)]"
      >
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <div key={motive.id} className="anim-ink">
              <Ink script={script} size="text-sm">{motive.heading}</Ink>
            </div>
            <Ink script={script} size="mt-1 text-xl">
              Para: {to || <span className="opacity-40">Nombre</span>}
            </Ink>
          </div>
          {initials && (
            <span className="grid size-10 shrink-0 place-items-center rounded-full bg-blush/70 font-display text-xs italic text-primary">
              <Ink script={script} size="text-xs">{initials}</Ink>
            </span>
          )}
        </div>

        <div className="my-auto py-4">
          <Ink script={script} size="text-base" className="whitespace-pre-line">
            {message || <span className="opacity-40">Tu mensaje aparecerá aquí mientras lo escribes…</span>}
          </Ink>
        </div>

        <div className="min-w-0">
            <Ink script={script} size="text-sm">De parte de:</Ink>
            <Ink script={script} size="text-xl">
              {from || <span className="opacity-40">Tu nombre</span>}
            </Ink>
        </div>
      </div>
      )}

      <div className="mt-4 flex items-center gap-3 rounded-xl bg-sand p-3">
        <LoopIcon className="size-5 shrink-0 text-primary" strokeWidth={1.6} />
        <div className="flex-1">
          <p className="text-xs font-semibold text-ink">Montaje en cofre cerrado</p>
          <p className="text-xs text-muted">Fijada a la cinta de terciopelo borgoña con hilo de lino.</p>
        </div>
        <BadgeCheck className="size-4 shrink-0 text-tertiary" />
      </div>
    </section>
  )
}

// Texto escrito con la caligrafía elegida: todo lo que va sobre el papel pasa por aquí.
// "size" va en el contenedor porque cada caligrafía agranda la letra con "em".
function Ink({ script, size, className = '', children }) {
  return (
    <div className={`${size} min-w-0`}>
      <p className={`break-words ${script.className} ${className}`}>{children}</p>
    </div>
  )
}
