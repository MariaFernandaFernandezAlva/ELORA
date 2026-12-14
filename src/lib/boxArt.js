// ─────────────────────────────────────────────────────────────
// Matemática del dibujo de las cajas (sin React).
// Dibujamos la caja en "perspectiva oblicua": la cara frontal es un
// rectángulo y la profundidad se simula desplazando la tapa y el
// costado en diagonal (hacia arriba y a la derecha).
// ─────────────────────────────────────────────────────────────

export const GOLD = '#D4AF37'

// Aclara (amt > 0) u oscurece (amt < 0) un color hex.
// Ej: shade('#6E4B37', -0.2) = el mismo nogal 20% más oscuro → cara lateral en sombra.
export function shade(hex, amt) {
  const n = parseInt(hex.slice(1), 16)
  const r = n >> 16, g = (n >> 8) & 255, b = n & 255   // separa rojo, verde y azul
  const target = amt < 0 ? 0 : 255                     // hacia negro o hacia blanco
  const p = Math.abs(amt)
  const mix = (c) => Math.round((target - c) * p + c)
  return `rgb(${mix(r)}, ${mix(g)}, ${mix(b)})`
}

// ¿El color es claro? (luminancia perceptual). Sirve para elegir una cinta que contraste.
export function isLight(hex) {
  const n = parseInt(hex.slice(1), 16)
  const r = n >> 16, g = (n >> 8) & 255, b = n & 255
  return (0.299 * r + 0.587 * g + 0.114 * b) / 255 > 0.55
}

// Cinta burdeos sobre cajas claras; cinta champagne sobre cajas oscuras
export const ribbonColor = (hex) => (isLight(hex) ? '#7A2E45' : '#E8D3A8')

// Convierte [[x,y], [x,y]...] al texto que pide el atributo "points" de <polygon>
export const poly = (pts) => pts.map(([x, y]) => `${x.toFixed(1)},${y.toFixed(1)}`).join(' ')

// Calcula todas las medidas de una caja dentro de un lienzo.
// - shape: { w, h, d } de boxes.js
// - scale: para dibujarla más grande (en el modal)
// - width/height: tamaño del lienzo (viewBox)
// - bottom: si se indica, apoya la caja a esa altura; si no, la centra.
export function getGeometry(shape, { scale = 1, width, height, bottom, offsetX = 0 }) {
  const W = shape.w * scale            // ancho de la cara frontal
  const H = shape.h * scale            // alto de la caja
  const D = shape.d * scale            // profundidad
  const dx = D * 0.55                  // cuánto se corre a la derecha la parte trasera
  const dy = -D * 0.45                 // cuánto sube la parte trasera (negativo = arriba)
  const x0 = (width - (W + dx)) / 2 + offsetX   // esquina superior izquierda del frente
  const y0 = bottom != null ? bottom - H : (height - (H - dy)) / 2 - dy
  const lidH = H * 0.26                // alto de la franja de la tapa

  // P(u, v): un punto sobre el plano superior. u = 0..1 a lo ancho, v = 0..1 hacia el fondo.
  const P = (u, v) => [x0 + u * W + v * dx, y0 + v * dy]
  // S(v, t): un punto sobre el costado derecho. v = 0..1 hacia el fondo, t = 0..1 hacia abajo.
  const S = (v, t) => [x0 + W + v * dx, y0 + v * dy + t * H]

  return { W, H, D, dx, dy, x0, y0, lidH, lidT: lidH / H, P, S }
}
