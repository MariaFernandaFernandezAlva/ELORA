import { getGeometry } from "../../../lib/boxArt.js";
import { BoxBody, BoxInterior, BoxLid, BoxShadow } from "./BoxParts.jsx";
import { ITEM_ART } from "./GiftItems.jsx";

// ─────────────────────────────────────────────────────────────
// Escena animada del modal "Ejemplo armado".
// Línea de tiempo (las animaciones viven en index.css):
//   0.3s → la tapa se levanta (.anim-lid)
//   1.1s, 1.6s, 2.1s → caen los 3 objetos (.anim-drop)
//   2.9s → aparece la viruta de algodón (.anim-fill)
//
// El truco para que los objetos parezcan ENTRAR en la caja es el
// ORDEN DE DIBUJO: en SVG lo que se dibuja después queda encima.
//   interior → tapa → objetos → viruta → frente de la caja
// Así el frente tapa la parte baja de los objetos.
// ─────────────────────────────────────────────────────────────

const DROP_START = 1.1;

export function getItemDelays(n) {
  const step = n <= 4 ? 0.5 : n <= 6 ? 0.38 : 0.28;
  return Array.from(
    { length: n },
    (_, i) => +(DROP_START + i * step).toFixed(2),
  );
}

export function getItemLayout(n) {
  const spread = (count, from, to) =>
    count === 1
      ? [0.5]
      : Array.from(
          { length: count },
          (_, i) => from + ((to - from) * i) / (count - 1),
        );

  if (n <= 4) return spread(n, 0.2, 0.8).map((u) => ({ u, v: 0.55, sink: 0.3 }))

  const back = Math.ceil(n / 2);
  const front = n - back;
  return [
    ...spread(back, 0.12, 0.88).map((u) => ({ u, v: 0.8, sink: 0.3 })),
    ...spread(front, 0.2, 0.8).map((u) => ({ u, v: 0.35, sink: 0.12 })),
  ];
}

export default function ExampleScene({ box, color, design }) {
  const VB_W = 340,
    VB_H = 280;
  const g = getGeometry(box.shape, {
    scale: 1.3,
    width: VB_W,
    height: VB_H,
    bottom: VB_H - 28,
    offsetX: -12,
  });

  // Tamaño de los objetos proporcional a la altura de la caja (dibujados a ~70px de alto)
  const n = box.example.items.length
  const delays = getItemDelays(n)
  const layout = getItemLayout(n)
  const itemScale = n <= 4 ? 1 : n <= 6 ? 0.85 : 0.72
  const k = (g.H / 58) * itemScale
  const fillDelay = (delays[n - 1] ?? 2.1) + 0.8

  // Variables CSS que usa la animación de la tapa: cuánto se mueve en x e y
  // La tapa sube 1.4 veces la altura de la caja, pero sin salirse del lienzo (Math.min)
  const lift = Math.min(g.H * 1.4, g.y0 + g.dy - 10);
  const lidVars = { "--lid-x": `${g.dx * 0.35}px`, "--lid-y": `${-lift}px` };

  // Viruta: una fila de óvalos crema sobre el borde frontal
  const shredCount = Math.round(g.W / 7);
  const shreds = Array.from({ length: shredCount }, (_, i) => ({
    cx: g.x0 + 4 + (i * (g.W - 8)) / (shredCount - 1),
    cy: g.y0 - 1 - (i % 3) * 1.3,
    fill: ["#F7F0E4", "#EFE4D2", "#FBF6EE"][i % 3],
  }));

  return (
    <svg
      viewBox={`0 0 ${VB_W} ${VB_H}`}
      className="h-full w-full"
      role="img"
      aria-label={`Animación: ${box.example.items.map((i) => i.label).join(", ")} entrando en la caja ${box.name}`}
    >
      <BoxShadow g={g} />
      <BoxInterior g={g} color={color} />

      {/* Tapa: se levanta y queda flotando detrás */}
      <g className="anim-lid" style={lidVars}>
        <BoxLid g={g} color={color} design={design} kind={box.shape.kind} />
      </g>

      {/* Objetos: el <g> de afuera los ubica; el de adentro hace la caída.
          Se separan porque la animación CSS reemplazaría el "transform" de posición. */}
      {box.example.items.map((item, i) => {
        const { u, v, sink } = { ...layout[i], ...item.pos }
        const [x, y] = g.P(u, v)
        const baseY = y + g.H * sink
        const Art = ITEM_ART[item.art]
        if (!Art) return null
        return (
          <g key={`${item.art}-${i}`} transform={`translate(${x} ${baseY}) scale(${k})`}>
            <g className="anim-drop" style={{ animationDelay: `${delays[i]}s` }}>
              <Art />
            </g>
          </g>
        );
      })}

      {/* Viruta de algodón que aparece al final */}
      <g className="anim-fill" style={{ animationDelay: `${fillDelay}s` }}>
        {shreds.map((s, i) => (
          <ellipse
            key={i}
            cx={s.cx}
            cy={s.cy}
            rx="4.6"
            ry="2.4"
            fill={s.fill}
          />
        ))}
      </g>

      {/* Frente y costado al final: tapan la base de los objetos */}
      <BoxBody g={g} color={color} design={design} kind={box.shape.kind} />
    </svg>
  );
}
