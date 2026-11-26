import { useState } from 'react'
import { USUARIOS, autenticar } from '../data/usuarios'
import { loginApi } from '../services/api'

export default function LoginPage({ onLogin, onVolverPortal }) {
  const [rolSel, setRolSel] = useState(USUARIOS[0].rol)
  const [correo, setCorreo] = useState('')
  const [clave, setClave] = useState('')
  const [verClave, setVerClave] = useState(false)
  const [cargando, setCargando] = useState(false)
  const [error, setError] = useState('')

  const usuarioSel = USUARIOS.find((u) => u.rol === rolSel)

  const elegirRol = (rol) => {
    setRolSel(rol)
    setCorreo('')
    setClave('')
    setError('')
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setCargando(true)
    setError('')

    try {
      const data = await loginApi(correo, clave, rolSel)
      if (data && data.usuario) {
        onLogin({ ...data.usuario, token: data.token })
        return
      }
    } catch {
      const usuarioLocal = autenticar(rolSel, correo, clave)
      if (usuarioLocal) {
        onLogin(usuarioLocal)
        return
      }
      setError(`Credenciales incorrectas para el rol "${rolSel}".`)
    } finally {
      setCargando(false)
    }
  }

  const autocompletar = () => {
    setCorreo(usuarioSel.correo)
    setClave(usuarioSel.clave)
    setError('')
  }

  return (
    <div className="login-wrapper min-vh-100 d-flex align-items-center py-3 py-sm-4">
      <div className="container" style={{ maxWidth: 960 }}>
        {onVolverPortal && (
          <div className="mb-3 text-start">
            <button
              type="button"
              className="btn btn-sm btn-outline-light d-inline-flex align-items-center gap-1"
              onClick={onVolverPortal}
            >
              <i className="bi bi-arrow-left"></i>
              <span>Volver al Portal de Empleos</span>
            </button>
          </div>
        )}
        <div className="text-center text-white mb-3 mb-sm-4">
          <i className="bi bi-water fs-1 text-info mb-1 d-inline-block"></i>
          <h1 className="h4 fw-bold mb-1">AquaChile</h1>
          <p className="mb-0 text-white-50 small">MVP Selección Psicolaboral · Acceso a rol e inicio de sesión</p>
        </div>

        <div className="card border-0 shadow-lg">
          <div className="row g-0">
            <div className="col-md-5 bg-light border-end p-3 p-md-4">
              <h2 className="h6 text-uppercase text-muted fw-bold mb-3">1. Elige tu rol</h2>
              <div className="d-grid gap-2" role="radiogroup" aria-label="Rol de usuario">
                {USUARIOS.map((u) => (
                  <button
                    key={u.rol}
                    type="button"
                    role="radio"
                    aria-checked={u.rol === rolSel}
                    onClick={() => elegirRol(u.rol)}
                    className={`btn text-start d-flex align-items-start gap-2 gap-sm-3 p-2.5 p-sm-3 ${
                      u.rol === rolSel ? 'btn-primary' : 'btn-outline-secondary bg-white'
                    }`}
                  >
                    <i className={`bi ${u.icono} fs-5 fs-sm-4`}></i>
                    <span>
                      <span className="d-block fw-semibold">{u.rol}</span>
                      <span className={`d-block small ${u.rol === rolSel ? 'text-white-50' : 'text-muted'}`}>
                        {u.descripcion}
                      </span>
                    </span>
                  </button>
                ))}
              </div>
            </div>

            <div className="col-md-7 p-3 p-md-4">
              <h2 className="h6 text-uppercase text-muted fw-bold mb-3">2. Ingresa tus credenciales</h2>
              <p className="mb-3">
                Ingresando como <span className="badge bg-aqua">{rolSel}</span>
              </p>

              <form onSubmit={handleSubmit} noValidate>
                <div className="mb-3">
                  <label htmlFor="correo" className="form-label">Correo</label>
                  <input
                    id="correo"
                    type="email"
                    className="form-control"
                    placeholder="usuario@aquachile.cl"
                    value={correo}
                    onChange={(e) => setCorreo(e.target.value)}
                    autoComplete="username"
                    required
                  />
                </div>
                <div className="mb-3">
                  <label htmlFor="clave" className="form-label">Contraseña</label>
                  <div className="input-group">
                    <input
                      id="clave"
                      type={verClave ? 'text' : 'password'}
                      className="form-control"
                      value={clave}
                      onChange={(e) => setClave(e.target.value)}
                      autoComplete="current-password"
                      required
                    />
                    <button
                      type="button"
                      className="btn btn-outline-secondary"
                      onClick={() => setVerClave((v) => !v)}
                      aria-label={verClave ? 'Ocultar contraseña' : 'Mostrar contraseña'}
                    >
                      <i className={`bi ${verClave ? 'bi-eye-slash' : 'bi-eye'}`}></i>
                    </button>
                  </div>
                </div>

                {error && (
                  <div className="alert alert-danger py-2 small" role="alert">
                    <i className="bi bi-exclamation-triangle me-2"></i>
                    {error}
                  </div>
                )}

                <button type="submit" className="btn btn-primary w-100 fw-semibold" disabled={cargando}>
                  <i className="bi bi-box-arrow-in-right me-2"></i>
                  {cargando ? 'Iniciando sesión...' : 'Iniciar sesión'}
                </button>
              </form>

              <div className="alert alert-info small mt-4 mb-0">
                <div className="fw-semibold mb-1">
                  <i className="bi bi-info-circle me-1"></i>Credenciales de demostración
                </div>
                <div><code>{usuarioSel.correo}</code> / <code>{usuarioSel.clave}</code></div>
                <button type="button" className="btn btn-link btn-sm p-0 mt-1" onClick={autocompletar}>
                  Autocompletar
                </button>
              </div>
            </div>
          </div>
        </div>

        <p className="text-center text-white-50 small mt-3 mb-0">
          DSY1104 Full Stack II · Duoc UC Sede Puerto Montt (VCM 2026) · Datos ficticios
        </p>
      </div>
    </div>
  )
}
