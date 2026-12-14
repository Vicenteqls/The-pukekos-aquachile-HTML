import { useState } from 'react'
import { USUARIOS, autenticar } from '../data/usuarios'
import { loginApi, loginEntraSimuladoApi } from '../services/api'
import logoAqua from '../assets/logo-aquachile.png'

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

export default function LoginPage({ onLogin, onVolverPortal }) {
  const [rolSel, setRolSel] = useState(USUARIOS[0].rol)
  const [correo, setCorreo] = useState('')
  const [clave, setClave] = useState('')
  const [verClave, setVerClave] = useState(false)
  const [cargando, setCargando] = useState(false)
  const [error, setError] = useState('')
  const [erroresCampo, setErroresCampo] = useState({ correo: '', clave: '' })

  const usuarioDemoRol = USUARIOS.find((u) => u.rol === rolSel) || USUARIOS[0]

  const elegirRol = (rol) => {
    setRolSel(rol)
    setCorreo('')
    setClave('')
    setError('')
    setErroresCampo({ correo: '', clave: '' })
  }

  const autocompletar = () => {
    setCorreo(usuarioDemoRol.correo)
    setClave(usuarioDemoRol.clave)
    setError('')
    setErroresCampo({ correo: '', clave: '' })
  }

  const validarCampos = () => {
    const errs = { correo: '', clave: '' }
    if (!correo.trim()) {
      errs.correo = 'Debe ingresar su correo electrónico institucional.'
    } else if (!EMAIL_REGEX.test(correo.trim())) {
      errs.correo = 'Ingrese un correo electrónico con formato válido.'
    }
    if (!clave) {
      errs.clave = 'Debe ingresar su contraseña.'
    }
    setErroresCampo(errs)
    return !errs.correo && !errs.clave
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    if (!validarCampos()) return

    setCargando(true)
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

  const handleEntraIdSimulado = async () => {
    setError('')
    setErroresCampo({ correo: '', clave: '' })

    const correoCorporativo = correo.trim() || usuarioDemoRol.correo
    if (!correoCorporativo.toLowerCase().endsWith('@aquachile.cl')) {
      const msg = 'Acceso corporativo Microsoft Entra ID restringido al dominio @aquachile.cl.'
      setErroresCampo({ correo: msg, clave: '' })
      setError(msg)
      return
    }

    setCargando(true)
    try {
      const data = await loginEntraSimuladoApi(correoCorporativo, rolSel)
      if (data && data.usuario) {
        onLogin({
          ...data.usuario,
          token: data.token,
          authMethod: 'Microsoft Entra ID (Simulado)'
        })
        return
      }
    } catch {
      const coincidencia = USUARIOS.find(
        (u) =>
          u.rol === rolSel &&
          u.correo.toLowerCase() === correoCorporativo.toLowerCase() &&
          u.correo.toLowerCase().endsWith('@aquachile.cl')
      )
      if (coincidencia) {
        onLogin({ ...coincidencia, authMethod: 'Microsoft Entra ID (Simulado)' })
        return
      }
      setError(`La cuenta corporativa "${correoCorporativo}" no coincide con el rol "${rolSel}".`)
    } finally {
      setCargando(false)
    }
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
          <h1 className="h4 fw-bold mb-2">
            <img
              src={logoAqua}
              alt="AquaChile"
              className="aqua-logo-white"
              style={{ height: 42, width: 'auto' }}
            />
          </h1>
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
              <p className="mb-3 d-flex flex-wrap align-items-center justify-content-between gap-2">
                <span>
                  Ingresando como <span className="badge bg-aqua">{rolSel}</span>
                </span>
                <span className="badge bg-light text-secondary border small">
                  <i className="bi bi-shield-lock me-1"></i>Dominio @aquachile.cl
                </span>
              </p>

              <form onSubmit={handleSubmit} noValidate>
                <div className="mb-3">
                  <label htmlFor="correo" className="form-label">Correo</label>
                  <input
                    id="correo"
                    type="email"
                    className={`form-control ${erroresCampo.correo ? 'is-invalid' : ''}`}
                    placeholder="usuario@aquachile.cl"
                    value={correo}
                    onChange={(e) => {
                      setCorreo(e.target.value)
                      if (erroresCampo.correo) setErroresCampo((p) => ({ ...p, correo: '' }))
                    }}
                    autoComplete="username"
                    required
                  />
                  {erroresCampo.correo && (
                    <div className="invalid-feedback d-block">{erroresCampo.correo}</div>
                  )}
                </div>
                <div className="mb-3">
                  <label htmlFor="clave" className="form-label">Contraseña</label>
                  <div className="input-group has-validation">
                    <input
                      id="clave"
                      type={verClave ? 'text' : 'password'}
                      className={`form-control ${erroresCampo.clave ? 'is-invalid' : ''}`}
                      value={clave}
                      onChange={(e) => {
                        setClave(e.target.value)
                        if (erroresCampo.clave) setErroresCampo((p) => ({ ...p, clave: '' }))
                      }}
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
                    {erroresCampo.clave && (
                      <div className="invalid-feedback d-block">{erroresCampo.clave}</div>
                    )}
                  </div>
                </div>

                {error && (
                  <div className="alert alert-danger py-2 small" role="alert">
                    <i className="bi bi-exclamation-triangle me-2"></i>
                    {error}
                  </div>
                )}

                <div className="d-grid gap-2">
                  <button type="submit" className="btn btn-primary w-100 fw-semibold" disabled={cargando}>
                    <i className="bi bi-box-arrow-in-right me-2"></i>
                    {cargando ? 'Iniciando sesión...' : 'Iniciar sesión'}
                  </button>

                  <button
                    type="button"
                    className="btn btn-outline-dark w-100 d-flex align-items-center justify-content-center gap-2"
                    onClick={handleEntraIdSimulado}
                    disabled={cargando}
                  >
                    <i className="bi bi-microsoft text-primary"></i>
                    <span>Acceso Corporativo Microsoft Entra ID (Simulado)</span>
                  </button>
                </div>
              </form>

              <div className="mt-3 pt-3 border-top d-flex flex-wrap align-items-center justify-content-between gap-2">
                <span className="small text-muted">
                  Entorno académico · Cuenta de prueba: <code>{usuarioDemoRol.correo}</code>
                </span>
                <button
                  type="button"
                  className="btn btn-outline-primary btn-sm"
                  onClick={autocompletar}
                >
                  <i className="bi bi-magic me-1"></i>
                  Autocompletar credenciales de prueba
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
