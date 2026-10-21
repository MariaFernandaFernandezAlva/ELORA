import { GOLD, poly, ribbonColor, shade } from '../../../lib/boxArt.js'

// ─────────────────────────────────────────────────────────────
// Piezas SVG de la caja. Se separan en "cuerpo", "tapa", "interior"
// y "sombra" porque el modal animado necesita dibujarlas en otro orden
// (la tapa se levanta y los objetos caen ENTRE la tapa y el frente).
//
// Todas reciben:
//   g      → medidas calculadas por getGeometry()
//   color  → hex del color elegido
//   design → 'liso' | 'lazo' | 'monograma'
//   kind   → 'coffret' | 'chest' | 'trunk' (forma de cada caja)
// ─────────────────────────────────────────────────────────────

// style con transición: cuando cambias de color, el relleno se desvanece suave en 0.5s
const fillOf = (c) => ({ fill: c, transition: 'fill 0.5s ease' })

// Sombra suave bajo la caja
export function BoxShadow({ g }) {
  return (
    <ellipse
      cx={g.x0 + (g.W + g.dx) / 2} cy={g.y0 + g.H + 2}
      rx={(g.W + g.dx) * 0.56} ry={7}
      fill="#4A1E2D" opacity="0.1"
    />
  )
}

// Interior oscuro que se ve cuando la tapa está abierta (solo en el modal)
export function BoxInterior({ g, color }) {
  const back = g.P(0, 1), backR = g.P(1, 1)
  const wall = Math.abs(g.dy) * 0.55 // alto visible de la pared trasera interna
  return (
    <g>
      {/* hueco de la caja = el mismo polígono de la tapa, pero muy oscuro */}
      <polygon points={poly([g.P(0, 0), g.P(1, 0), g.P(1, 1), g.P(0, 1)])} style={fillOf(shade(color, -0.5))} />
      {/* pared trasera interna, un poco más clara para dar profundidad */}
      <polygon points={poly([back, backR, [backR[0], backR[1] + wall], [back[0], back[1] + wall]])} style={fillOf(shade(color, -0.28))} />
    </g>
  )
}

// Cuerpo: cara frontal + costado derecho + adornos que van en el cuerpo
export function BoxBody({ g, color, design, kind }) {
  const { x0, y0, W, H, S } = g
  const ribbon = ribbonColor(color)
  const cx = x0 + W / 2                         // centro horizontal del frente
  const bodyTop = y0 + g.lidH                   // donde termina la franja de la tapa
  const sealY = bodyTop + (H - g.lidH) / 2      // centro vertical del frente (bajo la tapa)
  const rw = W * 0.045                          // medio ancho de la cinta
  const b = 0.06                                // medio ancho de la cinta en el costado (0..1)

  return (
    <g>
      {/* Costado derecho (más oscuro = en sombra) */}
      <polygon points={poly([S(0, 0), S(1, 0), S(1, 1), S(0, 1)])} style={fillOf(shade(color, -0.18))} />
      {/* Frente */}
      <rect x={x0} y={y0} width={W} height={H} style={fillOf(color)} />

      {/* ── Exterior: LISO → filete en bajo relieve + marca grabada ── */}
      {design === 'liso' && (
        <g>
          <rect x={x0 + 6} y={bodyTop + 6} width={W - 12} height={H - g.lidH - 12} rx="2"
            fill="none" stroke={shade(color, -0.1)} strokeWidth="0.9" />
          <text x={cx} y={sealY + 2} textAnchor="middle" fontFamily="Playfair Display, serif"
            fontSize={Math.max(5, H * 0.09)} letterSpacing="2" style={fillOf(shade(color, -0.16))}>
            ÉLORA
          </text>
        </g>
      )}

      {/* ── Exterior: LAZO → cinta vertical en el frente y en el costado ── */}
      {design === 'lazo' && (
        <g style={fillOf(ribbon)}>
          <rect x={cx - rw} y={y0} width={rw * 2} height={H} />
          <polygon points={poly([S(0.5 - b, 0), S(0.5 + b, 0), S(0.5 + b, 1), S(0.5 - b, 1)])} opacity="0.85" />
        </g>
      )}

      {/* ── Exterior: MONOGRAMA → filete dorado + sello de lacre con la É ── */}
      {design === 'monograma' && (
        <g>
          <rect x={x0 + 5} y={bodyTop + 5} width={W - 10} height={H - g.lidH - 10} rx="1.5"
            fill="none" stroke={GOLD} strokeWidth="1" />
          <circle cx={cx} cy={sealY} r={Math.min(H * 0.16, 12)} fill="#C9A23A" stroke="#9C7B22" strokeWidth="0.8" />
          <text x={cx} y={sealY + Math.min(H * 0.16, 12) * 0.42} textAnchor="middle"
            fontFamily="Playfair Display, serif" fontSize={Math.min(H * 0.18, 13)} fill="#5A3E12">
            É
          </text>
        </g>
      )}

      {/* Baúl: esquineros metálicos inferiores */}
      {kind === 'trunk' && (
        <g fill="#B08D57">
          <rect x={x0} y={y0 + H - 9} width="9" height="9" />
          <rect x={x0 + W - 9} y={y0 + H - 9} width="9" height="9" />
        </g>
      )}
    </g>
  )
}

