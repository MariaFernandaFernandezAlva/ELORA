import { useState } from 'react'
import { Banknote, CircleCheck, MapPin, MessageSquareText, ShieldCheck, Star } from 'lucide-react'
import { useGiftBuilder } from '../../context/GiftBuilderContext.jsx'
import { useAuth } from '../../context/AuthContext.jsx'
import { useCatalog } from '../../context/CatalogContext.jsx'
import { PAYMENT_METHODS, validateDelivery } from '../../data/delivery.js'
import { formatPrice } from '../../data/boxes.js'
import DeliveryCalendar from './confirm/DeliveryCalendar.jsx'
import MasterSummary from './confirm/MasterSummary.jsx'

const INPUT =
  'mt-2 w-full rounded-lg border border-transparent bg-sand px-4 py-3 text-sm font-normal normal-case tracking-normal text-ink outline-none transition placeholder:text-muted/60 focus:border-secondary focus:bg-white aria-invalid:border-red-300'
const LABEL = 'block text-[11px] font-semibold uppercase tracking-widest text-muted'

// Paso 4 "Confirma": entrega y pago a la izquierda, resumen a la derecha.
// Este paso no usa la barra inferior de los anteriores.
export default function ConfirmStep() {
  const { card, delivery, setDelivery, notify, startSealing } = useGiftBuilder()
  const { profile } = useAuth()
  const { districts, slots, rules } = useCatalog()
  // Los errores se muestran recién cuando intenta sellar el pedido
  const [tried, setTried] = useState(false)

  const recipient = delivery.recipient ?? card.to
  const found = validateDelivery(delivery, recipient, { rules, districts })
  const errors = tried ? found : {}

  const seal = () => {
    setTried(true)
    const first = Object.keys(found)[0]
    if (!first) {
      startSealing() // pasa a la pantalla de armado; ahí se guarda el pedido
      return
    }
    notify('need-delivery')
    const el = document.getElementById(`delivery-${first}`)
    el?.scrollIntoView({ behavior: 'smooth', block: 'center' })
    el?.focus({ preventScroll: true })
  }

  // Atributos comunes de cada campo
  const field = (name) => ({
    id: `delivery-${name}`,
    'aria-invalid': Boolean(errors[name]),
    className: INPUT,
  })

  return (
    <section>
      <header className="max-w-2xl">
        <p className="eyebrow flex items-center gap-3"><span className="h-px w-8 bg-tertiary" /> Paso 4 · Confirma</p>
        <h1 className="mt-4 text-4xl leading-[1.12] text-ink sm:text-5xl">Entrega del regalo</h1>
        <p className="mt-4 text-base leading-relaxed text-muted">
          Elige cuándo y dónde llegará tu cofre, y cómo prefieres coordinar el pago.
        </p>
      </header>

      <div className="mt-8 grid gap-8 lg:grid-cols-[minmax(0,1fr)_450px] lg:items-start">
        <div className="min-w-0 space-y-8">
          {/* A · Fecha y franja horaria */}
          <div className="card p-5 sm:p-7">
            <p className="inline-flex items-center gap-2 rounded-full bg-sand px-3 py-1.5 text-[10px] font-bold uppercase tracking-widest text-muted">
              <ShieldCheck className="size-3.5" /> Logística de guante blanco
            </p>
            <h2 className="mt-4 text-2xl text-ink">Programación de Entrega Ceremonial</h2>
            <p className="mt-2 mb-5 text-sm leading-relaxed text-muted">
              Selecciona la fecha ideal para que nuestro mensajero entregue el cofre en mano con empaque climatizado.
            </p>

            <div id="delivery-date" tabIndex={-1} className="outline-none">
              <DeliveryCalendar value={delivery.date} onChange={(date) => setDelivery({ date })} />
              <FieldError text={errors.date} />
            </div>

            <p className={`${LABEL} mt-6 mb-3`}>Franja horaria protocolar</p>
            <div className="grid gap-3 sm:grid-cols-3" role="group" aria-label="Franja horaria">
              {slots.map((s) => (
                <Choice key={s.id} active={s.id === delivery.slot} onClick={() => setDelivery({ slot: s.id })}>
                  <span className="flex items-center gap-1.5 pr-6 text-[13px] font-semibold">
                    {s.extra > 0 && <Star className="size-3.5 shrink-0 text-tertiary" />} {s.name}
                  </span>
                  <span className="mt-1 font-display text-lg">{s.time}</span>
                  <span className="mt-1 text-xs leading-relaxed text-muted">{s.hint}</span>
                  {s.extra > 0 && <span className="mt-2 text-xs font-bold text-[#7a6420]">+{formatPrice(s.extra)}</span>}
                </Choice>
              ))}
            </div>
          </div>

          {/* B · Quién recibe y dónde */}
          <div className="card p-5 sm:p-7">
            <CardTitle icon={MapPin} title="Coordenadas del Agasajo & Entrega" subtitle="Información para la llegada impecable de tu regalo." />

            <div className="mt-6 grid gap-4 sm:grid-cols-2">
              <label className={LABEL}>
                Destinatario / quien recibe *
                <input type="text" maxLength={60} value={recipient} autoComplete="off"
                  onChange={(e) => setDelivery({ recipient: e.target.value })} {...field('recipient')} />
                <FieldError text={errors.recipient} />
              </label>
              <label className={LABEL}>
                Teléfono de recepción (+51) *
                <input type="tel" inputMode="numeric" value={delivery.phone} placeholder="987 654 321" autoComplete="off"
                  onChange={(e) => setDelivery({ phone: e.target.value.replace(/\D/g, '').slice(0, 9) })} {...field('phone')} />
                <span className="mt-1 block text-[11px] font-normal normal-case tracking-normal">Solo para aviso en puerta, no anticipa el regalo.</span>
                <FieldError text={errors.phone} />
              </label>
              <label className={`${LABEL} sm:col-span-2`}>
                Dirección completa de residencia u oficina *
                <input type="text" maxLength={140} value={delivery.address} placeholder="Avenida, número, departamento" autoComplete="off"
                  onChange={(e) => setDelivery({ address: e.target.value })} {...field('address')} />
                <FieldError text={errors.address} />
              </label>
              <label className={LABEL}>
                Distrito / zona *
                <select value={delivery.district} onChange={(e) => setDelivery({ district: e.target.value })} {...field('district')}>
                  <option value="">Elige un distrito</option>
                  {districts.map((d) => <option key={d.id} value={d.id}>{d.name} — {formatPrice(d.fee)}</option>)}
                </select>
                <FieldError text={errors.district} />
              </label>
              <label className={LABEL}>
                Referencias para el chofer
                <input type="text" maxLength={140} value={delivery.reference} placeholder="Frente al parque…" autoComplete="off"
                  onChange={(e) => setDelivery({ reference: e.target.value })} {...field('reference')} />
              </label>
            </div>

            <div className="mt-5 space-y-3">
              <Check checked={delivery.surprise} onChange={(surprise) => setDelivery({ surprise })} title="Protocolo de Sorpresa Absoluta">
                No revelamos quién envía ni qué contiene hasta que {recipient.trim() || 'quien lo recibe'} desate la cinta.
              </Check>
              <Check checked={delivery.invoice} onChange={(invoice) => setDelivery({ invoice })} title="Requiero Factura Comercial con RUC">
                Emisión electrónica con razón social para gastos corporativos o de agasajo ejecutivo.
              </Check>
              {delivery.invoice && (
                <div className="grid animate-fade-up gap-4 sm:grid-cols-2">
                  <label className={LABEL}>
                    RUC *
                    <input type="text" inputMode="numeric" value={delivery.ruc}
                      onChange={(e) => setDelivery({ ruc: e.target.value.replace(/\D/g, '').slice(0, 11) })} {...field('ruc')} />
                    <FieldError text={errors.ruc} />
                  </label>
                  <label className={LABEL}>
                    Razón social *
                    <input type="text" maxLength={100} value={delivery.businessName}
                      onChange={(e) => setDelivery({ businessName: e.target.value })} {...field('businessName')} />
                    <FieldError text={errors.businessName} />
                  </label>
                </div>
              )}
            </div>

            <div className="mt-5 rounded-xl bg-sand p-4">
              <p className="flex flex-wrap justify-between gap-2 text-[10px] font-bold uppercase tracking-widest text-muted">
                Datos del remitente (comprador)
                <span className="normal-case text-[#7a6420]">Tus accesos de tracking GPS</span>
              </p>
              <dl className="mt-3 grid gap-3 sm:grid-cols-3">
                <Sender label="Nombre" value={profile?.full_name} />
                <Sender label="Teléfono comprador" value={profile?.phone?.replace(/^(\+51)(\d{3})(\d{3})(\d{3})$/, '$1 $2 $3 $4')} />
                <Sender label="Email para notificaciones" value={profile?.email} />
              </dl>
            </div>
          </div>

          {/* C · Pago (solo preferencia, no se cobra en la web) */}
          <div className="card p-5 sm:p-7">
            <CardTitle icon={Banknote} title="Preferencia de Pago para Coordinación" subtitle="¿Cómo prefieres pagar al contactarnos? No realizamos cobros en la web." />
            <div className="mt-6 grid gap-3 sm:grid-cols-3" role="group" aria-label="Preferencia de pago">
              {PAYMENT_METHODS.map(({ id, name, icon: Icon, text, note }) => (
                <Choice key={id} active={id === delivery.payment} onClick={() => setDelivery({ payment: id })}>
                  <span className="flex items-center gap-2 pr-6 text-[13px] font-semibold"><Icon className="size-4 shrink-0" /> {name}</span>
                  <span className="mt-2 text-xs leading-relaxed text-muted">{text}</span>
                  <span className="mt-2 text-[10px] font-bold uppercase tracking-wider text-muted">{note}</span>
                </Choice>
              ))}
            </div>
            <div className="mt-5 flex gap-3 rounded-xl bg-sand p-4">
              <MessageSquareText className="size-5 shrink-0 text-muted" />
              <div>
                <p className="text-[13px] font-semibold text-ink">¿Cómo finaliza tu compra?</p>
                <p className="mt-1 text-xs leading-relaxed text-muted">
                  Al confirmar, serás redirigido a WhatsApp con el detalle de tu pedido. Por esa vía confirmaremos la disponibilidad,
                  afinaremos detalles y te brindaremos los números de cuenta para concretar tu reserva.
                </p>
              </div>
            </div>
          </div>
        </div>

        <aside className="min-w-0">
          <MasterSummary recipient={recipient.trim()} onSeal={seal} />
        </aside>
      </div>
    </section>
  )
}

