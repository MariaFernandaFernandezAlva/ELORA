import { Routes, Route } from 'react-router-dom'
import Navbar from './components/layout/Navbar.jsx'
import Footer from './components/layout/Footer.jsx'
import ConciergeButton from './components/layout/ConciergeButton.jsx'
import AuthModal from './components/auth/AuthModal.jsx'
import ProtectedRoute from './components/auth/ProtectedRoute.jsx'
import Home from './pages/Home.jsx'
import BuildGift from './pages/BuildGift.jsx'
import Orders from './pages/Orders.jsx'

export default function App() {
  return (
    <>
      <Navbar />

      <Routes>
        {/* Pública: cualquiera puede ver el inicio */}
        <Route path="/" element={<Home />} />

        {/* Privadas: si no hay sesión, ProtectedRoute abre el panel de registro */}
        <Route path="/arma-tu-regalo" element={<ProtectedRoute><BuildGift /></ProtectedRoute>} />
        <Route path="/historial" element={<ProtectedRoute><Orders /></ProtectedRoute>} />

        <Route path="*" element={<Home />} />
      </Routes>

      <Footer />
      <ConciergeButton />

      {/* El modal vive una sola vez aquí y se abre desde cualquier parte con openAuth() */}
      <AuthModal />
    </>
  )
}
