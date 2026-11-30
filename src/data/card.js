// ─────────────────────────────────────────────────────────────
// Datos del Paso 3 "Personaliza tu carta".
// Para cambiar textos, sugerencias o colores de sello no tocas los componentes.
// ─────────────────────────────────────────────────────────────
import { Cake, Crown, Flower, Flower2, HandHeart, Heart, Leaf, Sparkles, Trophy } from 'lucide-react'

export const MESSAGE_MAX = 300 // caracteres que caben cómodos en la tarjeta
export const NAME_MAX = 40

// Motivos. "heading" es el encabezado impreso en la carta.
export const MOTIVES = [
  {
    id: 'cumpleanos', name: 'Cumpleaños', hint: 'Celebración & vida', icon: Cake,
    heading: 'Celebración de cumpleaños',
    suggestions: [
      'Que este nuevo año de vida florezca con tanta gracia, luz y alegría como tú regalas cada día. Con todo mi cariño.',
      'Celebrando cada paso, cada risa y la fortuna de coincidir contigo. ¡Feliz cumpleaños!',
      'Por los momentos que aún faltan por brindar. Que este año te sorprenda bonito.',
    ],
  },
  {
    id: 'aniversario', name: 'Aniversario', hint: 'Amor & alianza', icon: Heart,
    heading: 'Nuestro aniversario',
    suggestions: [
      'Un año más eligiéndote, y volvería a hacerlo en cada vida. Feliz aniversario, mi amor.',
      'Gracias por hacer de lo cotidiano algo extraordinario. Lo mejor de mi historia eres tú.',
      'Por todo lo que hemos construido y todo lo que aún soñamos juntos. Siempre contigo.',
    ],
  },
  {
    id: 'gratitud', name: 'Gratitud', hint: 'Aprecio sincero', icon: HandHeart,
    heading: 'Con gratitud',
    suggestions: [
      'Hay gestos que no se olvidan, y el tuyo es uno de ellos. Gracias de corazón.',
      'Gracias por estar, por escuchar y por tu generosidad sin medida. Este detalle es para ti.',
      'Una pequeña forma de decirte lo mucho que valoro todo lo que haces.',
    ],
  },
  {
    id: 'exito', name: 'Éxito & Brindis', hint: 'Nuevos retos', icon: Trophy,
    heading: 'Un brindis por tu éxito',
    suggestions: [
      '¡Lo lograste! Cada esfuerzo tuyo merecía este brindis. Felicidades.',
      'Que este logro sea el primero de muchos. Brindo por tu talento y tu constancia.',
      'Para el nuevo capítulo que comienzas: que venga lleno de aciertos.',
    ],
  },
  {
    id: 'condolencias', name: 'Condolencias', hint: 'Abrazo fraterno', icon: Flower2,
    heading: 'Con nuestro más sentido pésame',
    suggestions: [
      'Acompaño tu dolor con todo mi cariño. Aquí estoy para lo que necesites.',
      'Que los recuerdos más bonitos te den consuelo en estos días. Un abrazo muy fuerte.',
      'No hay palabras suficientes, pero quiero que sepas que cuentas conmigo en este momento.',
    ],
  },
  {
    id: 'porque-si', name: 'Porque sí', hint: 'Amor espontáneo', icon: Sparkles,
    heading: 'Porque sí',
    suggestions: [
      'Sin fecha especial ni motivo aparente: solo pensé en ti y quise que lo supieras.',
      'Porque los días comunes también merecen una sorpresa. Disfrútalo.',
      'Para sacarte una sonrisa hoy. No necesito más razón que esa.',
    ],
  },
]

// Estilos de letra. "className" se aplica al texto de la carta (las clases están en index.css).
export const SCRIPTS = [
  { id: 'plumilla', name: 'Plumilla Inglesa', tag: 'Favorito atelier', hint: 'Trazo clásico caligrafiado a mano alzada.', className: 'script-plumilla' },
  { id: 'letterpress', name: 'Letterpress', tag: 'Boutique press', hint: 'Prensado tipográfico en bajo relieve.', className: 'script-letterpress' },
  { id: 'fluida', name: 'Cursiva Fluida', tag: 'Contemporánea', hint: 'Trazo suave con pincel fino.', className: 'script-fluida' },
]

// Sellos de lacre: color de la cera, color del dibujo y el dibujo de adentro.
export const SEALS = [
  { id: 'borgona', name: 'Borgoña', hint: 'Bordelés atelier', color: '#4A1E2D', ink: '#F2D57E', icon: Crown },
  { id: 'oro', name: 'Oro Imperial', hint: 'Metal pulido', color: '#C9A22E', ink: '#4A1E2D', icon: Sparkles },
  { id: 'rosa', name: 'Rosa Suave', hint: 'Empolvado', color: '#E3B1C0', ink: '#4A1E2D', icon: Flower },
  { id: 'eucalipto', name: 'Eucalipto', hint: 'Verde botánico', color: '#6B7F66', ink: '#F4F1E8', icon: Leaf },
]

export const getMotive = (id) => MOTIVES.find((m) => m.id === id) ?? MOTIVES[0]
export const getScript = (id) => SCRIPTS.find((s) => s.id === id) ?? SCRIPTS[0]
export const getSeal = (id) => SEALS.find((s) => s.id === id) ?? SEALS[0]

// Estado con el que arranca la carta
export const INITIAL_CARD = { motive: 'cumpleanos', script: 'plumilla', seal: 'borgona', to: '', from: '', message: '' }

// ¿Ya están los 3 campos obligatorios? (solo espacios no cuenta)
export const isCardComplete = (card) => [card.to, card.from, card.message].every((v) => v.trim() !== '')
