// ─────────────────────────────────────────────────────────────
// Dibujos de los objetos que caen dentro de la caja en el modal.
// Regla común: cada objeto está centrado en x = 0 y su BASE está en y = 0
// (crece hacia arriba con y negativas). Así es fácil "apoyarlo" en la caja.
// ─────────────────────────────────────────────────────────────

const LEAF = '#8FA27A'

// Botella genérica (vino y champagne comparten la forma)
function Bottle({ glass, foil, foilH = 9 }) {
  return (
    <g>
      <path d="M-8 0 L-8 -36 Q-8 -44 -3 -48 L-3 -64 L3 -64 L3 -48 Q8 -44 8 -36 L8 0 Z" fill={glass} />
      <rect x="-3.6" y={-64 - foilH + 4} width="7.2" height={foilH} rx="1" fill={foil} />
      <rect x="-7" y="-28" width="14" height="14" rx="1" fill="#F4ECDD" />
      <path d="M-4 -23 H4 M-3 -19 H3" stroke={foil} strokeWidth="1" />
      {/* brillo del vidrio */}
      <rect x="-6" y="-40" width="1.6" height="30" rx="0.8" fill="#fff" opacity="0.18" />
    </g>
  )
}

export const ITEM_ART = {
  // Mini bouquet en jarrón
  vase: () => (
    <g>
      <path d="M0 -22 L-6 -46 M0 -22 L0 -52 M0 -22 L7 -44" stroke="#7C8F6A" strokeWidth="1.6" fill="none" />
      <ellipse cx="-9" cy="-36" rx="4.5" ry="2" fill={LEAF} transform="rotate(-30 -9 -36)" />
      <ellipse cx="9" cy="-34" rx="4.5" ry="2" fill={LEAF} transform="rotate(30 9 -34)" />
      <circle cx="-6" cy="-48" r="6.5" fill="#E8B4BF" /><circle cx="-6" cy="-48" r="2.8" fill="#D68D9E" />
      <circle cx="1" cy="-55" r="5.5" fill="#F6EEE6" /><circle cx="1" cy="-55" r="2" fill="#E9D8A6" />
      <circle cx="8" cy="-46" r="5" fill="#C9B3D9" />
      <path d="M-9 0 Q-13 -12 -6 -20 L-5 -24 L5 -24 L6 -20 Q13 -12 9 0 Z" fill="#F7F3EE" stroke="#E2D9CF" strokeWidth="0.8" />
    </g>
  ),

  // Frasco de cosmético / perfume
  perfume: () => (
    <g>
      <rect x="-9" y="-34" width="18" height="34" rx="3" fill="#F1E7DA" stroke="#D9CBB8" strokeWidth="0.8" />
      <rect x="-7" y="-20" width="14" height="18" rx="2" fill="#E9C9A6" opacity="0.75" />
      <rect x="-3" y="-40" width="6" height="6" fill="#D4AF37" />
      <rect x="-5" y="-49" width="10" height="10" rx="2" fill="#C9A23A" />
    </g>
  ),

  // Cajita de 4 trufas (parada, mostrando las trufas)
  truffles: () => (
    <g>
      <rect x="-15" y="-34" width="30" height="34" rx="2" fill="#4A2C20" />
      <rect x="-12" y="-31" width="24" height="28" rx="1.5" fill="#6B4231" />
      {[[-6, -24, '#3B2116'], [6, -24, '#8A5A3C'], [-6, -11, '#F0E2D0'], [6, -11, '#5C3524']].map(([x, y, c]) => (
        <circle key={`${x}${y}`} cx={x} cy={y} r="4.6" fill={c} />
      ))}
    </g>
  ),

  wine: () => <Bottle glass="#2E3A2B" foil="#6E2238" />,
  champagne: () => <Bottle glass="#1F2A22" foil="#D4AF37" foilH={16} />,

  // Ramillete envuelto en papel kraft
  bouquet: () => (
    <g>
      <ellipse cx="-12" cy="-40" rx="6" ry="2.4" fill={LEAF} transform="rotate(-35 -12 -40)" />
      <ellipse cx="12" cy="-42" rx="6" ry="2.4" fill={LEAF} transform="rotate(35 12 -42)" />
      <circle cx="-7" cy="-46" r="7" fill="#E9B7C2" />
      <circle cx="7" cy="-47" r="7" fill="#F5EDE4" />
      <circle cx="0" cy="-56" r="7" fill="#D98FA2" />
      <circle cx="0" cy="-56" r="3" fill="#C27084" />
      <path d="M-15 -40 L0 0 L15 -40 Q0 -33 -15 -40 Z" fill="#E7D6BE" />
      <rect x="-4.5" y="-17" width="9" height="3.5" rx="1" fill="#7A2E45" />
    </g>
  ),

  // Vela en vaso + cajita de bombones detrás
  candle: () => (
    <g>
      <rect x="5" y="-22" width="20" height="22" rx="1.5" fill="#4A2C20" />
      <circle cx="18" cy="-16" r="3.6" fill="#8A5A3C" /><circle cx="18" cy="-6" r="3.6" fill="#F0E2D0" />
      <rect x="-14" y="-30" width="24" height="30" rx="3" fill="#C98F5A" opacity="0.92" />
      <rect x="-12" y="-28" width="20" height="5" rx="1" fill="#F6EFE4" />
      <line x1="-2" y1="-28" x2="-2" y2="-33" stroke="#3A2A20" strokeWidth="1" />
      <rect x="-10" y="-16" width="16" height="8" rx="1" fill="#F4ECDD" />
    </g>
  ),

  // Ramo abundante de hortensias
  hydrangea: () => (
    <g>
      {[
        [-12, -52, '#B8C7E3'], [-4, -60, '#D7C2E2'], [6, -58, '#B8C7E3'], [13, -50, '#E8B7C4'],
        [-8, -44, '#E8B7C4'], [3, -48, '#C9D5EC'], [10, -42, '#D7C2E2'], [-14, -42, '#C9D5EC'],
        [-2, -66, '#E8B7C4'], [8, -66, '#C9D5EC'],
      ].map(([x, y, c]) => <circle key={`${x}${y}`} cx={x} cy={y} r="6.5" fill={c} />)}
      <path d="M-18 -38 L0 0 L18 -38 Q0 -30 -18 -38 Z" fill="#EDE2D1" />
      <rect x="-5" y="-15" width="10" height="3.5" rx="1" fill="#7A2E45" />
    </g>
  ),

  // Set gourmet: canasta de madera con frascos y queso
  gourmet: () => (
    <g>
      <rect x="-15" y="-40" width="11" height="18" rx="2" fill="#E9B44C" />
      <rect x="-15" y="-43" width="11" height="4" rx="1" fill="#C9A23A" />
      <rect x="-2" y="-44" width="11" height="22" rx="2" fill="#8E3B46" />
      <rect x="-2" y="-47" width="11" height="4" rx="1" fill="#C9A23A" />
      <path d="M10 -24 L24 -24 L24 -36 Z" fill="#F2D48A" />
      <rect x="-20" y="-24" width="46" height="24" rx="2" fill="#B9895B" />
      <path d="M-20 -16 H26 M-20 -8 H26" stroke="#9C6F45" strokeWidth="1" />
    </g>
  ),

  // Licor de autor: botella más ancha y baja, vidrio ámbar y tapón de corcho oscuro
  liquor: () => (
    <g>
      <path d="M-10 0 L-10 -30 Q-10 -36 -4 -38 L-4 -50 L4 -50 L4 -38 Q10 -36 10 -30 L10 0 Z" fill="#9A5B2A" />
      <rect x="-5" y="-58" width="10" height="9" rx="2" fill="#3B2116" />
      <rect x="-8" y="-24" width="16" height="12" rx="1" fill="#F4ECDD" />
      <path d="M-5 -20 H5 M-4 -16 H4" stroke="#9A5B2A" strokeWidth="1" />
      <rect x="-8" y="-34" width="1.6" height="30" rx="0.8" fill="#fff" opacity="0.2" />
    </g>
  ),

  // Par de copas, ligeramente abiertas hacia los lados
  glasses: () => (
    <g>
      {[-6, 6].map((x, i) => (
        <g key={x} transform={`rotate(${i ? 8 : -8} ${x} 0)`}>
          <path d={`M${x - 6} -48 Q${x - 6} -30 ${x} -28 Q${x + 6} -30 ${x + 6} -48 Z`}
            fill="#EAF1F2" stroke="#BFCFD2" strokeWidth="0.8" opacity="0.9" />
          <path d={`M${x - 5} -40 Q${x - 4.5} -31 ${x} -30 Q${x + 4.5} -31 ${x + 5} -40 Z`} fill="#F2D48A" opacity="0.7" />
          <line x1={x} y1="-28" x2={x} y2="-3" stroke="#BFCFD2" strokeWidth="1.4" />
          <ellipse cx={x} cy="-1.5" rx="6" ry="1.6" fill="#D6E2E4" />
        </g>
      ))}
    </g>
  ),

  // Tabla de quesos parada: cuña de queso + racimo de uvas
  cheese: () => (
    <g>
      <circle cx="0" cy="-33" r="3.2" fill="none" stroke="#A97E52" strokeWidth="2" />
      <rect x="-18" y="-30" width="36" height="30" rx="3" fill="#C49A6C" />
      <path d="M-14 -6 L-14 -20 L4 -12 L4 -6 Z" fill="#F2D48A" />
      <circle cx="-9" cy="-12" r="1.5" fill="#E2BC5E" />
      <circle cx="-4" cy="-9" r="1.2" fill="#E2BC5E" />
      {[[9, -8], [13, -8], [7, -12], [11, -12], [15, -12], [9, -16], [13, -16]].map(([x, y]) => (
        <circle key={`${x}${y}`} cx={x} cy={y} r="2.2" fill="#7A3E5A" />
      ))}
    </g>
  ),

  // Sobre con lacre (la tarjeta)
  card: () => (
    <g transform="rotate(-6)">
      <rect x="-14" y="-24" width="28" height="24" rx="1.5" fill="#F7F0E4" stroke="#E2D6C3" strokeWidth="0.8" />
      <path d="M-14 -24 L0 -11 L14 -24" fill="none" stroke="#E2D6C3" strokeWidth="0.9" />
      <circle cx="0" cy="-11" r="4" fill="#7A2E45" />
      <circle cx="0" cy="-11" r="2" fill="#5E2135" />
    </g>
  ),
}
