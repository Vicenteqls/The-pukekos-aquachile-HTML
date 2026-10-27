import { useState } from 'react'
import './App.css'
import AppNavbar from './components/AppNavbar'
import DashboardPage from './pages/DashboardPage'
import LoginPage from './pages/LoginPage'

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

  const handleLogin = (u) => {
    const { clave: _clave, ...seguro } = u
    try { sessionStorage.setItem(CLAVE_SESION, JSON.stringify(seguro)) } catch { /* sin storage */ }
    setUsuario(seguro)
  }

  const handleLogout = () => {
    try { sessionStorage.removeItem(CLAVE_SESION) } catch { /* sin storage */ }
    setUsuario(null)
  }

  if (!usuario) return <LoginPage onLogin={handleLogin} />

  return (
    <div className="min-vh-100 d-flex flex-column">
      <AppNavbar usuario={usuario} onLogout={handleLogout} />
      <main className="flex-grow-1 py-4">
        <DashboardPage rolActual={usuario.rol} />
      </main>
      <footer className="bg-white border-top py-3 mt-auto">
        <div className="container d-flex flex-column flex-md-row justify-content-between align-items-center text-muted small">
          <span>
            <strong>AquaChile</strong> · MVP Académico Evaluación Psicolaboral (Datos Ficticios)
          </span>
          <span>DSY1104 Full Stack II · Duoc UC Sede Puerto Montt (VCM 2026)</span>
        </div>
      </footer>
    </div>
  )
}

export default App