import { NavLink, Outlet, useNavigate } from 'react-router-dom'
import AppNavbar from '../components/AppNavbar'
import CandidatoFormModal from '../components/CandidatoFormModal'
import SolicitudFormModal from '../components/SolicitudFormModal'
import { useDatos } from '../context/DatosContext'
import { puedeGestionarCandidatos } from '../utils/permisos'

// Estructura común de las pantallas autenticadas: navbar, pestañas, acciones, modales y pie
export default function MainLayout({ usuario, onLogout }) {
  const navigate = useNavigate()
  const d = useDatos()
  const gestiona = puedeGestionarCandidatos(usuario.rol)

  const TABS = [
    { to: '/', label: 'Resumen', icono: 'bi-speedometer2', end: true },
    { to: '/candidatos', label: 'Candidatos', icono: 'bi-people', n: d.candidatos.length },
    { to: '/solicitudes', label: 'Solicitudes', icono: 'bi-clipboard2-check', n: d.solicitudes.length },
  ]

  return (
    <div className="min-vh-100 d-flex flex-column">
      <AppNavbar usuario={usuario} onLogout={onLogout} />
      <main className="flex-grow-1 py-4">
        <div className="container">
          <div className="d-flex flex-column flex-md-row justify-content-between align-items-md-center mb-4 gap-3">
            <div>
              <h4 className="fw-bold mb-1">Dashboard de Evaluación Psicolaboral</h4>
              <p className="text-muted small mb-0">
                Flujo centralizado de Reclutamiento y Selección · Perfil activo:{' '}
                <strong className="text-primary">{usuario.rol}</strong>
              </p>
            </div>
            {gestiona && (
              <div className="d-flex gap-2">
                <button type="button" className="btn btn-outline-primary" onClick={() => d.abrirModalCandidato()}>
                  <i className="bi bi-person-plus me-1"></i>Registrar Candidato
                </button>
                <button type="button" className="btn btn-primary" onClick={() => d.abrirModalSolicitud()}>
                  <i className="bi bi-plus-circle me-1"></i>Crear Solicitud
                </button>
              </div>
            )}
          </div>

          {d.aviso && (
            <div className="toast-aviso alert alert-success shadow d-flex align-items-center gap-2 mb-0" role="status">
              <i className="bi bi-check-circle-fill"></i>
              {d.aviso}
            </div>
          )}

          <nav aria-label="Secciones">
            <ul className="nav nav-pills nav-tabs-app mb-4 gap-1">
              {TABS.map((t) => (
                <li className="nav-item" key={t.to}>
                  <NavLink
                    to={t.to}
                    end={t.end}
                    className={({ isActive }) => `nav-link d-flex align-items-center gap-2 ${isActive ? 'active' : 'text-secondary'}`}
                  >
                    <i className={`bi ${t.icono}`}></i>
                    {t.label}
                    {t.n !== undefined && <span className="badge rounded-pill bg-secondary bg-opacity-25 text-body">{t.n}</span>}
                  </NavLink>
                </li>
              ))}
            </ul>
          </nav>

          <Outlet context={{ rol: usuario.rol }} />
        </div>
      </main>

      {d.modalCandidato && (
        <CandidatoFormModal
          candidato={d.modalCandidato.candidato}
          onClose={d.cerrarModalCandidato}
          onSave={(form) => {
            d.guardarCandidato(form, d.modalCandidato.candidato)
            d.cerrarModalCandidato()
            navigate('/candidatos')
          }}
        />
      )}
      {d.modalSolicitud && (
        <SolicitudFormModal
          candidatos={d.candidatos}
          candidatoInicial={d.modalSolicitud.candidato}
          onClose={d.cerrarModalSolicitud}
          onSave={(form) => {
            d.crearSolicitud(form)
            d.cerrarModalSolicitud()
            navigate('/solicitudes')
          }}
        />
      )}

      <footer className="bg-white border-top py-3 mt-auto">
        <div className="container d-flex flex-column flex-md-row justify-content-between align-items-center text-muted small">
          <span><strong>AquaChile</strong> · MVP Académico Evaluación Psicolaboral (Datos Ficticios)</span>
          <span>DSY1104 Full Stack II · Duoc UC Sede Puerto Montt (VCM 2026)</span>
        </div>
      </footer>
    </div>
  )
}
