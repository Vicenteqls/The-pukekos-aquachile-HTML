import { useState, useCallback } from 'react'
import './App.css'
import AppNavbar from './components/AppNavbar'
import DashboardPage from './pages/DashboardPage'
import LoginPage from './pages/LoginPage'
import PortalEmpleosPage from './pages/PortalEmpleosPage'
import TutorialGuiadoModal from './components/TutorialGuiadoModal'
import { eliminarToken } from './services/api'

const CLAVE_SESION = 'aquachile_usuario'

function leerSesion() {
  try {
    return JSON.parse(sessionStorage.getItem(CLAVE_SESION))
  } catch {
    return null
  }
}

function App() {
  const [usuario, setUsuario] = useState(leerSesion)
  const [modoVista, setModoVista] = useState(() => (usuario ? 'intranet' : 'portal'))
  const [mostrarTutorial, setMostrarTutorial] = useState(false)

  const irAPortal = useCallback(() => setModoVista('portal'), [])
  const irAIntranet = useCallback(() => setModoVista('intranet'), [])
  const irALogin = useCallback(() => setModoVista('login'), [])

  const handleLogin = useCallback((u) => {
    const { clave: _clave, ...seguro } = u
    try {
      sessionStorage.setItem(CLAVE_SESION, JSON.stringify(seguro))
    } catch { void 0 }
    setUsuario(seguro)
    setModoVista('intranet')
  }, [])

  const handleLogout = useCallback(() => {
    try {
      sessionStorage.removeItem(CLAVE_SESION)
    } catch { void 0 }
    eliminarToken()
    setUsuario(null)
    setModoVista('portal')
  }, [])

  if (!usuario && modoVista === 'login') {
    return (
      <LoginPage
        onLogin={handleLogin}
        onVolverPortal={irAPortal}
      />
    )
  }

  if (!usuario || modoVista === 'portal') {
    return (
      <div className="portal-wrapper">
        {usuario && (
          <div className="portal-preview-bar bg-dark text-white py-1 px-3 text-end small border-bottom border-secondary d-flex justify-content-between align-items-center">
            <span>
              Sesión activa como <strong>{usuario.nombre}</strong> ({usuario.rol})
            </span>
            <button
              type="button"
              className="btn btn-warning btn-sm py-0 px-2 fw-semibold portal-preview-return"
              onClick={irAIntranet}
            >
              Acceso a rol e inicio de sesión
            </button>
          </div>
        )}
        <PortalEmpleosPage
          onIrLogin={usuario ? irAIntranet : irALogin}
          mostrarAccesoIntranet={!usuario}
        />
      </div>
    )
  }

  return (
    <div className="min-vh-100 d-flex flex-column">
      <AppNavbar
        usuario={usuario}
        onLogout={handleLogout}
        onIrPortal={irAPortal}
        onAbrirTutorial={() => setMostrarTutorial(true)}
      />
      <main className="flex-grow-1 py-4 dashboard-main">
        <DashboardPage
          rolActual={usuario.rol}
          onAbrirTutorial={() => setMostrarTutorial(true)}
        />
      </main>
      <TutorialGuiadoModal
        mostrar={mostrarTutorial}
        onCerrar={() => setMostrarTutorial(false)}
        rolActual={usuario.rol}
      />
      <footer className="bg-white border-top py-3 mt-auto">
        <div className="container d-flex flex-column flex-md-row justify-content-between align-items-center text-muted small text-center text-md-start gap-2">
          <span>
            <strong>AquaChile</strong> · MVP Selección Psicolaboral & Portal de Empleos
          </span>
          <span>DSY1104 Full Stack II · Duoc UC Sede Puerto Montt (VCM 2026)</span>
        </div>
      </footer>
    </div>
  )
}

export default App
