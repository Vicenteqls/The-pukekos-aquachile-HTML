import { useState, useEffect, useCallback, useRef } from 'react'
import { obtenerOfertasApi, postularOfertaApi } from '../services/api'
import logoAqua from '../assets/logo-aquachile.png'

export default function PortalEmpleosPage({ onIrLogin, mostrarAccesoIntranet = true }) {
  const isMountedRef = useRef(true)
  const [ofertas, setOfertas] = useState([])
  const [cargando, setCargando] = useState(true)
  const [error, setError] = useState('')

  const [busqueda, setBusqueda] = useState('')
  const [categoriaSel, setCategoriaSel] = useState('Todas')
  const [modalidadSel, setModalidadSel] = useState('Todas')

  const [ofertaDetalle, setOfertaDetalle] = useState(null)
  const [ofertaPostular, setOfertaPostular] = useState(null)

  const [nombre, setNombre] = useState('')
  const [correo, setCorreo] = useState('')
  const [telefono, setTelefono] = useState('')
  const [archivoCv, setArchivoCv] = useState(null)
  const [enviando, setEnviando] = useState(false)
  const [errorPostulacion, setErrorPostulacion] = useState('')
  const [erroresCampo, setErroresCampo] = useState({ nombre: '', correo: '', telefono: '', cv: '' })
  const [exitoPostulacion, setExitoPostulacion] = useState(null)

  useEffect(() => {
    isMountedRef.current = true
    return () => {
      isMountedRef.current = false
    }
  }, [])

  const cargarOfertas = useCallback(async () => {
    if (!isMountedRef.current) return
    setCargando(true)
    setError('')
    try {
      const data = await obtenerOfertasApi({
        busqueda,
        categoria: categoriaSel,
        modalidad: modalidadSel,
        estado: 'Publicada'
      })
      if (isMountedRef.current) {
        setOfertas(data)
      }
    } catch {
      if (isMountedRef.current) {
        setError('No fue posible conectar con el servidor. Revisa la conexión e inténtalo nuevamente.')
      }
    } finally {
      if (isMountedRef.current) {
        setCargando(false)
      }
    }
  }, [busqueda, categoriaSel, modalidadSel])

  useEffect(() => {
    cargarOfertas()
  }, [cargarOfertas])

  const handleBuscar = (e) => {
    e.preventDefault()
    cargarOfertas()
  }

  const abrirModalPostulacion = (oferta) => {
    setOfertaDetalle(null)
    setOfertaPostular(oferta)
    setNombre('')
    setCorreo('')
    setTelefono('')
    setArchivoCv(null)
    setErrorPostulacion('')
    setErroresCampo({ nombre: '', correo: '', telefono: '', cv: '' })
    setExitoPostulacion(null)
  }

  const handleArchivoChange = (e) => {
    const file = e.target.files[0]
    if (!file) {
      setArchivoCv(null)
      return
    }

    const permitidos = ['.pdf', '.docx', '.doc', '.txt']
    const ext = '.' + file.name.split('.').pop().toLowerCase()

    if (!permitidos.includes(ext)) {
      const msg = 'Tipo de archivo no permitido. Solo se aceptan formatos PDF, DOCX, DOC o TXT.'
      setErrorPostulacion(msg)
      setErroresCampo((prev) => ({ ...prev, cv: msg }))
      setArchivoCv(null)
      e.target.value = ''
      return
    }

    if (file.size > 5 * 1024 * 1024) {
      const msg = 'El archivo excede el tamaño máximo permitido de 5MB.'
      setErrorPostulacion(msg)
      setErroresCampo((prev) => ({ ...prev, cv: msg }))
      setArchivoCv(null)
      e.target.value = ''
      return
    }

    setErrorPostulacion('')
    setErroresCampo((prev) => ({ ...prev, cv: '' }))
    setArchivoCv(file)
  }

  const handleSubmitPostulacion = async (e) => {
    e.preventDefault()

    const errs = { nombre: '', correo: '', telefono: '', cv: '' }
    if (!nombre.trim()) errs.nombre = 'El nombre completo es obligatorio.'
    if (!correo.trim()) errs.correo = 'El correo electrónico es obligatorio.'
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(correo.trim())) {
      errs.correo = 'Ingrese un correo electrónico válido.'
    }
    if (!telefono.trim()) errs.telefono = 'El teléfono de contacto es obligatorio.'
    if (!archivoCv) errs.cv = 'Debe adjuntar su currículum vitae en formato PDF, DOCX, DOC o TXT.'

    if (errs.nombre || errs.correo || errs.telefono) {
      setErroresCampo(errs)
      setErrorPostulacion('Todos los campos son obligatorios.')
      return
    }

    if (errs.cv) {
      setErroresCampo(errs)
      setErrorPostulacion('Debe adjuntar su currículum vitae en formato PDF, DOCX o TXT.')
      return
    }

    setErroresCampo({ nombre: '', correo: '', telefono: '', cv: '' })
    setEnviando(true)
    setErrorPostulacion('')

    try {
      const formData = new FormData()
      formData.append('ofertaId', ofertaPostular.id)
      formData.append('nombre', nombre.trim())
      formData.append('correo', correo.trim())
      formData.append('telefono', telefono.trim())
      formData.append('cv', archivoCv)

      const respuesta = await postularOfertaApi(formData)
      setExitoPostulacion({
        ...(respuesta.postulacion || { id: Date.now() }),
        carpetaCodigo: respuesta.carpetaCodigo || '',
        notificacionEmail: respuesta.notificacionEmail || null
      })
    } catch (err) {
      setErrorPostulacion(err.message || 'Error al procesar la postulación.')
    } finally {
      setEnviando(false)
    }
  }

  const categorias = [
    'Todas',
    'Operaciones Centros de Cultivo',
    'Planta de Procesos',
    'Mantenimiento y Salud de Peces',
    'Administración y Logística'
  ]

  return (
    <div className="min-vh-100 d-flex flex-column bg-light">
      <header className="navbar navbar-expand-lg navbar-dark bg-dark border-bottom border-secondary sticky-top shadow-sm">
        <div className="container">
          <div className="d-flex align-items-center gap-2">
            <span className="navbar-brand fw-bold mb-0 d-flex align-items-center">
              <img
                src={logoAqua}
                alt="AquaChile"
                className="aqua-logo-white"
                style={{ height: 26, width: 'auto' }}
              />
              <span className="visually-hidden">AquaChile</span>
            </span>
            <span className="badge bg-aqua text-white d-none d-sm-inline-block">Portal de Empleos</span>
          </div>
          {mostrarAccesoIntranet && (
            <div className="d-flex align-items-center gap-2">
              <button
                type="button"
                className="btn btn-outline-light btn-sm d-flex align-items-center gap-1 shadow-sm portal-login-button"
                aria-label="Acceso a rol e inicio de sesión"
                onClick={onIrLogin}
              >
                <i className="bi bi-lock-fill text-warning"></i>
                <span>Acceso a rol e inicio de sesión</span>
              </button>
            </div>
          )}
        </div>
      </header>

      <section className="bg-primary text-white py-4 py-md-5 shadow-sm portal-hero">
        <div className="container text-center py-2">
          <span className="badge bg-info text-dark text-uppercase px-3 py-1.5 mb-2 fw-semibold">
            Oportunidades Laborales 2026
          </span>
          <h1 className="display-6 fw-bold mb-2">Desarrolla tu carrera en AquaChile</h1>
          <p className="lead text-white-50 mb-4 mx-auto" style={{ maxWidth: 680 }}>
            Líderes en acuicultura sustentable del sur de Chile. Encuentra tu próxima oportunidad profesional y forma parte de nuestro equipo.
          </p>

          <form onSubmit={handleBuscar} className="mx-auto portal-search-form" style={{ maxWidth: 720 }}>
            <div className="input-group input-group-lg shadow portal-search-input-group">
              <span className="input-group-text bg-white border-0 text-muted">
                <i className="bi bi-search"></i>
              </span>
              <input
                type="text"
                className="form-control border-0"
                placeholder="Buscar por cargo, palabra clave o ubicación..."
                value={busqueda}
                onChange={(e) => setBusqueda(e.target.value)}
              />
              <button type="submit" className="btn btn-aqua btn-buscar-portal fw-bold px-4 d-inline-flex align-items-center justify-content-center gap-1.5">
                <i className="bi bi-search"></i>
                <span>Buscar</span>
              </button>
            </div>
          </form>
        </div>
      </section>

      <main className="container py-4 flex-grow-1">
        <div className="row g-3 mb-4 align-items-center justify-content-between mobile-filter-sticky">
          <div className="col-12 col-md-auto">
            <h2 className="h5 fw-bold mb-0 text-dark d-flex align-items-center gap-2">
              <i className="bi bi-briefcase-fill text-primary"></i>
              <span>Ofertas Vigentes</span>
              <span className="badge bg-secondary rounded-pill fs-7">{ofertas.length}</span>
            </h2>
          </div>
          <div className="col-12 col-md-auto d-flex flex-wrap gap-2 portal-filter-controls">
            <select
              className="form-select form-select-sm portal-filter-select"
              value={categoriaSel}
              onChange={(e) => setCategoriaSel(e.target.value)}
            >
              {categorias.map((cat) => (
                <option key={cat} value={cat}>
                  {cat === 'Todas' ? 'Todas las Categorías' : cat}
                </option>
              ))}
            </select>

            <select
              className="form-select form-select-sm portal-filter-select"
              value={modalidadSel}
              onChange={(e) => setModalidadSel(e.target.value)}
            >
              <option value="Todas">Todas las Modalidades</option>
              <option value="Presencial">Presencial</option>
              <option value="Híbrida">Híbrida</option>
              <option value="Remota">Remota</option>
            </select>
          </div>
        </div>

        {cargando && (
          <div className="text-center py-5">
            <div className="spinner-border text-primary" role="status">
              <span className="visually-hidden">Cargando...</span>
            </div>
            <p className="text-muted mt-2">Cargando ofertas laborales disponibles...</p>
          </div>
        )}

        {error && (
          <div className="alert alert-warning d-flex flex-column flex-sm-row align-items-sm-center justify-content-between gap-2 mb-4" role="alert">
            <div className="d-flex align-items-start gap-2">
              <i className="bi bi-exclamation-triangle-fill flex-shrink-0 mt-1"></i>
              <div>{error}</div>
            </div>
            <button
              type="button"
              className="btn btn-sm btn-outline-warning align-self-start align-self-sm-center"
              onClick={cargarOfertas}
              disabled={cargando}
            >
              <i className="bi bi-arrow-clockwise me-1"></i>
              Reintentar
            </button>
          </div>
        )}

        {!cargando && !error && ofertas.length === 0 && (
          <div className="card text-center p-5 border-0 shadow-sm">
            <i className="bi bi-inbox fs-1 text-muted mb-2"></i>
            <h3 className="h6 text-muted mb-1">No se encontraron ofertas con los filtros aplicados</h3>
            <p className="text-muted small mb-3">Intenta cambiar los términos de búsqueda o filtros de categoría.</p>
            <div>
              <button
                type="button"
                className="btn btn-outline-primary btn-sm"
                onClick={() => {
                  setBusqueda('')
                  setCategoriaSel('Todas')
                  setModalidadSel('Todas')
                }}
              >
                Limpiar filtros
              </button>
            </div>
          </div>
        )}

        {!cargando && ofertas.length > 0 && (
          <div className="row g-3">
            {ofertas.map((o) => (
              <div key={o.id} className="col-12 col-md-6 col-lg-6">
                <div className="card h-100 border-0 shadow-sm hover-shadow transition portal-offer-card">
                  <div className="card-body p-3 p-sm-4 d-flex flex-column">
                    <div className="d-flex justify-content-between align-items-start gap-2 mb-2">
                      <span className="badge bg-light text-primary border border-primary-subtle small">
                        {o.categoriaFamilia}
                      </span>
                      <span className={`badge ${o.modalidad === 'Presencial' ? 'bg-secondary' : 'bg-success'} text-white`}>
                        {o.modalidad}
                      </span>
                    </div>

                    <h3 className="h5 fw-bold text-dark mb-2">{o.cargo}</h3>

                    <div className="text-muted small mb-3 d-flex flex-column gap-1.5">
                      <span className="d-flex align-items-center gap-2">
                        <i className="bi bi-geo-alt-fill text-danger me-1"></i>
                        <span>{o.ubicacion}</span>
                      </span>
                      <span className="d-flex align-items-center gap-2">
                        <i className="bi bi-cash-stack text-success me-1"></i>
                        <span>Rango: <strong>{o.rangoSalarial}</strong></span>
                      </span>
                      <span className="d-flex align-items-center gap-2">
                        <i className="bi bi-people-fill text-info me-1"></i>
                        <span>{o.cupos} vacante{o.cupos > 1 ? 's' : ''} disponible{o.cupos > 1 ? 's' : ''}</span>
                      </span>
                    </div>

                    <p className="card-text text-muted small flex-grow-1 mb-3 line-clamp-3">
                      {o.descripcion}
                    </p>

                    <div className="d-flex gap-2 pt-2 border-top mt-auto">
                      <button
                        type="button"
                        className="btn btn-outline-secondary btn-sm flex-grow-1"
                        onClick={() => setOfertaDetalle(o)}
                      >
                        <i className="bi bi-info-circle me-1"></i>
                        Ver detalle
                      </button>
                      <button
                        type="button"
                        className="btn btn-primary btn-sm flex-grow-1 fw-semibold shadow-sm"
                        onClick={() => abrirModalPostulacion(o)}
                      >
                        <i className="bi bi-send-fill me-1"></i>
                        Postular
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </main>

      {ofertaDetalle && (
        <div className="modal show d-block" tabIndex="-1" style={{ backgroundColor: 'rgba(0,0,0,0.5)' }}>
          <div className="modal-dialog modal-dialog-centered modal-lg modal-dialog-scrollable">
            <div className="modal-content border-0 shadow">
              <div className="modal-header bg-dark text-white">
                <div>
                  <span className="badge bg-info text-dark mb-1">{ofertaDetalle.categoriaFamilia}</span>
                  <h4 className="modal-title h5 fw-bold text-white mb-0">{ofertaDetalle.cargo}</h4>
                </div>
                <button
                  type="button"
                  className="btn-close btn-close-white"
                  aria-label="Cerrar"
                  onClick={() => setOfertaDetalle(null)}
                ></button>
              </div>
              <div className="modal-body p-4">
                <div className="row g-2 mb-3 bg-light p-3 rounded align-items-center">
                  <div className="col-12 small">
                    <strong>Ubicación:</strong> <span className="text-secondary">{ofertaDetalle.ubicacion}</span>
                  </div>
                  <div className="col-12 col-sm-6 small">
                    <strong>Modalidad:</strong> {ofertaDetalle.modalidad}
                  </div>
                  <div className="col-12 col-sm-6 small">
                    <strong>Rango salarial:</strong> {ofertaDetalle.rangoSalarial}
                  </div>
                  <div className="col-12 col-sm-6 small">
                    <strong>Vacantes:</strong> {ofertaDetalle.cupos}
                  </div>
                  <div className="col-12 col-sm-6 small">
                    <strong>Publicada:</strong> {ofertaDetalle.fechaPublicacion}
                  </div>
                </div>

                <h5 className="h6 fw-bold text-dark mt-3 mb-2">Descripción del Cargo</h5>
                <p className="text-muted small mb-3">{ofertaDetalle.descripcion}</p>

                {ofertaDetalle.funcionesPrincipales && (
                  <>
                    <h5 className="h6 fw-bold text-dark mb-2">Funciones Principales</h5>
                    <p className="text-muted small mb-3" style={{ whiteSpace: 'pre-line' }}>
                      {ofertaDetalle.funcionesPrincipales}
                    </p>
                  </>
                )}

                <h5 className="h6 fw-bold text-dark mb-2">Requisitos</h5>
                <p className="text-muted small mb-3" style={{ whiteSpace: 'pre-line' }}>
                  {ofertaDetalle.requisitos}
                </p>

                {ofertaDetalle.beneficios && (
                  <>
                    <h5 className="h6 fw-bold text-dark mb-2">Beneficios</h5>
                    <p className="text-muted small mb-3" style={{ whiteSpace: 'pre-line' }}>
                      {ofertaDetalle.beneficios}
                    </p>
                  </>
                )}
              </div>
              <div className="modal-footer bg-light">
                <button
                  type="button"
                  className="btn btn-secondary btn-sm"
                  onClick={() => setOfertaDetalle(null)}
                >
                  Cerrar
                </button>
                <button
                  type="button"
                  className="btn btn-primary btn-sm fw-semibold"
                  onClick={() => abrirModalPostulacion(ofertaDetalle)}
                >
                  <i className="bi bi-send-fill me-1"></i>
                  Postular a este cargo
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {ofertaPostular && (
        <div className="modal show d-block" tabIndex="-1" style={{ backgroundColor: 'rgba(0,0,0,0.5)' }}>
          <div className="modal-dialog modal-dialog-centered modal-md">
            <div className="modal-content border-0 shadow">
              <div className="modal-header bg-primary text-white">
                <div>
                  <span className="badge bg-aqua text-white mb-1">Formulario de Postulación</span>
                  <h4 className="modal-title h5 fw-bold text-white mb-0">{ofertaPostular.cargo}</h4>
                </div>
                <button
                  type="button"
                  className="btn-close btn-close-white"
                  aria-label="Cerrar"
                  onClick={() => setOfertaPostular(null)}
                ></button>
              </div>

              {exitoPostulacion ? (
                <div className="modal-body p-4 text-center">
                  <div className="text-success mb-3">
                    <i className="bi bi-check-circle-fill display-3"></i>
                  </div>
                  <h5 className="fw-bold mb-2">¡Postulación Enviada con Éxito!</h5>
                  <p className="text-muted small mb-3">
                    Hemos recibido tus antecedentes para el cargo de <strong>{ofertaPostular.cargo}</strong>.
                    Tu currículum vitae ha sido almacenado de forma privada en nuestro repositorio y vinculado a tu solicitud de evaluación.
                  </p>
                  <div className="alert alert-light border small text-start mb-4">
                    <div><strong>Postulante:</strong> {nombre}</div>
                    <div><strong>Correo:</strong> {correo}</div>
                    <div><strong>Archivo CV:</strong> {archivoCv ? archivoCv.name : 'CV adjunto'}</div>
                    {exitoPostulacion.carpetaCodigo && (
                      <div><strong>Carpeta privada asignada:</strong> <code>{exitoPostulacion.carpetaCodigo}</code></div>
                    )}
                    <div><strong>Estado:</strong> Recibida (Pendiente de revisión psicológica)</div>
                  </div>
                  <button
                    type="button"
                    className="btn btn-primary btn-sm px-4 fw-semibold"
                    onClick={() => setOfertaPostular(null)}
                  >
                    Aceptar y Volver al Portal
                  </button>
                </div>
              ) : (
                <form onSubmit={handleSubmitPostulacion} noValidate>
                  <div className="modal-body p-4">
                    {errorPostulacion && (
                      <div className="alert alert-danger small mb-3" role="alert">
                        <i className="bi bi-exclamation-circle me-1"></i>
                        {errorPostulacion}
                      </div>
                    )}

                    <div className="mb-3">
                      <label htmlFor="postulanteNombre" className="form-label small fw-semibold">
                        Nombre Completo *
                      </label>
                      <input
                        id="postulanteNombre"
                        type="text"
                        className={`form-control ${erroresCampo.nombre ? 'is-invalid' : ''}`}
                        placeholder="Ej: Rodrigo Fuentes Morales"
                        value={nombre}
                        onChange={(e) => {
                          setNombre(e.target.value)
                          if (erroresCampo.nombre) setErroresCampo((p) => ({ ...p, nombre: '' }))
                        }}
                        required
                      />
                      {erroresCampo.nombre && (
                        <div className="invalid-feedback d-block">{erroresCampo.nombre}</div>
                      )}
                    </div>

                    <div className="mb-3">
                      <label htmlFor="postulanteCorreo" className="form-label small fw-semibold">
                        Correo Electrónico *
                      </label>
                      <input
                        id="postulanteCorreo"
                        type="email"
                        className={`form-control ${erroresCampo.correo ? 'is-invalid' : ''}`}
                        placeholder="Ej: rodrigo.fuentes@correo.cl"
                        value={correo}
                        onChange={(e) => {
                          setCorreo(e.target.value)
                          if (erroresCampo.correo) setErroresCampo((p) => ({ ...p, correo: '' }))
                        }}
                        required
                      />
                      {erroresCampo.correo && (
                        <div className="invalid-feedback d-block">{erroresCampo.correo}</div>
                      )}
                    </div>

                    <div className="mb-3">
                      <label htmlFor="postulanteTelefono" className="form-label small fw-semibold">
                        Teléfono de Contacto *
                      </label>
                      <input
                        id="postulanteTelefono"
                        type="tel"
                        className={`form-control ${erroresCampo.telefono ? 'is-invalid' : ''}`}
                        placeholder="Ej: +56 9 9123 4567"
                        value={telefono}
                        onChange={(e) => {
                          setTelefono(e.target.value)
                          if (erroresCampo.telefono) setErroresCampo((p) => ({ ...p, telefono: '' }))
                        }}
                        required
                      />
                      {erroresCampo.telefono && (
                        <div className="invalid-feedback d-block">{erroresCampo.telefono}</div>
                      )}
                    </div>

                    <div className="mb-3">
                      <label htmlFor="archivoCv" className="form-label small fw-semibold">
                        Currículum Vitae (CV) *
                      </label>
                      <input
                        id="archivoCv"
                        type="file"
                        className={`form-control ${erroresCampo.cv ? 'is-invalid' : ''}`}
                        accept=".pdf,.docx,.doc,.txt"
                        onChange={handleArchivoChange}
                        required
                      />
                      {erroresCampo.cv && (
                        <div className="invalid-feedback d-block">{erroresCampo.cv}</div>
                      )}
                      <div className="form-text small">
                        Formatos permitidos: PDF, DOCX, DOC o TXT (máximo 5MB).
                      </div>
                    </div>

                    <div className="alert alert-info small py-2 px-3 mb-0 d-flex gap-2 align-items-start">
                      <i className="bi bi-shield-check fs-6 text-primary mt-0.5"></i>
                      <span>
                        Tus antecedentes son confidenciales y se almacenan automáticamente en el servidor para el proceso de selección psicolaboral de AquaChile.
                      </span>
                    </div>
                  </div>

                  <div className="modal-footer bg-light">
                    <button
                      type="button"
                      className="btn btn-secondary btn-sm"
                      onClick={() => setOfertaPostular(null)}
                      disabled={enviando}
                    >
                      Cancelar
                    </button>
                    <button
                      type="submit"
                      className="btn btn-primary btn-sm fw-semibold"
                      disabled={enviando}
                    >
                      {enviando ? (
                        <>
                          <span className="spinner-border spinner-border-sm me-1" role="status"></span>
                          Subiendo CV y registrando...
                        </>
                      ) : (
                        <>
                          <i className="bi bi-check2-circle me-1"></i>
                          Confirmar Postulación
                        </>
                      )}
                    </button>
                  </div>
                </form>
              )}
            </div>
          </div>
        </div>
      )}

      <footer className="bg-white border-top py-3 mt-auto">
        <div className="container d-flex flex-column flex-md-row justify-content-between align-items-center text-muted small text-center text-md-start gap-2">
          <span>
            <strong>AquaChile</strong> · Portal Público de Oportunidades Laborales (Demostración Académica)
          </span>
          <span>DSY1104 Full Stack II · Duoc UC Sede Puerto Montt (VCM 2026)</span>
        </div>
      </footer>
    </div>
  )
}
