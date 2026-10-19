// Pequeño rótulo superior de cada sección. "icon" es opcional (un componente de lucide-react).
export default function Eyebrow({ icon: Icon, children, className = '' }) {
  return (
    <p className={`eyebrow flex items-center gap-2 ${className}`}>
      {Icon && <Icon className="size-3.5 text-tertiary" strokeWidth={2.2} />}
      {children}
    </p>
  )
}
