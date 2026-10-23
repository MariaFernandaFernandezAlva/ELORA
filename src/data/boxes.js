// ─────────────────────────────────────────────────────────────
// Datos del Paso 1 "Elige tu caja".
// Todo lo que se muestra en las tarjetas sale de aquí, así que para
// cambiar un precio, un texto o un color no tocas los componentes.
// ─────────────────────────────────────────────────────────────

// Los 5 colores de caja (los círculos de color).
// "hex" es el color base; las caras laterales se oscurecen solas en el dibujo.
export const BOX_COLORS = [
  { id: 'marfil', name: 'Marfil', hex: '#EFE6DA' },
  { id: 'rosa', name: 'Rosa empolvado', hex: '#E5C4CC' },
  { id: 'salvia', name: 'Verde salvia', hex: '#A9B5A0' },
  { id: 'burdeos', name: 'Burdeos', hex: '#5A2335' },
  { id: 'nogal', name: 'Nogal', hex: '#6E4B37' },
]

// Los 3 diseños exteriores (los círculos de abajo).
export const BOX_DESIGNS = [
  { id: 'liso', name: 'Liso minimal', hint: 'Superficie limpia con relieve sutil' },
  { id: 'lazo', name: 'Lazo de satén', hint: 'Cinta cruzada con moño' },
  { id: 'monograma', name: 'Monograma dorado', hint: 'Filete y sello en pan de oro' },
]

// Las 3 cajas.
// - shape: proporciones del dibujo SVG (ancho, alto y profundidad en "unidades de dibujo").
// - defaults: color y exterior con que aparece cada tarjeta al entrar.
// - example: los 3 objetos que caen dentro de la caja en la animación del modal.
export const BOXES = [
  {
    id: 'petite',
    name: 'Petite Coffret',
    ideal: 'Detalle íntimo & agradecimiento',
    price: 45,
    dimensions: '20 × 20 × 12 cm',
    capacityLabel: 'Hasta 3 ítems',
    maxItems: 3,
    description:
      'Cartón rígido estructurado de 2 mm forrado en lino ecológico, con ribbon de satén empolvado y cierre imantado invisible.',
    fits: [
      'Mini bouquet floral fresco en jarrón o saquito',
      'Joya de autor, cosmético botánico o vela pequeña',
      'Caja degustación de 4 trufas finas artesanales',
    ],
    includes: 'Viruta de algodón protectora, caligrafía a mano en tarjeta de algodón y lacre de cera botánico.',
    defaults: { color: 'rosa', design: 'lazo' },
    shape: { w: 96, h: 64, d: 56, kind: 'coffret' },
    layout: { cols: 2, hero: [1, 2] },
    example: {
      items: [
        { art: 'vase', label: 'Mini bouquet' },
        { art: 'perfume', label: 'Cosmético botánico' },
        { art: 'truffles', label: '4 trufas artesanales' },
      ],
      text: 'Una base de viruta de algodón protege las piezas. El mini bouquet se acomoda a un lado; el cosmético y las cuatro trufas completan el interior. La caligrafía a mano, el lacre y la cinta dan el toque final.',
    },
  },
  {
    id: 'maison',
    name: 'Maison Signature',
    ideal: 'Aniversario & pareja',
    featured: true, // muestra la etiqueta "La más elegida"
    price: 75,
    dimensions: '30 × 25 × 15 cm',
    capacityLabel: 'Hasta 5 ítems',
    maxItems: 5,
    description:
      'Madera de pino curada y lacada a mano en el tono que elijas, con forro interior en terciopelo suave y herrajes pulidos champagne.',
    fits: [
      'Botella de vino de autor o espumante premium 750 ml',
      'Ramillete mediano de flores de corte fresco del día',
      'Caja de bombones + vela aromática en vaso cerámico',
    ],
    includes: 'Lecho acolchado en terciopelo, división modulable, tarjeta en sobre sellado con lacre real y cinta de seda.',
    defaults: { color: 'nogal', design: 'monograma' },
    shape: { w: 132, h: 50, d: 62, kind: 'chest' },
    layout: { cols: 3, hero: [1, 2] },
    example: {
      items: [
        { art: 'wine', label: 'Vino de autor' },
        { art: 'bouquet', label: 'Ramillete fresco' },
        { art: 'glasses', label: 'Copas para brindar' },
        { art: 'candle', label: 'Vela & bombones', pos: { u: 0.42 }},
        { art: 'card', label: 'Tarjeta sellada' },
      ],
      text: 'El lecho de terciopelo sostiene la botella, con el ramillete y las copas a su lado. Al frente, la vela con los bombones ocupa el módulo lateral y la tarjeta sellada va encima, lista para ser lo primero que se lea.',
    },
  },
  {
    id: 'grand',
    name: 'Grand Royale',
    ideal: 'Gran celebración o corporativo',
    price: 115,
    dimensions: '42 × 32 × 18 cm',
    capacityLabel: 'Hasta 8–9 ítems',
    maxItems: 9,
    description:
      'Baúl rígido arquitectónico con doble compuerta desplegable, bisagras en bronce envejecido y grabado tipográfico en pan de oro.',
    fits: [
      '2 botellas (licor de autor + champagne reserva)',
      'Ramillete floral abundante de hortensias y peonías',
      'Set gourmet completo (delicatessen, quesos, copas)',
    ],
    includes: 'Forro acolchado multicompartimento, tarjetas personalizadas con membrete y lazo nupcial o corporativo.',
    defaults: { color: 'burdeos', design: 'liso' },
    shape: { w: 150, h: 74, d: 60, kind: 'trunk' },
    layout: { cols: 4, hero: [2, 2] },
    example: {
      items: [
        { art: 'champagne', label: 'Champagne reserva' },
        { art: 'glasses', label: 'Copas de cristal' },
        { art: 'hydrangea', label: 'Hortensias & peonías' },
        { art: 'liquor', label: 'Licor de autor' },
        { art: 'candle', label: 'Vela aromática' },
        { art: 'gourmet', label: 'Set delicatessen' },
        { art: 'cheese', label: 'Tabla de quesos' },
        { art: 'truffles', label: 'Trufas finas' },
        { art: 'card', label: 'Tarjeta con membrete' },
      ],
      text: 'Al fondo, los compartimentos acolchados separan el champagne y el licor; las hortensias van al centro como protagonistas, junto a las copas y la vela. Adelante, el set delicatessen, la tabla de quesos y las trufas completan la composición, y la tarjeta con membrete corona el conjunto.',
    },
  },
]

// ── Pequeñas utilidades para buscar por id y dar formato ──
export const getBox = (id) => BOXES.find((b) => b.id === id) ?? null
export const getColor = (id) => BOX_COLORS.find((c) => c.id === id) ?? BOX_COLORS[0]
export const getDesign = (id) => BOX_DESIGNS.find((d) => d.id === id) ?? BOX_DESIGNS[0]
export const formatPrice = (n) => `S/ ${n.toFixed(2)}`

// Los 4 pasos del constructor (la barra de arriba)
export const STEPS = [
  { id: 'caja', label: 'Elige tu caja' },
  { id: 'productos', label: 'Añadir productos' },
  { id: 'personaliza', label: 'Personaliza' },
  { id: 'confirma', label: 'Confirma' },
]
