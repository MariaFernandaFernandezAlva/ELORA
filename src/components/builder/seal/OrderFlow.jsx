import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { CircleAlert, MessageCircle, RotateCcw } from 'lucide-react'
import { useGiftBuilder } from '../../../context/GiftBuilderContext.jsx'
import { useCatalog } from '../../../context/CatalogContext.jsx'
import { getColor, getDesign } from '../../../data/boxes.js'
import { getSeal } from '../../../data/card.js'
import { createOrder, fetchOrder, markOrderSent } from '../../../lib/orders.js'
import { buildWhatsAppUrl } from '../../../utils/orderMessage.js'
import BoxIllustration from '../art/BoxIllustration.jsx'
import WaxSeal from '../card/WaxSeal.jsx'
import OrderReceipt from './OrderReceipt.jsx'
import PackingAnimation from '../pack/PackingAnimation.jsx'

// Lo que se "dice" en cada tramo de la barra de carga
const STAGES = [
  { upTo: 20, text: 'Seleccionando tu cofre…' },
  { upTo: 40, text: 'Acomodando la curaduría…' },
  { upTo: 60, text: 'Escribiendo tu carta…' },
  { upTo: 80, text: 'Aplicando el lacre de cera…' },
  { upTo: 100, text: 'Programando la entrega…' },
]
const WAIT_CAP = 92 // mientras el servidor no responde, la barra espera aquí

