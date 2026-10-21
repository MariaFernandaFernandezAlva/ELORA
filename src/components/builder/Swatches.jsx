import { GOLD, ribbonColor, shade } from '../../lib/boxArt.js'

// ─────────────────────────────────────────────────────────────
// Selectores circulares de color (5) y de exterior (3).
// Usan role="radiogroup"/"radio" para que un lector de pantalla
// entienda que es "elige una opción de varias".
// ─────────────────────────────────────────────────────────────

// Fila con etiqueta a la izquierda ("Color · Nogal") y los círculos a la derecha
export function SwatchRow({ label, value, children }) {
  return (
    <div className="flex items-center justify-between gap-3">
      <p className="min-w-0 truncate text-[10px] font-semibold uppercase tracking-[0.14em] text-muted">
        {label} <span className="font-normal normal-case tracking-normal text-ink/70">· {value}</span>
      </p>
      <div role="radiogroup" aria-label={label} className="flex shrink-0 items-center gap-1.5">
        {children}
      </div>
    </div>
  )
}

// Clases comunes: el seleccionado tiene un anillo burdeos separado por un borde blanco
const ring = (active) =>
  `grid place-items-center rounded-full transition-all duration-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-tertiary ${
    active ? 'ring-2 ring-primary ring-offset-2 ring-offset-white scale-105' : 'ring-1 ring-black/10 hover:scale-110'
  }`

export function ColorSwatch({ color, active, onPick }) {
  return (
    <button
      type="button" role="radio" aria-checked={active} aria-label={color.name} title={color.name}
      onClick={onPick}
      className={`size-5 ${ring(active)}`}
      style={{ backgroundColor: color.hex }}
    />
  )
}

// Cada círculo de exterior es una mini vista del diseño, pintada con el color actual
export function DesignSwatch({ design, colorHex, active, onPick }) {
  const rib = ribbonColor(colorHex)
  return (
    <button
      type="button" role="radio" aria-checked={active} aria-label={design.name} title={`${design.name}: ${design.hint}`}
      onClick={onPick}
      className={`size-6 overflow-hidden ${ring(active)}`}
    >
      <svg viewBox="0 0 24 24" className="size-full">
        <circle cx="12" cy="12" r="12" style={{ fill: colorHex, transition: 'fill .5s' }} />
        {design.id === 'liso' && <circle cx="12" cy="12" r="6.5" fill="none" stroke={shade(colorHex, -0.18)} strokeWidth="1" />}
        {design.id === 'lazo' && (
          <g fill={rib}>
            <rect x="10.5" y="0" width="3" height="24" />
            <rect x="0" y="10.5" width="24" height="3" />
            <circle cx="12" cy="12" r="3" />
          </g>
        )}
        {design.id === 'monograma' && (
          <g>
            <circle cx="12" cy="12" r="7.5" fill="none" stroke={GOLD} strokeWidth="1" />
            <circle cx="12" cy="12" r="3.2" fill={GOLD} />
          </g>
        )}
      </svg>
    </button>
  )
}
