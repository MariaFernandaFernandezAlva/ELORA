import { getGeometry } from "../../../lib/boxArt.js";
import { BoxBody, BoxLid } from "../art/BoxParts.jsx";

// ─────────────────────────────────────────────────────────────
// La caja cerrada baja a una bolsa ÉLORA con el sello de la marca al centro.
//   0.3 s → la caja cae dentro de la bolsa
//   1.7 s → aparece el sello de ÉLORA
// Orden de dibujo (atrás → adelante): asas → fondo de la bolsa → caja → frente de la bolsa → sello.
// Como el frente de la bolsa se dibuja DESPUÉS de la caja, la caja parece estar dentro.
// ─────────────────────────────────────────────────────────────
export const BAG_DURATION = 3.4; // segundos

const GOLD = "#D4AF37";
const BURGUNDY = "#4A1E2D";

export default function BagScene({ box, color, design }) {
  const VB_W = 340,
    VB_H = 300;
  const MOUTH = 130; // altura de la boca de la bolsa

  // Escala la caja para que ocupe siempre el mismo ancho dentro de la bolsa, sea cual sea su forma
  const { w, d } = box.shape;
  const scale = Math.min(1.25, 150 / (w + d * 0.55));
  const base = { scale, width: VB_W, height: VB_H, offsetX: -8 }; // -8: centrado sobre la cara frontal de la bolsa
  const g0 = getGeometry(box.shape, base);
  // Apoyamos la cara frontal justo por encima de la boca: solo asoma la tapa
  const g = getGeometry(box.shape, { ...base, bottom: MOUTH - -30 + g0.H });

  return (
    <svg
      viewBox={`0 0 ${VB_W} ${VB_H}`}
      className="h-full w-full"
      role="img"
      aria-label={`Animación: el cofre ${box.name} cerrado entra en una bolsa ÉLORA con el sello de la marca`}
    >
      <defs>
        <linearGradient id="bag-front" x1="0" x2="1" y1="0" y2="0">
          <stop offset="0" stopColor="#E9DCCB" />
          <stop offset="0.5" stopColor="#F4EBDF" />
          <stop offset="1" stopColor="#E4D5C2" />
        </linearGradient>
      </defs>

      <ellipse
        cx="170"
        cy="286"
        rx="112"
        ry="8"
        fill="#2B1219"
        opacity="0.14"
      />

      {/* Asas */}
      <path
        d={`M128 ${MOUTH} C120 28, 220 28, 212 ${MOUTH}`}
        fill="none"
        stroke={GOLD}
        strokeWidth="3"
        strokeLinecap="round"
      />

      {/* Fondo de la bolsa (se ve por dentro de la boca) */}
      <rect
        x="70"
        y={MOUTH - 8}
        width="200"
        height="160"
        rx="6"
        fill="#C9B59F"
      />

      {/* La caja cerrada: cae y queda con solo la tapa a la vista */}
      <g className="anim-into-bag" style={{ animationDelay: "0.3s" }}>
        <BoxBody g={g} color={color} design={design} kind={box.shape.kind} />
        <BoxLid g={g} color={color} design={design} kind={box.shape.kind} />
      </g>

      {/* Frente de la bolsa */}
      <rect
        x="66"
        y={MOUTH}
        width="192"
        height="154"
        rx="5"
        fill="url(#bag-front)"
      />
      <rect x="66" y={MOUTH} width="192" height="7" rx="3" fill="#DCCBB6" />
      <path
        d={`M66 ${MOUTH + 154 - 6} H258`}
        stroke="#D6C4AE"
        strokeWidth="1"
      />
      {/* Costado plegado de la bolsa (fuelle): da la sensación de volumen */}
      <path
        d={`M258 ${MOUTH} L274 ${MOUTH - 4} L274 ${MOUTH + 146} L258 ${MOUTH + 154} Z`}
        fill="#CDBBA5"
      />
      <path
        d={`M258 ${MOUTH} L274 ${MOUTH - 4}`}
        stroke="#B8A58E"
        strokeWidth="1.2"
      />
      <path
        d={`M266 ${MOUTH - 2} V${MOUTH + 150}`}
        stroke="#BFAD97"
        strokeWidth="0.8"
        strokeDasharray="3 3"
      />

      {/* Sello de ÉLORA en el centro */}
      <g className="anim-pop" style={{ animationDelay: "1.7s" }}>
        {/* Fondo cuadrado: 42 * 2 = 84 de lado | x: 162 - 42 = 120 | y: 208 - 42 = 166 */}
        <rect x="110" y="170" width="110" height="80" rx="4" fill={BURGUNDY} />
        {/* Marco dorado exterior: 37 * 2 = 74 de lado */}
        <rect
          x="115"
          y="175"
          width="100"
          height="70"
          rx="3"
          fill="none"
          stroke={GOLD}
          strokeWidth="1.4"
        />
        <text
          x="166"
          y="208"
          textAnchor="middle"
          fontFamily="'Playfair Display', Georgia, serif"
          fontSize="15"
          letterSpacing="2.6"
          fill={GOLD}
        >
          ÉLORA
        </text>
        <path d="M140 217 H184" stroke={GOLD} strokeWidth="0.6" opacity="0.8" />
        <text
          x="166"
          y="229"
          textAnchor="middle"
          fontFamily="'Plus Jakarta Sans', system-ui, sans-serif"
          fontSize="4.4"
          letterSpacing="1.4"
          fill={GOLD}
        >
          EL ARTE DE REGALAR
        </text>
      </g>
    </svg>
  );
}