// Pantalla que reemplaza al armador cuando se sella el pedido:
// 1) guarda el pedido en Supabase mientras corre la barra 0–100 %
// 2) muestra la boleta debajo
// 3) ofrece el botón que abre WhatsApp con el detalle ya escrito.
//
// orderId: si ya existe (el usuario recargó la página) se salta la animación y se muestra la boleta.
// onPlaced(id): avisa al padre que el pedido se guardó (él guarda el id y vacía el borrador).
export default function OrderFlow({ orderId, onPlaced, onNew }) {
  const { selection, items, card, delivery, orderKey, cancelSealing } = useGiftBuilder()
  const { getBox } = useCatalog()

  // Se decide una sola vez al entrar: orderId cambia en cuanto se guarda el pedido y eso no debe cortar la barra
  const [animate] = useState(() => !orderId) // con un pedido ya guardado no hay nada que animar
  const [order, setOrder] = useState(null)
  const [error, setError] = useState(null)
  const [progress, setProgress] = useState(animate ? 0 : 100)
  const [sendError, setSendError] = useState(false)

  // Lo que se ve en la animación, congelado al entrar: el borrador se vacía en cuanto se guarda el pedido
  const [initial] = useState(() => (animate ? { box: selection.box, color: selection.color, design: selection.design, seal: getSeal(card.seal) } : null))

  const idRef = useRef(orderId) // id del pedido ya creado (para reintentar sin crear otro)
  const readyRef = useRef(false)
  const started = useRef(false)
  // Copia del borrador para poder reintentar aunque el contexto se vacíe después de guardar
  const [payload] = useState(() => ({
    idempotencyKey: orderKey,
    boxId: selection.box.id,
    color: selection.color.id,
    design: selection.design.id,
    items, card, delivery,
    recipient: (delivery.recipient ?? card.to).trim(),
  }))

  async function run() {
    setError(null)
    try {
      if (!idRef.current) {
        idRef.current = await createOrder(payload)
        onPlaced(idRef.current)
      }
      const saved = await fetchOrder(idRef.current)
      if (!saved) throw new Error('No encontramos este pedido. Puede que no sea de tu cuenta.')
      readyRef.current = true
      setOrder(saved)
    } catch (e) {
      setError(e.message)
    }
  }

  // Se ejecuta una sola vez (el ref evita el doble efecto de React en desarrollo)
  useEffect(() => {
    if (started.current) return
    started.current = true
    run()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  // Barra de carga: avanza sola hasta WAIT_CAP y, cuando el pedido ya está guardado, termina en 100 %
  useEffect(() => {
    if (!animate) return
    const t = setInterval(() => {
      setProgress((p) => {
        if (p >= 100) return 100
        if (readyRef.current) return Math.min(100, p + 2.5)
        return p >= WAIT_CAP ? p : Math.min(WAIT_CAP, p + 0.9)
      })
    }, 50)
    return () => clearInterval(t)
  }, [animate])

  const retry = () => { started.current = true; run() }

  // Al pulsar el botón se abre WhatsApp (enlace normal, no lo bloquean los pop-ups) y se marca como enviado
  const handleSent = () => {
    setSendError(false)
    markOrderSent(order.id)
      .then(() => setOrder((o) => ({ ...o, status: 'enviado', sent_at: o.sent_at ?? new Date().toISOString() })))
      .catch(() => setSendError(true))
  }

  const done = Boolean(order) && progress >= 100
  const stage = STAGES.find((s) => progress < s.upTo)?.text ?? 'Pedido sellado'
  const visual = order
    ? { box: getBox(order.box_id) ?? initial?.box, color: getColor(order.box_color), design: getDesign(order.box_design), seal: getSeal(order.card_seal) }
    : initial

  return (
    <section aria-live="polite">
      {/* ── Animación de armado ── */}
      <div className="card mx-auto max-w-2xl overflow-hidden px-6 py-10 text-center sm:px-10">
        <p className="eyebrow">{done ? 'Pedido sellado' : 'Ritual de armado'}</p>
        <h1 className="mt-3 text-3xl leading-tight text-primary sm:text-4xl">
          {done ? 'Tu cofre está listo para WhatsApp' : error ? 'No pudimos sellar tu pedido' : 'Armando tu cofre…'}
        </h1>

        {done ? (
          // Pedido guardado: en el lugar del cofre se reproduce el armado completo (con "Repetir" y "Ir al final")
          <div className="mx-auto mt-6"><PackingAnimation order={order} /></div>
        ) : (
          <div className="relative mx-auto mt-8 grid h-40 w-64 place-items-center">
            {visual?.box ? (
              <>
                <div className="animate-box-float">
                  <BoxIllustration shape={visual.box.shape} color={visual.color.hex} design={visual.design.id} label="" className="w-52" />
                </div>
                {/* El lacre aparece cuando la barra pasa del 60 % */}
                {progress >= 60 && !error && (
                  <span className="absolute -right-1 bottom-0 animate-modal-in">
                    <WaxSeal seal={visual.seal} className="size-14" />
                  </span>
                )}
              </>
            ) : (
              <div className="h-28 w-52 animate-pulse rounded-2xl bg-sand" />
            )}
          </div>
        )}

        {error ? (
          <div className="mx-auto mt-6 max-w-md" role="alert">
            <p className="flex items-start justify-center gap-2 text-sm leading-relaxed text-red-700">
              <CircleAlert className="mt-0.5 size-4 shrink-0" /> {error}
            </p>
            <div className="mt-5 flex flex-wrap justify-center gap-3">
              <button type="button" onClick={retry} className="btn-primary"><RotateCcw className="size-4" /> Reintentar</button>
              {/* Solo si el pedido aún no se guardó se puede volver a editar */}
              {!idRef.current && (
                <button type="button" onClick={cancelSealing}
                  className="rounded-md bg-sand px-6 py-3.5 text-sm font-semibold text-ink transition hover:bg-blush">
                  Volver a editar
                </button>
              )}
            </div>
          </div>
        ) : !done && (
          <div className="mx-auto mt-6 max-w-md">
            <div className="mb-2 flex items-baseline justify-between gap-3 text-xs">
              <span className="font-semibold text-ink">{stage}</span>
              <span className="font-display text-lg text-primary">{Math.floor(progress)}%</span>
            </div>
            <div role="progressbar" aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.floor(progress)} aria-label="Progreso del armado"
              className="h-2.5 overflow-hidden rounded-full bg-sand">
              <div className="h-full rounded-full bg-linear-to-r from-primary to-tertiary transition-[width] duration-100 ease-linear"
                style={{ width: `${progress}%` }} />
            </div>
          </div>
        )}
      </div>

      {/* ── Boleta y botón de WhatsApp (debajo de la animación) ── */}
      {done && (
        <div className="mx-auto mt-8 max-w-2xl animate-fade-up space-y-5">
          <OrderReceipt order={order} />

          <div className="card p-5 text-center sm:p-7">
            <h2 className="text-2xl text-ink">Último paso: envíanos tu pedido</h2>
            <p className="mx-auto mt-2 max-w-md text-sm leading-relaxed text-muted">
              Se abrirá WhatsApp con todo el detalle ya escrito; solo tienes que enviarlo. Ahí confirmaremos la disponibilidad
              y te daremos los datos para el pago. No se cobra nada en la web.
            </p>
            <a href={buildWhatsAppUrl(order)} target="_blank" rel="noreferrer" onClick={handleSent}
              className="btn-primary mt-5 justify-center rounded-full text-xs uppercase tracking-[0.12em]">
              <MessageCircle className="size-4 text-tertiary" />
              {order.status === 'enviado' ? 'Volver a abrir WhatsApp' : 'Enviar pedido por WhatsApp'}
            </a>
            {sendError && (
              <p className="mt-3 text-xs text-red-700">
                Abrimos WhatsApp, pero no pudimos marcar tu pedido como enviado. No te preocupes: el pedido sigue guardado.
              </p>
            )}
            <div className="mt-6 flex flex-wrap justify-center gap-x-6 gap-y-2 border-t border-primary/10 pt-5 text-xs font-semibold">
              <button type="button" onClick={onNew} className="text-primary underline-offset-4 hover:underline">Armar otro cofre</button>
              <Link to="/historial" className="text-primary underline-offset-4 hover:underline">Ver mis pedidos</Link>
            </div>
          </div>
        </div>
      )}
    </section>
  )
}
