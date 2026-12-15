import { Archive, BadgeCheck, Headset, MapPin, PenLine, Stamp } from 'lucide-react'
import { useGiftBuilder } from '../../../context/GiftBuilderContext.jsx'
import { formatPrice } from '../../../data/boxes.js'
import { getScript, getSeal } from '../../../data/card.js'
import { useCatalog } from '../../../context/CatalogContext.jsx'
import { WHATSAPP_URL } from '../../../data/content.js'
import { expandUnits } from '../../../utils/cofre.js'
import BoxIllustration from '../art/BoxIllustration.jsx'
import ProductImage from '../products/ProductImage.jsx'

const GUARANTEES = [
  { icon: BadgeCheck, text: 'Custodia garantizada con chofer de etiqueta ceremonial.' },
  { icon: MapPin, text: 'Tracking GPS en vivo y fotografía de entrega al momento.' },
  { icon: Headset, text: 'Atención personalizada y segura vía WhatsApp Concierge.' },
]

// Columna derecha del paso 4: todo lo elegido, el desglose y el botón final.
export default function MasterSummary({ recipient, onSeal }) {
  const { selection, items, summary, card, delivery } = useGiftBuilder()
  const { getDistrict, getSlot } = useCatalog()
  const { box, color, design } = selection
  const seal = getSeal(card.seal)
  const district = getDistrict(delivery.district)
  const slot = getSlot(delivery.slot)
  // Estimado para mostrar: el total real lo calcula la base de datos al sellar el pedido
  const total = summary.total + (district?.fee ?? 0) + slot.extra
  const pieces = summary.slots === 1 ? 'pieza' : 'piezas'

  return (
    <div className="space-y-5">
      <section className="card overflow-hidden" aria-label="Resumen del pedido">
        <header className="flex items-center gap-4 bg-primary px-6 py-5 text-white">
          <span className="grid size-11 shrink-0 place-items-center rounded-full bg-[#ffe08a] text-primary"><Archive className="size-5" /></span>
          <div>
            <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-secondary">Atelier Signature</p>
            <h2 className="text-2xl">Resumen Maestro</h2>
          </div>
        </header>

        <div className="space-y-4 p-5">
          <Module number="01" title="Cofre de base" price={formatPrice(box.price)}>
            <div className="flex gap-3">
              <div className="grid size-16 shrink-0 place-items-center rounded-lg bg-white">
                <BoxIllustration shape={box.shape} color={color.hex} design={design.id} label="" className="w-14" />
              </div>
              <div className="min-w-0">
                <h3 className="text-lg leading-tight text-ink">{box.name}</h3>
                <p className="mt-1 text-xs leading-relaxed text-muted">{box.dimensions} • {color.name} · {design.name}</p>
              </div>
            </div>
          </Module>

          <Module number="02" title={`Curaduría (${summary.slots} ${pieces})`} price={formatPrice(summary.itemsTotal)}>
            <ul className="space-y-2">
              {expandUnits(items).map(({ product, key }, i) => (
                <li key={key} className="flex items-center gap-3 rounded-lg bg-white p-2">
                  <div className="size-10 shrink-0 overflow-hidden rounded-md">
                    <ProductImage product={product} letterClass="text-lg" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-[13px] font-semibold text-ink" title={product.name}>{product.name}</p>
                    <p className="truncate text-[11px] text-muted">Ranura {i + 1} • {product.subtitle}</p>
                  </div>
                  <p className="shrink-0 text-[13px] font-semibold text-ink">{formatPrice(product.price)}</p>
                </li>
              ))}
            </ul>
          </Module>

          <Module number="03" title="Caligrafía & lacre" price="Cortesía" gold>
            <div className="rounded-lg bg-neutral p-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <p className="flex items-center gap-2 text-[11px] font-semibold text-ink">
                  <PenLine className="size-3.5" /> {getScript(card.script).name}
                </p>
                <span className="flex items-center gap-1.5 rounded-full bg-primary px-2.5 py-1 text-[10px] font-semibold text-[#ffe08a]">
                  <span className="size-2 rounded-full ring-1 ring-white/60" style={{ backgroundColor: seal.color }} /> Lacre {seal.name}
                </span>
              </div>
              <p className="mt-3 font-display text-[13px] leading-relaxed break-words whitespace-pre-line italic text-ink">“{card.message}”</p>
              <div className="mt-3 flex flex-wrap justify-between gap-2 text-[11px] text-muted">
                <p>Para: <strong className="text-ink">{card.to}</strong></p>
                <p>De: <strong className="text-ink">{card.from}</strong></p>
              </div>
            </div>
          </Module>

          <div className="pt-1">
            <p className="text-[10px] font-bold uppercase tracking-[0.14em] text-muted">Desglose de inversión</p>
            <dl className="mt-2 space-y-1.5 text-[13px]">
              <Row label={`Cofre ${box.name}`} value={formatPrice(box.price)} />
              <Row label={`Complementos (${summary.slots} ${pieces})`} value={formatPrice(summary.itemsTotal)} />
              <Row label="Papelería, caligrafía y lacre" value="S/ 0.00 (Incluido)" gold />
              <Row label="Acondicionamiento y cinta" value="S/ 0.00 (Incluido)" gold />
              <Row label={district ? `Envío (${district.name})` : 'Envío'} value={district ? formatPrice(district.fee) : 'Elige distrito'} />
              {slot.extra > 0 && <Row label={slot.name} value={formatPrice(slot.extra)} />}
            </dl>
          </div>

          <div className="flex items-end justify-between gap-3 rounded-xl bg-sand p-4">
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.14em] text-ink">Total maestro final</p>
              <p className="text-[11px] text-muted">{district ? 'Incluye I.G.V.' : 'Falta sumar el envío'}</p>
            </div>
            <p className="shrink-0 font-display text-3xl text-primary">{formatPrice(total)}</p>
          </div>

          <button type="button" onClick={onSeal} className="btn-primary w-full justify-center rounded-full text-xs uppercase tracking-[0.12em]">
            <Stamp className="size-4 text-tertiary" /> Sellar y preparar pedido
          </button>
          <p className="text-center text-[10px] font-semibold uppercase tracking-widest text-muted">
            Inicia el ritual de armado ceremonial de tu cofre
          </p>

          <ul className="space-y-2 pt-1">
            {GUARANTEES.map(({ icon: Icon, text }) => (
              <li key={text} className="flex items-start gap-2 text-xs text-muted">
                <Icon className="mt-0.5 size-3.5 shrink-0" /> {text}
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="flex items-center gap-4 rounded-2xl bg-sand p-5">
        <span className="grid size-11 shrink-0 place-items-center rounded-full bg-white text-primary"><Headset className="size-5" /></span>
        <div className="min-w-0 flex-1">
          <h3 className="text-lg leading-snug text-ink">¿Deseas personalizar algún detalle extra?</h3>
          <p className="mt-1 text-xs leading-relaxed text-muted">
            {recipient ? `Coordina por WhatsApp botellas especiales o sorpresas para ${recipient}.` : 'Coordina por WhatsApp botellas especiales o solicitudes secretas.'}
          </p>
        </div>
        <a href={WHATSAPP_URL} target="_blank" rel="noreferrer"
          className="shrink-0 rounded-full bg-white px-4 py-2 text-[11px] font-bold uppercase tracking-wider text-ink transition hover:bg-blush">
          Chat
        </a>
      </section>
    </div>
  )
}

function Module({ number, title, price, gold = false, children }) {
  return (
    <div className="rounded-xl bg-sand p-4">
      <div className="mb-3 flex items-center justify-between gap-3">
        <p className="text-[10px] font-bold uppercase tracking-[0.14em] text-muted">Módulo {number} • {title}</p>
        <p className={`shrink-0 text-[13px] font-bold ${gold ? 'uppercase text-[#7a6420]' : 'text-ink'}`}>{price}</p>
      </div>
      {children}
    </div>
  )
}

function Row({ label, value, gold = false }) {
  return (
    <div className="flex justify-between gap-3">
      <dt className="text-muted">{label}:</dt>
      <dd className={`shrink-0 font-semibold ${gold ? 'text-[#7a6420]' : 'text-ink'}`}>{value}</dd>
    </div>
  )
}
