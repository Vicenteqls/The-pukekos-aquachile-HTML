import React, { useState } from 'react'
import { Link, NavLink, useNavigate } from 'react-router-dom'
import { usePsicolaboral } from '../context/PsicolaboralContext'

export default function AppNavbar() {
  const { usuario, logout, solicitudes } = usePsicolaboral()
  const [colapsado, setColapsado] = useState(true)
  const navigate = useNavigate()

  if (!usuario) return null

  const pendientesCount = solicitudes.filter((s) => s.estado === 'Pendiente').length

  const handleLogout = () => {
    logout()
    navigate('/login')
  }

  const toggleNavbar = () => setColapsado(!colapsado)
  const cerrarMenu = () => setColapsado(true)

  return (
    <nav className="navbar navbar-expand-lg navbar-dark bg-aqua shadow-sm sticky-top">
      <div className="container">
        <Link
          className="navbar-brand d-flex align-items-center gap-2 fw-bold"
          to="/"
          onClick={cerrarMenu}
        >
          <i className="bi bi-water fs-4 text-info"></i>
          <div>
            <span>AquaChile</span>
            <span
              className="badge bg-info text-dark ms-2 fw-semibold"
              style={{ fontSize: '0.7rem' }}
            >
              MVP Psicolaboral
            </span>
          </div>
        </Link>

        {/* Botón hamburguesa responsive para móviles (Clase 5) */}
        <button
          className="navbar-toggler border-0"
          type="button"
          aria-controls="navbarPrincipal"
          aria-expanded={!colapsado}
          aria-label="Abrir menú de navegación"
          onClick={toggleNavbar}
        >
          <span className="navbar-toggler-icon"></span>
        </button>

        <div
          className={`collapse navbar-collapse ${colapsado ? '' : 'show'}`}
          id="navbarPrincipal"
        >
          <ul className="navbar-nav me-auto mb-2 mb-lg-0 ms-lg-3 gap-1">
            <li className="nav-item">
              <NavLink
                to="/"
                end
                className={({ isActive }) =>
                  `nav-link d-flex align-items-center gap-1 ${
                    isActive ? 'active fw-bold text-white' : 'text-white-50'
                  }`
                }
                onClick={cerrarMenu}
              >
                <i className="bi bi-speedometer2 me-1"></i>
                Resumen
              </NavLink>
            </li>
            <li className="nav-item">
              <NavLink
                to="/candidatos"
                className={({ isActive }) =>
                  `nav-link d-flex align-items-center gap-1 ${
                    isActive ? 'active fw-bold text-white' : 'text-white-50'
                  }`
                }
                onClick={cerrarMenu}
              >
                <i className="bi bi-people me-1"></i>
                Candidatos
              </NavLink>
            </li>
            <li className="nav-item">
              <NavLink
                to="/solicitudes"
                className={({ isActive }) =>
                  `nav-link d-flex align-items-center gap-1 ${
                    isActive ? 'active fw-bold text-white' : 'text-white-50'
                  }`
                }
                onClick={cerrarMenu}
              >
                <i className="bi bi-clipboard2-check me-1"></i>
                Solicitudes
                {pendientesCount > 0 && (
                  <span
                    className="badge rounded-pill bg-warning text-dark ms-1"
                    title={`${pendientesCount} solicitudes pendientes`}
                  >
                    {pendientesCount}
                  </span>
                )}
              </NavLink>
            </li>
          </ul>

          <div className="d-flex flex-column flex-lg-row align-items-lg-center gap-2 gap-lg-3 text-white pt-2 pt-lg-0 border-top border-lg-0 border-secondary">
            <div className="text-lg-end lh-sm">
              <div className="fw-semibold small">{usuario.nombre}</div>
              <div className="text-info" style={{ fontSize: '0.75rem' }}>
                <i className="bi bi-shield-lock me-1"></i>
                {usuario.rol}
              </div>
            </div>
            <button
              type="button"
              className="btn btn-outline-light btn-sm d-flex align-items-center justify-content-center gap-1"
              onClick={handleLogout}
            >
              <i className="bi bi-box-arrow-right"></i>
              <span>Cerrar sesión</span>
            </button>
          </div>
        </div>
      </div>
    </nav>
  )
}
