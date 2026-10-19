import { useEffect, useRef, useState } from 'react'

// Envuelve cualquier bloque para que aparezca suavemente al entrar en pantalla.
// IntersectionObserver = API del navegador que avisa cuando un elemento se vuelve visible,
// mucho más eficiente que escuchar el evento scroll.
export default function Reveal({ as: Tag = 'div', delay = 0, className = '', children, ...rest }) {
  const ref = useRef(null)
  const [visible, setVisible] = useState(false)

  useEffect(() => {
    const el = ref.current
    if (!el) return
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setVisible(true)
          observer.disconnect() // solo anima una vez
        }
      },
      { threshold: 0.15, rootMargin: '0px 0px -40px 0px' }
    )
    observer.observe(el)
    return () => observer.disconnect()
  }, [])

  return (
    <Tag
      ref={ref}
      className={`reveal ${visible ? 'is-visible' : ''} ${className}`}
      style={{ transitionDelay: `${delay}ms` }} // permite escalonar tarjetas: 0, 120, 240ms...
      {...rest}
    >
      {children}
    </Tag>
  )
}
