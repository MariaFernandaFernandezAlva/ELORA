import { getGeometry } from '../../../lib/boxArt.js'
import { BoxBody, BoxLid, BoxShadow } from './BoxParts.jsx'

// Caja CERRADA, usada en las tarjetas y en la barra inferior.
// Orden de dibujo: sombra → cuerpo → tapa (la tapa queda encima del cuerpo).
export default function BoxIllustration({ shape, color, design, label, className = '' }) {
  const VB_W = 240, VB_H = 180 // tamaño del lienzo interno; el SVG se escala solo
  const g = getGeometry(shape, { width: VB_W, height: VB_H })

  return (
    <svg viewBox={`0 0 ${VB_W} ${VB_H}`} className={className} role="img" aria-label={label}>
      <BoxShadow g={g} />
      <BoxBody g={g} color={color} design={design} kind={shape.kind} />
      <BoxLid g={g} color={color} design={design} kind={shape.kind} />
    </svg>
  )
}
