// Página temporal: aquí se listarán los pedidos del usuario
export default function Orders() {
  return (
    <main className="mx-auto flex min-h-[80vh] max-w-3xl flex-col items-center justify-center px-5 pt-28 text-center">
      <p className="eyebrow">Historial de pedidos</p>
      <h1 className="mt-4 text-4xl text-primary">Aún no tienes cofres enviados.</h1>
      <p className="mt-4 text-muted">Aquí verás cada regalo que diseñes y su estado de entrega.</p>
    </main>
  )
}
