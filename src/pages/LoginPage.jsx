import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { USUARIOS, autenticar } from '../data/usuarios'
import { usePsicolaboral } from '../context/PsicolaboralContext'

export default function LoginPage({ onLogin }) {
  const { usuario, login } = usePsicolaboral()
  const navigate = useNavigate()

  const [rolSel, setRolSel] = useState(USUARIOS[0].rol)
  const [correo, setCorreo] = useState('')
  const [clave, setClave] = useState('')
  const [verClave, setVerClave] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    if (usuario) {
      navigate('/', { replace: true })
    }
  }, [usuario, navigate])

  const usuarioSel = USUARIOS.find((u) => u.rol === rolSel) || USUARIOS[0]

  const elegirRol = (rol) => {
    setRolSel(rol)
    setCorreo('')
    setClave('')
    setError('')
  }

  const handleSubmit = (e) => {
    e.preventDefault()
    const authed = autenticar(rolSel, correo, clave)
    if (!authed) {
      setError(`Credenciales incorrectas para el rol "${rolSel}".`)
      return
    }
    if (onLogin) onLogin(authed)
    login(authed)
    navigate('/', { replace: true })
  }

  const autocompletar = () => {
    setCorreo(usuarioSel.correo)
    setClave(usuarioSel.clave)
    setError('')
  }

  return (
    <div className="login-wrapper min-vh-100 d-flex align-items-center py-4">
      <div className="container" style={{ maxWidth: 960 }}>
        <div className="text-center text-white mb-4">
          <i className="bi bi-water display-4 text-info"></i>
          <h1 className="h3 fw-bold mb-1">AquaChile</h1>
          <p className="mb-0 text-white-50">MVP Evaluación Psicolaboral · Inicia sesión según tu rol</p>
        </div>

        <div className="card border-0 shadow-lg">
          <div className="row g-0">
            {/* Selección de rol */}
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
                    className={`btn text-start d-flex align-items-start gap-3 p-3 ${
                      u.rol === rolSel ? 'btn-primary' : 'btn-outline-secondary bg-white'
                    }`}
                  >
                    <i className={`bi ${u.icono} fs-4`}></i>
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

            {/* Formulario */}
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

                <button type="submit" className="btn btn-primary w-100 fw-semibold">
                  <i className="bi bi-box-arrow-in-right me-2"></i>Iniciar sesión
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
