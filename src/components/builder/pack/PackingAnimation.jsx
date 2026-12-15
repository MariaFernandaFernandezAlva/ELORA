import { useEffect, useMemo, useState } from 'react'
import { RotateCcw, SkipForward } from 'lucide-react'
import { useCatalog } from '../../../context/CatalogContext.jsx'
import { BOXES, getColor, getDesign } from '../../../data/boxes.js'
import { getScript, getSeal } from '../../../data/card.js'
import { packingItems } from '../../../utils/packing.js'
import ExampleScene, { getItemDelays } from '../art/ExampleScene.jsx'
import EnvelopeScene from '../card/EnvelopeScene.jsx'
import CloseScene, { CLOSE_DURATION } from './CloseScene.jsx'
import BagScene from './BagScene.jsx'

// Las 4 escenas, en orden. "caption" es lo que se lee debajo de la animación.
const STAGES = [
  { label: 'Curaduría', caption: 'Acomodamos tus regalos dentro del cofre' },
  { label: 'Carta', caption: 'Tu carta se escribe y se guarda en su sobre, sellada con lacre' },
  { label: 'Cierre', caption: 'La carta entra al cofre y la tapa se sella' },
  { label: 'Entrega', caption: 'Tu cofre viaja en su bolsa ÉLORA, listo para regalar' },
]
const LETTER_DURATION = 3.6

// Repetición animada del armado de un pedido ya guardado. Solo necesita el pedido
// (con sus order_items), así que sirve igual desde la boleta o desde el historial.
export default function PackingAnimation({ order }) {
  const { getBox } = useCatalog()
  const [stage, setStage] = useState(0)
  const [run, setRun] = useState(0) // sube al repetir: reinicia las animaciones CSS

  // Si la caja ya no está activa en el catálogo, usamos su dibujo con el nombre guardado en el pedido
  const box = useMemo(
    () => getBox(order.box_id) ?? { ...BOXES.find((b) => b.id === order.box_id), name: order.box_name },
    [getBox, order.box_id, order.box_name]
  )
  const arts = useMemo(() => packingItems(order.order_items), [order.order_items])
  const color = getColor(order.box_color).hex
  const design = getDesign(order.box_design).id
  const seal = getSeal(order.card_seal)
  const script = getScript(order.card_script)

  // Cuánto dura cada escena (segundos). La primera depende de cuántos regalos caen.
  const durations = useMemo(() => {
    const delays = getItemDelays(arts.length)
    return [(delays[arts.length - 1] ?? 1.1) + 0.8 + 0.6 + 0.7, LETTER_DURATION, CLOSE_DURATION]
  }, [arts.length])

  // Pasa a la siguiente escena cuando termina la actual (la última se queda a la vista)
  useEffect(() => {
    if (stage >= STAGES.length - 1) return
    const t = setTimeout(() => setStage((s) => s + 1), durations[stage] * 1000)
    return () => clearTimeout(t)
  }, [stage, run, durations])

  const replay = () => { setStage(0); setRun((r) => r + 1) }
  const last = stage === STAGES.length - 1

  return (
    <div>
      {/* key: al cambiar de escena (o repetir) se vuelve a montar y las animaciones CSS arrancan de cero */}
      <div className="mx-auto h-72 w-full max-w-md sm:h-80" key={`${run}-${stage}`}>
        {stage === 0 && (
          <ExampleScene box={{ ...box, example: { items: arts } }} color={color} design={design} />
        )}
        {stage === 1 && (
          <div className="grid h-full place-items-center">
            <EnvelopeScene to={order.card_to} scriptClass={script.className} seal={seal} />
          </div>
        )}
        {stage === 2 && <CloseScene box={box} items={arts} color={color} design={design} seal={seal} />}
        {stage === 3 && <BagScene box={box} color={color} design={design} />}
      </div>

      {/* Dónde vamos: 4 puntos con el nombre de la escena */}
      <ol className="mt-4 flex justify-center gap-2 sm:gap-4" aria-label="Escenas del armado">
        {STAGES.map((s, i) => (
          <li key={s.label} aria-current={i === stage ? 'step' : undefined}
            className={`flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-widest transition-colors ${
              i === stage ? 'text-primary' : i < stage ? 'text-secondary' : 'text-muted/50'
            }`}>
            <span className={`size-2 rounded-full transition-colors ${i <= stage ? 'bg-tertiary' : 'bg-sand'}`} /> {s.label}
          </li>
        ))}
      </ol>
      <p className="mt-3 min-h-10 text-center text-sm leading-relaxed text-muted" aria-live="polite">{STAGES[stage].caption}</p>

      <div className="mt-3 flex flex-wrap justify-center gap-3">
        {!last && (
          <button type="button" onClick={() => setStage(STAGES.length - 1)}
            className="inline-flex items-center gap-2 rounded-full bg-sand px-4 py-2 text-[11px] font-bold uppercase tracking-wider text-ink transition hover:bg-blush">
            <SkipForward className="size-3.5" /> Ir al final
          </button>
        )}
        <button type="button" onClick={replay}
          className="inline-flex items-center gap-2 rounded-full bg-sand px-4 py-2 text-[11px] font-bold uppercase tracking-wider text-ink transition hover:bg-blush">
          <RotateCcw className="size-3.5" /> Repetir desde el inicio
        </button>
      </div>
    </div>
  )
}