function CardTitle({ icon: Icon, title, subtitle }) {
  return (
    <header className="flex items-center gap-3">
      <span className="grid size-10 shrink-0 place-items-center rounded-full bg-sand text-primary"><Icon className="size-5" /></span>
      <div>
        <h2 className="text-2xl text-ink">{title}</h2>
        <p className="mt-1 text-sm text-muted">{subtitle}</p>
      </div>
    </header>
  )
}

// Tarjeta seleccionable (franja horaria y pago)
function Choice({ active, onClick, children }) {
  return (
    <button type="button" aria-pressed={active} onClick={onClick}
      className={`relative flex flex-col items-start justify-start rounded-xl border-2 bg-sand p-4 text-left text-ink transition ${
        active ? 'border-primary' : 'border-transparent hover:bg-blush'
      }`}>
      {active
        ? <CircleCheck className="absolute top-3 right-3 size-4 text-primary" />
        : <span className="absolute top-3 right-3 size-4 rounded-full bg-secondary/20" />}
      {children}
    </button>
  )
}

function Check({ checked, onChange, title, children }) {
  return (
    <label className="flex cursor-pointer gap-3 rounded-xl bg-sand p-4">
      <input type="checkbox" checked={checked} onChange={(e) => onChange(e.target.checked)} className="mt-0.5 size-4 shrink-0 accent-primary" />
      <span>
        <span className="block text-[13px] font-semibold text-ink">{title}</span>
        <span className="mt-0.5 block text-xs leading-relaxed text-muted">{children}</span>
      </span>
    </label>
  )
}

function Sender({ label, value }) {
  return (
    <div className="min-w-0 rounded-lg bg-white px-3 py-2.5">
      <dt className="text-[10px] uppercase tracking-wider text-muted">{label}</dt>
      <dd className="mt-1 truncate text-[13px] font-semibold text-ink" title={value}>{value || '—'}</dd>
    </div>
  )
}

function FieldError({ text }) {
  return text ? <span className="mt-1.5 block text-xs font-medium normal-case tracking-normal text-red-600">{text}</span> : null
}