// Tapa: plano superior + franja frontal/lateral + adornos de la tapa
export function BoxLid({ g, color, design, kind }) {
  const { x0, y0, W, P, S, lidH, lidT } = g
  const ribbon = ribbonColor(color)
  const cx = x0 + W / 2
  const rw = W * 0.045
  const a = 0.045, b = 0.06 // medios anchos de la cinta sobre la tapa (en 0..1)
  const [bx, by] = P(0.5, 0.5) // centro de la tapa → donde va el moño
  const showClasp = kind !== 'coffret' && design !== 'lazo' // el moño taparía el broche

  return (
    <g>
      {/* sombra que la tapa proyecta sobre el cuerpo */}
      <rect x={x0} y={y0 + lidH} width={W} height="2.5" fill="#000" opacity="0.08" />
      {/* franja lateral y frontal de la tapa */}
      <polygon points={poly([S(0, 0), S(1, 0), S(1, lidT), S(0, lidT)])} style={fillOf(shade(color, -0.12))} />
      <rect x={x0} y={y0} width={W} height={lidH} style={fillOf(shade(color, 0.04))} />
      <line x1={x0} y1={y0 + lidH} x2={x0 + W} y2={y0 + lidH} stroke={shade(color, -0.2)} strokeWidth="0.8" />
      {/* plano superior (más claro = le llega la luz) */}
      <polygon points={poly([P(0, 0), P(1, 0), P(1, 1), P(0, 1)])} style={fillOf(shade(color, 0.12))} />

      {/* LAZO: cinta cruzada sobre la tapa + moño */}
      {design === 'lazo' && (
        <g style={fillOf(ribbon)}>
          <rect x={cx - rw} y={y0} width={rw * 2} height={lidH} />
          <polygon points={poly([S(0.5 - b, 0), S(0.5 + b, 0), S(0.5 + b, lidT), S(0.5 - b, lidT)])} opacity="0.85" />
          <polygon points={poly([P(0.5 - a, 0), P(0.5 + a, 0), P(0.5 + a, 1), P(0.5 - a, 1)])} />
          <polygon points={poly([P(0, 0.5 - b), P(1, 0.5 - b), P(1, 0.5 + b), P(0, 0.5 + b)])} />
          {/* moño: dos lazadas (elipses giradas), colitas y nudo */}
          <ellipse cx={bx - W * 0.075} cy={by - 3} rx={W * 0.085} ry={W * 0.042} transform={`rotate(-18 ${bx - W * 0.075} ${by - 3})`} />
          <ellipse cx={bx + W * 0.075} cy={by - 3} rx={W * 0.085} ry={W * 0.042} transform={`rotate(18 ${bx + W * 0.075} ${by - 3})`} />
          <path d={`M${bx} ${by} l${-W * 0.05} ${W * 0.07} l${W * 0.02} 1 Z M${bx} ${by} l${W * 0.05} ${W * 0.07} l${-W * 0.02} 1 Z`} />
          <circle cx={bx} cy={by - 2} r={W * 0.028} style={fillOf(shade(ribbon, -0.15))} />
        </g>
      )}

      {/* MONOGRAMA: filete dorado interior sobre la tapa */}
      {design === 'monograma' && (
        <polygon points={poly([P(0.06, 0.12), P(0.94, 0.12), P(0.94, 0.88), P(0.06, 0.88)])}
          fill="none" stroke={GOLD} strokeWidth="1" />
      )}

      {/* Broche champagne (Maison y Grand, salvo con lazo) */}
      {showClasp && (
        <rect x={cx - 6} y={y0 + lidH - 5} width="12" height="9" rx="1.5" fill="#D8C08A" stroke="#A88C4C" strokeWidth="0.7" />
      )}

      {/* Baúl: asa de cuero sobre la tapa + esquineros superiores */}
      {kind === 'trunk' && (() => {
        const [x1, y1] = P(0.4, 0.5), [x2, y2] = P(0.6, 0.5)
        return (
          <g>
            <path d={`M${x1} ${y1} C${x1} ${y1 - 12} ${x2} ${y2 - 12} ${x2} ${y2}`} fill="none"
              stroke={shade(color, -0.4)} strokeWidth="3.5" strokeLinecap="round" />
            <g fill="#B08D57">
              <rect x={x0} y={y0} width="9" height="9" />
              <rect x={x0 + W - 9} y={y0} width="9" height="9" />
            </g>
          </g>
        )
      })()}
    </g>
  )
}
