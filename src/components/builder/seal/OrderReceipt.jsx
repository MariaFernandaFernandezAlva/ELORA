import { CircleCheck, FileText } from 'lucide-react'
import { formatPrice, getColor, getDesign } from '../../../data/boxes.js'
import { getMotive, getScript, getSeal } from '../../../data/card.js'
import { PAYMENT_METHODS, formatLongDate } from '../../../data/delivery.js'

const dateTime = new Intl.DateTimeFormat('es-PE', { day: 'numeric', month: 'long', year: 'numeric', hour: '2-digit', minute: '2-digit' })

// Boleta del pedido guardado. Todos los montos salen de la base de datos (no del navegador).
// Es un documento informativo: el pago se coordina por WhatsApp.
export default function OrderReceipt({ order }) {
  const sent = order.status === 'enviado'
  const pay = PAYMENT_METHODS.find((p) => p.id === order.payment_method)
  const pieces = order.order_items.reduce((n, it) => n + it.qty, 0)
  const money = (n) => formatPrice(Number(n))

  return (
    <article className="card overflow-hidden" aria-label={`Boleta del pedido ${order.order_number}`}>
      <header className="flex flex-wrap items-center justify-between gap-3 bg-primary px-6 py-5 text-white">
        <div className="flex items-center gap-3">
          <span className="grid size-10 shrink-0 place-items-center rounded-full bg-[#ffe08a] text-primary"><FileText className="size-5" /></span>
          <div>
            <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-secondary">Boleta de pedido</p>
            <h2 className="text-2xl">#{order.order_number}</h2>
          </div>
        </div>
        {/* Borrador = guardado pero aún no enviado a WhatsApp */}
        <span className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-[10px] font-bold uppercase tracking-widest ${
          sent ? 'bg-emerald-100 text-emerald-800' : 'bg-[#ffe08a] text-[#5c4a12]'
        }`}>
          {sent && <CircleCheck className="size-3.5" />}
          {sent ? 'Enviado a WhatsApp' : 'Borrador · aún no enviado'}
        </span>
      </header>

      <div className="space-y-5 p-5 sm:p-6">
        <p className="text-xs text-muted">
          Creado el {dateTime.format(new Date(order.created_at))}
          {sent && order.sent_at && <> · Enviado el {dateTime.format(new Date(order.sent_at))}</>}
        </p>

        <Block title="Cofre">
          <Line
            label={<>{order.box_name} <span className="font-normal text-muted">· {getColor(order.box_color).name} · {getDesign(order.box_design).name}</span></>}
            value={money(order.box_price)}
          />
        </Block>

        <Block title={`Curaduría (${pieces} ${pieces === 1 ? 'pieza' : 'piezas'})`}>
          {order.order_items.map((it) => (
            <Line key={it.id} label={<>{it.name} <span className="font-normal text-muted">× {it.qty}</span></>} value={money(Number(it.unit_price) * it.qty)} />
          ))}
        </Block>

        <Block title="Carta">
          <p className="text-[13px] text-muted">
            {getMotive(order.card_motive).name} · {getScript(order.card_script).name} · Lacre {getSeal(order.card_seal).name}
          </p>
          <p className="mt-2 font-display text-[13px] leading-relaxed break-words whitespace-pre-line italic text-ink">“{order.card_message}”</p>
          <p className="mt-2 text-xs text-muted">Para <strong className="text-ink">{order.card_to}</strong> · De <strong className="text-ink">{order.card_from}</strong></p>
        </Block>

        <Block title="Entrega">
          <p className="text-[13px] font-semibold text-ink">{formatLongDate(order.delivery_date)}</p>
          <p className="text-[13px] text-muted">{order.slot_name} · {order.slot_time}</p>
          <p className="mt-2 text-[13px] text-ink">{order.recipient} · {order.recipient_phone}</p>
          <p className="text-[13px] text-muted">{order.address}, {order.district_name}</p>
          {order.reference && <p className="text-[13px] text-muted">Ref.: {order.reference}</p>}
          {order.surprise && <p className="mt-1 text-xs text-[#7a6420]">Protocolo de sorpresa absoluta</p>}
          {order.invoice && <p className="mt-1 text-xs text-muted">Factura con RUC {order.ruc} · {order.business_name}</p>}
        </Block>

        <Block title="Desglose">
          <Line label="Cofre" value={money(order.box_price)} />
          <Line label={`Complementos (${pieces})`} value={money(order.items_total)} />
          <Line label="Papelería, caligrafía y lacre" value="Incluido" gold />
          <Line label={`Envío (${order.district_name})`} value={money(order.shipping_fee)} />
          {Number(order.slot_extra) > 0 && <Line label={order.slot_name} value={money(order.slot_extra)} />}
        </Block>

        <div className="flex items-end justify-between gap-3 rounded-xl bg-sand p-4">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.14em] text-ink">Total</p>
            <p className="text-[11px] text-muted">Incluye I.G.V. ({money(order.igv_included)}) · Pago preferido: {pay?.name ?? order.payment_method}</p>
          </div>
          <p className="shrink-0 font-display text-3xl text-primary">{money(order.total)}</p>
        </div>

        <p className="text-center text-[11px] leading-relaxed text-muted">
          Documento informativo del pedido. No es un comprobante de pago: el pago se coordina por WhatsApp.
        </p>
      </div>
    </article>
  )
}

function Block({ title, children }) {
  return (
    <section className="rounded-xl bg-sand p-4">
      <h3 className="mb-2 font-sans text-[10px] font-bold uppercase tracking-[0.14em] text-muted">{title}</h3>
      <div className="space-y-1.5">{children}</div>
    </section>
  )
}

function Line({ label, value, gold = false }) {
  return (
    <div className="flex items-baseline justify-between gap-3 text-[13px]">
      <span className="min-w-0 font-semibold text-ink">{label}</span>
      <span className={`shrink-0 font-semibold ${gold ? 'text-[#7a6420]' : 'text-ink'}`}>{value}</span>
    </div>
  )
}
