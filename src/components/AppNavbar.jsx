export default function AppNavbar({ usuario, onLogout }) {
  return (
    <nav className="navbar navbar-expand-lg navbar-dark bg-aqua shadow-sm">
      <div className="container">
        <a className="navbar-brand d-flex align-items-center gap-2 fw-bold" href="#!">
          <i className="bi bi-water fs-4 text-info"></i>
          <div>
            <span>AquaChile</span>
            <span className="badge bg-info text-dark ms-2 fw-semibold" style={{ fontSize: '0.7rem' }}>
              MVP Psicolaboral
            </span>
          </div>
        </a>

        <div className="d-flex align-items-center gap-3 ms-auto text-white">
          <div className="text-end lh-sm d-none d-sm-block">
            <div className="fw-semibold small">{usuario.nombre}</div>
            <div className="text-info" style={{ fontSize: '0.75rem' }}>{usuario.rol}</div>
          </div>
          <button type="button" className="btn btn-outline-light btn-sm" onClick={onLogout}>
            <i className="bi bi-box-arrow-right me-1"></i>Cerrar sesión
          </button>
        </div>
      </div>
    </nav>
  )
}
