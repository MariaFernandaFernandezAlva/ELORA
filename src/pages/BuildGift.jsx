import { useAuth } from '../context/AuthContext.jsx'

// Página temporal: aquí irá el constructor del cofre en la siguiente entrega
export default function BuildGift() {
  const { profile } = useAuth()
  return (
    <main className="mx-auto flex min-h-[80vh] max-w-3xl flex-col items-center justify-center px-5 pt-28 text-center">
      <p className="eyebrow">Arma tu regalo</p>
      <h1 className="mt-4 text-4xl text-primary">Hola, {profile?.full_name.split(' ')[0]}. Tu cofre te espera.</h1>
      <p className="mt-4 text-muted">Muy pronto podrás elegir la caja, los complementos, la carta y el destino.</p>
    </main>
  )
}
