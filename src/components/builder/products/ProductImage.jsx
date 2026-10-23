// Foto del producto. Si aún no subiste la imagen a Supabase Storage (image_url = null),
// muestra un degradado según la categoría con la inicial del producto, para que no se vea roto.

const TONES = {
  flores: 'from-blush to-secondary/40',
  chocolates: 'from-sand to-[#c9a68a]/60',
  velas: 'from-[#fbf3e4] to-tertiary/35',
  vino: 'from-secondary/30 to-primary/45',
  accesorios: 'from-neutral to-tertiary/25',
}

export default function ProductImage({ product, className = '', letterClass = 'text-5xl' }) {
  if (product.image_url) {
    return (
      <img
        src={product.image_url}
        alt={product.name}
        loading="lazy"          // el navegador la descarga solo cuando está por verse
        decoding="async"
        className={`h-full w-full object-cover ${className}`}
      />
    )
  }

  return (
    <div
      role="img"
      aria-label={product.name}
      className={`flex h-full w-full items-center justify-center bg-linear-to-br ${TONES[product.category] ?? TONES.accesorios} ${className}`}
    >
      <span className={`font-display italic text-primary/40 ${letterClass}`}>{product.name.charAt(0)}</span>
    </div>
  )
}