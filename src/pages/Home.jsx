import Hero from '../components/home/Hero.jsx'
import Ritual from '../components/home/Ritual.jsx'
import Inspiration from '../components/home/Inspiration.jsx'
import Seals from '../components/home/Seals.jsx'

// La página de Inicio solo ordena las secciones; cada una vive en su propio archivo.
export default function Home() {
  return (
    <main>
      <Hero />
      <Ritual />
      <Inspiration />
      <Seals />
    </main>
  )
}
