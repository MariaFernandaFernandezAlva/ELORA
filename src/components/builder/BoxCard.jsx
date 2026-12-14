import { ArrowUpRight, Check, CircleCheck, PackageOpen, Sparkles } from 'lucide-react'
import BoxIllustration from './art/BoxIllustration.jsx'
import { ColorSwatch, DesignSwatch, SwatchRow } from './Swatches.jsx'
import { BOX_COLORS, BOX_DESIGNS, formatPrice, getColor, getDesign } from '../../data/boxes.js'

// ─────────────────────────────────────────────────────────────
// Tarjeta de una caja. No guarda estado propio: todo llega por props
// desde BoxStep (que a su vez lo lee del GiftBuilderContext).
//   box        → datos de boxes.js
//   custom     → { color, design } elegidos en ESTA tarjeta
//   selected   → ¿es la caja elegida?
//   onSelect / onCustomize / onPreview → avisan al padre
// ─────────────────────────────────────────────────────────────

export default function BoxCard({ box, custom, selected, locked, onSelect, onCustomize, onPreview }) {
  const color = getColor(custom.color)
  const design = getDesign(custom.design)

  return (
    <article
      onClick={onSelect} // clic en cualquier parte de la tarjeta = seleccionarla
      className={`relative flex cursor-pointer flex-col rounded-2xl border-2 bg-white p-5 transition-all duration-500 ${locked ? 'opacity-50 grayscale' : ''} ${
        selected
          ? 'border-primary shadow-[0_24px_60px_rgba(74,30,45,0.14)] lg:-translate-y-2'
          : 'border-transparent shadow-[0_1px_2px_rgba(74,30,45,0.04),0_8px_30px_rgba(74,30,45,0.05)] hover:-translate-y-1'
      }` }
    >
      {/* Etiqueta "La más elegida" montada sobre el borde superior */}
      {box.featured && (
        <span className="absolute -top-3 left-1/2 flex -translate-x-1/2 items-center gap-1.5 whitespace-nowrap rounded-full bg-primary px-3 py-1 text-[10px] font-bold uppercase tracking-[0.14em] text-tertiary">
          <Sparkles className="size-3" /> La más elegida
        </span>
      )}

      {/* Cabecera: para qué ocasión es + indicador tipo "radio" */}
      <div className="flex items-center justify-between gap-3">
        <span className="rounded-full bg-blush px-2.5 py-1 text-[10px] font-semibold uppercase tracking-widest text-primary">
          Ideal: {box.ideal}
        </span>
        <span
          aria-hidden="true"
          className={`grid size-5 shrink-0 place-items-center rounded-full transition-all duration-300 ${
            selected ? 'bg-primary text-white' : 'border border-black/10 bg-sand'
          }`}
        >
          {selected && <Check className="size-3" strokeWidth={3} />}
        </span>
      </div>

      {/* Ilustración: cambia al instante con el color y el exterior */}
      <div className="relative mt-4 aspect-4/3 overflow-hidden rounded-xl bg-linear-to-b from-blush/50 via-neutral to-sand">
        <BoxIllustration
          shape={box.shape} color={color.hex} design={design.id}
          label={`${box.name} en ${color.name}, exterior ${design.name}`}
          className="absolute inset-0 size-full p-3 transition-transform duration-700 hover:scale-[1.03]"
        />
        <span className="absolute bottom-2.5 left-2.5 rounded-md bg-ink/70 px-2 py-1 text-[10px] font-semibold text-white backdrop-blur">
          {box.dimensions}
        </span>
        <button
          type="button"
          onClick={(e) => { e.stopPropagation(); onPreview() }} // que abrir el ejemplo no seleccione la tarjeta
          className="absolute right-2.5 bottom-2.5 flex items-center gap-1 rounded-md bg-primary/85 px-2.5 py-1 text-[10px] font-semibold text-tertiary backdrop-blur transition-colors hover:bg-primary"
        >
          Ver ejemplo armado <ArrowUpRight className="size-3" />
        </button>
      </div>

      {/* Personalización: 5 colores + 3 exteriores */}
      <div className="mt-4 space-y-5 rounded-xl border border-secondary/20 px-3.5 py-3">
        <SwatchRow label="Color" value={color.name}>
          {BOX_COLORS.map((c) => (
            <ColorSwatch key={c.id} color={c} active={c.id === color.id}
              onPick={() => onCustomize({ color: c.id })} />
          ))}
        </SwatchRow>
        <SwatchRow label="Exterior" value={design.name}>
          {BOX_DESIGNS.map((d) => (
            <DesignSwatch key={d.id} design={d} colorHex={color.hex} active={d.id === design.id}
              onPick={() => onCustomize({ design: d.id })} />
          ))}
        </SwatchRow>
      </div>

      {/* Nombre + capacidad */}
      <div className="mt-5 flex items-center justify-between gap-3">
        <h3 className="text-xl text-ink">{box.name}</h3>
        <span className={`shrink-0 rounded-full px-2.5 py-1 text-[10px] font-bold uppercase tracking-[0.08em] ${selected ? 'bg-blush text-primary' : 'bg-sand text-muted'}`}>
          {box.capacityLabel}
        </span>
        {locked && (
          <p className="mt-2 text-xs font-semibold text-primary">
            Tu cofre tiene más productos de los que entran aquí
          </p>
        )}
      </div>
      <p className="mt-2 text-[13px] leading-relaxed text-muted">{box.description}</p>

      {/* ¿Qué cabe exactamente? */}
      <div className="mt-4 rounded-xl bg-sand/70 p-3.5">
        <p className="flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-[0.12em] text-ink/80">
          <PackageOpen className="size-3.5 text-tertiary" /> ¿Qué cabe exactamente?
        </p>
        <ul className="mt-2.5 space-y-1.5">
          {box.fits.map((f) => (
            <li key={f} className="flex gap-2 text-[12.5px] leading-snug text-ink/80">
              <CircleCheck className="mt-px size-3.5 shrink-0 text-tertiary" /> {f}
            </li>
          ))}
        </ul>
      </div>

      <p className="mt-4 text-[10px] font-bold uppercase tracking-[0.12em] text-ink/70">Incluye en precio base:</p>
      <p className="mt-1 text-[12.5px] leading-relaxed text-muted">{box.includes}</p>

      {/* Pie: precio + botón. mt-auto lo empuja abajo para que las 3 tarjetas alineen */}
      <div className="mt-auto flex items-end justify-between gap-3 border-t border-secondary/20 pt-4">
        <div className="mt-5">
          <p className="text-xs text-muted">Inversión base</p>
          <p className="font-display text-2xl text-ink">
            <span className="text-sm">S/</span> {formatPrice(box.price).replace('S/ ', '')}
          </p>
        </div>
        <button
          type="button"
          onClick={onSelect}
          aria-pressed={selected}
          className={`rounded-full px-4 py-2 text-[10px] font-bold uppercase tracking-[0.12em] transition-all duration-300 ${
            selected ? 'bg-primary text-white' : 'bg-sand text-ink/70 hover:bg-blush hover:text-primary'
          }`}
        >
          {selected ? 'Seleccionado' : 'Seleccionar'}
        </button>
      </div>
    </article>
  )
}
