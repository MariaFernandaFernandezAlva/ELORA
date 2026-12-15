import { getGeometry } from '../../../lib/boxArt.js'
import { BoxBody, BoxInterior, BoxLid, BoxShadow } from '../art/BoxParts.jsx'
import { ITEM_ART } from '../art/GiftItems.jsx'
import { getItemLayout } from '../art/ExampleScene.jsx'

// ─────────────────────────────────────────────────────────────
// Cierre del cofre. Empieza donde termina la escena de llenado:
// el cofre abierto, con sus regalos y la tapa levantada. Línea de tiempo:
//   0.4 s → el sobre sellado cae encima de los regalos
//   1.7 s → baja la tapa y los regalos se hunden
//   2.8 s → el lacre sella la tapa
// Orden de dibujo (atrás → adelante): interior → contenido → frente → tapa → lacre.
// ─────────────────────────────────────────────────────────────
export const CLOSE_DURATION = 3.8 // segundos

export default function CloseScene({ box, items, color, design, seal }) {
  const VB_W = 340, VB_H = 280 // mismas medidas que ExampleScene para que el cambio de escena no "salte"
  const g = getGeometry(box.shape, { scale: 1.3, width: VB_W, height: VB_H, bottom: VB_H - 28, offsetX: -12 })

  const n = items.length
  const layout = getItemLayout(n)
  const k = (g.H / 58) * (n <= 4 ? 1 : n <= 6 ? 0.85 : 0.72)

  const lift = Math.min(g.H * 1.4, g.y0 + g.dy - 10)
  const lidVars = { '--lid-x': `${g.dx * 0.35}px`, '--lid-y': `${-lift}px`, animationDelay: '1.7s' }

  // Viruta de algodón (igual que en la escena de llenado)
  const shredCount = Math.round(g.W / 7)
  const shreds = Array.from({ length: shredCount }, (_, i) => ({
    cx: g.x0 + 4 + (i * (g.W - 8)) / (shredCount - 1),
    cy: g.y0 - 1 - (i % 3) * 1.3,
    fill: ['#F7F0E4', '#EFE4D2', '#FBF6EE'][i % 3],
  }))

  // El sobre: un rectángulo crema con solapa y el lacre elegido, apoyado sobre los regalos
  const [ex, ey] = g.P(0.5, 0.62)
  const ew = g.W * 0.36
  const eh = ew * 0.64

  // Lacre sobre la tapa, al centro del frente
  const sealR = Math.max(6.5, g.lidH * 0.4)

  return (
    <svg viewBox={`0 0 ${VB_W} ${VB_H}`} className="h-full w-full" role="img"
      aria-label={`Animación: la carta cae dentro del cofre ${box.name}, se cierra la tapa y se sella con lacre`}>
      <BoxShadow g={g} />
      <BoxInterior g={g} color={color} />

      {/* Todo lo que va dentro se hunde cuando baja la tapa */}
      <g className="anim-tuck" style={{ animationDelay: '2.1s' }}>
        {items.map((item, i) => {
          const { u, v, sink } = layout[i]
          const [x, y] = g.P(u, v)
          const Art = ITEM_ART[item.art]
          if (!Art) return null
          return (
            <g key={`${item.art}-${i}`} transform={`translate(${x} ${y + g.H * sink}) scale(${k})`}>
              <Art />
            </g>
          )
        })}
        {shreds.map((s, i) => <ellipse key={i} cx={s.cx} cy={s.cy} rx="4.6" ry="2.4" fill={s.fill} />)}

        {/* El sobre sellado: el <g> de afuera lo ubica y el de adentro hace la caída */}
        <g transform={`translate(${ex} ${ey + g.H * 0.16})`}>
          <g className="anim-drop" style={{ animationDelay: '0.4s' }}>
            <g transform="rotate(-5)">
              <rect x={-ew / 2} y={-eh} width={ew} height={eh} rx="2" fill="#EFE5DA" stroke="#D2C1AE" strokeWidth="0.8" />
              <path d={`M${-ew / 2} ${-eh} L0 ${-eh * 0.42} L${ew / 2} ${-eh}`} fill="#F4ECE3" stroke="#D2C1AE" strokeWidth="0.8" />
              <circle cx="0" cy={-eh * 0.42} r={ew * 0.1} fill={seal.color} />
              <circle cx="0" cy={-eh * 0.42} r={ew * 0.058} fill="none" stroke={seal.ink} strokeWidth="0.7" opacity="0.5" />
            </g>
          </g>
        </g>
      </g>

      <BoxBody g={g} color={color} design={design} kind={box.shape.kind} />

      {/* La tapa vuelve a su lugar */}
      <g className="anim-lid-on" style={lidVars}>
        <BoxLid g={g} color={color} design={design} kind={box.shape.kind} />
      </g>

      {/* Lacre que sella la caja */}
      <g className="anim-stamp" style={{ animationDelay: '2.8s' }}>
        <circle cx={g.x0 + g.W / 2} cy={g.y0 + g.lidH * 0.5} r={sealR} fill={seal.color} stroke="rgba(0,0,0,0.18)" strokeWidth="0.8" />
        <circle cx={g.x0 + g.W / 2} cy={g.y0 + g.lidH * 0.5} r={sealR * 0.62} fill="none" stroke={seal.ink} strokeWidth="0.9" opacity="0.55" />
        <circle cx={g.x0 + g.W / 2 - sealR * 0.28} cy={g.y0 + g.lidH * 0.5 - sealR * 0.3} r={sealR * 0.2} fill="#fff" opacity="0.25" />
      </g>
    </svg>
  )
}
