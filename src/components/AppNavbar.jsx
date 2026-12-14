import { memo } from 'react'
import logoAqua from '../assets/logo-aquachile.png'

function AppNavbar({ usuario, onLogout, onIrPortal, onAbrirTutorial }) {
  return (
    <nav className="navbar navbar-expand navbar-dark bg-aqua shadow-sm py-2">
      <div className="container">
        <a className="navbar-brand d-flex align-items-center gap-2 fw-bold fs-6 fs-sm-5 mb-0" href="#!">
          <div className="d-flex align-items-center flex-wrap">
            <img
              src={logoAqua}
              alt="AquaChile"
              className="aqua-logo-white"
              style={{ height: 24, width: 'auto' }}
            />
            <span className="visually-hidden">AquaChile</span>
            <span
              className="badge bg-info text-dark ms-2 fw-semibold d-none d-sm-inline-block"
              style={{ fontSize: '0.7rem' }}
            >
              Selección Psicolaboral
            </span>
          </div>
        </a>

        <div className="d-flex align-items-center gap-2 gap-sm-3 ms-auto text-white">
          {onAbrirTutorial && (
            <button
              type="button"
              className="btn btn-sm btn-outline-light d-flex align-items-center gap-1"
              onClick={onAbrirTutorial}
              aria-label="Abrir tutorial guiado"
            >
              <i className="bi bi-compass"></i>
              <span className="d-none d-lg-inline">Tutorial guiado</span>
            </button>
          )}
          {onIrPortal && (
            <button
              type="button"
              className="btn btn-sm btn-outline-info text-white d-flex align-items-center gap-1"
              onClick={onIrPortal}
            >
              <i className="bi bi-globe"></i>
              <span className="d-none d-md-inline">Portal de Empleos</span>
            </button>
          )}

          {usuario && (
            <div className="text-end lh-sm d-none d-sm-block">
              <div className="fw-semibold small text-truncate" style={{ maxWidth: '180px' }}>
                {usuario.nombre}
              </div>
              <div className="text-info" style={{ fontSize: '0.75rem' }}>
                {usuario.rol}
              </div>
            </div>
          )}
          <button
            type="button"
            className="btn btn-outline-light btn-sm btn-nowrap"
            onClick={onLogout}
          >
            <i className="bi bi-box-arrow-right"></i>
            <span className="d-none d-sm-inline">Cerrar sesión</span>
            <span className="d-sm-none">Salir</span>
          </button>
        </div>
      </div>
    </nav>
  )
}

export default memo(AppNavbar)
