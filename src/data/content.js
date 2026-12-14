// Todo el texto e imágenes de la página de Inicio en un solo lugar.
// Para cambiar un texto o una foto no tienes que tocar los componentes.
// Las imágenes van en /public/images con estos nombres.

export const IMAGES = {
  hero: '/images/hero.jpg',
  inspiration1: '/images/maison-interior.jpg',
  inspiration2: '/images/petite-interior.jpg',
}

export const WHATSAPP_URL = 'https://wa.me/51987654321'

export const RITUAL_STEPS = [
  {
    number: '01',
    icon: 'box',
    title: 'Selecciona tu cofre',
    text: 'Elige entre maderas nobles de nogal laqueado, roble ahumado o cajas rígidas de papel texturado en tono borgoña profundo con lazos de terciopelo.',
    link: 'Variedades de madera noble',
  },
  {
    number: '02',
    icon: 'flower',
    title: 'Curaduría de complementos',
    text: 'Integra flores botánicas vivas, velas aromáticas de cera de soja, bombonería fina belga y accesorios de autor creados por talleres locales.',
    link: 'Botánica fresca del día',
  },
  {
    number: '03',
    icon: 'pen',
    title: 'Dedicatoria con lacre ceremonial',
    text: 'Plasmamos tus palabras en papel de algodón con plumilla caligráfica, sellada individualmente a mano con cera natural y monograma botánico.',
    link: 'Tinta negra & sello borgoña',
  },
]

export const INSPIRATIONS = [
  {
    tag: 'Cofre de autor · Colección privada',
    title: 'Cofre Étoile Nocturne',
    text: 'Flores silvestres de corte fino, praliné suizo y vela con aroma a higo y maderas.',
    image: IMAGES.inspiration1,
    cta: 'Comenzar con este estilo',
  },
  {
    tag: 'Papelería & Botánica',
    title: 'Cofre Memoria & Lacre',
    text: 'Peonías pálidas, tarjeta de puro algodón y caligrafía de texto extendido.',
    image: IMAGES.inspiration2,
    price: 'S/ 189.00',
    link: 'Ver composición',
  },
]

export const SEALS = [
  {
    icon: 'gem',
    title: 'Materiales premium',
    text: 'Maderas genuinas tratadas a mano, papel de fibra de algodón 300g con bordes desbarbados y lacre botánico natural.',
    badge: 'Autenticidad garantizada',
  },
  {
    icon: 'hand',
    title: 'Entrega protocolar',
    text: 'Mensajería especializada con manipulación en guante blanco, embalaje térmico y coordinación confidencial en destino.',
    badge: 'Cuidado en cada paso',
  },
  {
    icon: 'headset',
    title: 'Coordinación & Trato Directo',
    text: 'Contacto directo y personalizado por WhatsApp antes de realizar cualquier pago. Coordinamos cada detalle de tu creación, confirmamos fotos del cofre y acordamos el método con total confianza.',
    badge: 'Coordinación directa 1-a-1',
  },
]
