import { useState } from 'react'
import { Navigate, Route, Routes, useNavigate } from 'react-router-dom'
import './App.css'
import { DatosProvider } from './context/DatosContext'
import MainLayout from './layout/MainLayout'
import LoginPage from './pages/LoginPage'
import ResumenPage from './pages/ResumenPage'
import CandidatosPage from './pages/CandidatosPage'
import SolicitudesPage from './pages/SolicitudesPage'
import NotFoundPage from './pages/NotFoundPage'

const CLAVE_SESION = 'aquachile_usuario'

function leerSesion() {
  try {
    return JSON.parse(sessionStorage.getItem(CLAVE_SESION))
  } catch {
    return null
  }
}

function App() {
  // RF01: cada rol inicia sesión por separado (usuarios simulados)
  const [usuario, setUsuario] = useState(leerSesion)
  const navigate = useNavigate()

  const handleLogin = (u) => {
    const { clave: _clave, ...seguro } = u
    try { sessionStorage.setItem(CLAVE_SESION, JSON.stringify(seguro)) } catch { /* sin storage */ }
    setUsuario(seguro)
    navigate('/', { replace: true })
  }

  const handleLogout = () => {
    try { sessionStorage.removeItem(CLAVE_SESION) } catch { /* sin storage */ }
    setUsuario(null)
    navigate('/login', { replace: true })
  }

  // Rutas protegidas: sin sesión solo se puede acceder a /login
  if (!usuario) {
    return (
      <Routes>
        <Route path="/login" element={<LoginPage onLogin={handleLogin} />} />
        <Route path="*" element={<Navigate to="/login" replace />} />
      </Routes>
    )
  }

  return (
    <DatosProvider>
      <Routes>
        <Route path="/login" element={<Navigate to="/" replace />} />
        <Route element={<MainLayout usuario={usuario} onLogout={handleLogout} />}>
          <Route index element={<ResumenPage />} />
          <Route path="candidatos" element={<CandidatosPage />} />
          <Route path="solicitudes" element={<SolicitudesPage />} />
          <Route path="solicitudes/:id" element={<SolicitudesPage />} />
          <Route path="*" element={<NotFoundPage />} />
        </Route>
      </Routes>
    </DatosProvider>
  )
}

export default App
