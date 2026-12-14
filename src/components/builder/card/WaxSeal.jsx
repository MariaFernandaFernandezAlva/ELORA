// Sello de lacre: un círculo del color de la cera con un dibujo dentro.
// El tamaño lo decide quien lo usa con className (ej. "size-16").
export default function WaxSeal({ seal, className = 'size-12' }) {
  const Icon = seal.icon
  return (
    <span
      className={`relative grid shrink-0 place-items-center rounded-full shadow-[inset_0_-3px_6px_rgba(0,0,0,0.25),inset_0_2px_4px_rgba(255,255,255,0.3),0_3px_8px_rgba(43,18,25,0.25)] ${className}`}
      style={{ backgroundColor: seal.color, color: seal.ink }}
      aria-hidden="true"
    >
      {/* aro grabado */}
      <span className="absolute inset-[12%] rounded-full border border-current opacity-40" />
      <Icon className="size-[45%]" strokeWidth={1.8} />
    </span>
  )
}
