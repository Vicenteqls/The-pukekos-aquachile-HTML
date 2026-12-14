import { useState, useEffect, useCallback } from 'react'
import {
  obtenerPostulacionesApi,
  descargarCvApi,
  cambiarEstadoPostulacionApi,
  analizarCvIaApi,
  obtenerArchivosCarpetaApi,
  subirArchivoCarpetaApi,
  descargarArchivoCarpetaApi,
  obtenerHistorialNotificacionesApi
} from '../services/api'
import ResultadoIaMarkdown from './ResultadoIaMarkdown'

export default function PostulacionesPanel({ rolActual, onAviso, onAgendarEntrevista }) {
  const [postulaciones, setPostulaciones] = useState([])
  const [cargando, setCargando] = useState(true)
  const [error, setError] = useState('')

  const [busqueda, setBusqueda] = useState('')
  const [filtroEstado, setFiltroEstado] = useState('Todos')

  const [analizandoIaId, setAnalizandoIaId] = useState(null)
  const [resultadoIa, setResultadoIa] = useState(null)
  const [errorIa, setErrorIa] = useState('')

  const [carpetaActiva, setCarpetaActiva] = useState(null)
  const [cargandoCarpeta, setCargandoCarpeta] = useState(false)
  const [tipoDoc, setTipoDoc] = useState('informe_psicolaboral')
  const [textoDoc, setTextoDoc] = useState('')
  const [archivoDoc, setArchivoDoc] = useState(null)
  const [transcripcionAutorizada, setTranscripcionAutorizada] = useState(false)
  const [errorDoc, setErrorDoc] = useState('')
  const [guardandoDoc, setGuardandoDoc] = useState(false)

  const [mostrarHistorialResend, setMostrarHistorialResend] = useState(false)
  const [historialResend, setHistorialResend] = useState([])
  const [cargandoHistorial, setCargandoHistorial] = useState(false)

  const esJefatura = rolActual === 'Jefatura / Contraparte'
  const puedeCambiarEstado =
    !rolActual || rolActual === 'Analista de Reclutamiento' || rolActual === 'Administrador Académico'
  const puedeOperar = !esJefatura

  const cargarPostulaciones = useCallback(async (terminoBusqueda = busqueda) => {
    setCargando(true)
    setError('')
    try {
      const data = await obtenerPostulacionesApi({
        busqueda: terminoBusqueda,
        estado: filtroEstado === 'Todos' ? '' : filtroEstado
      })
      setPostulaciones(data)
    } catch {
      setError('No fue posible cargar el listado de postulaciones desde el backend.')
    } finally {
      setCargando(false)
    }
  }, [busqueda, filtroEstado])

  useEffect(() => {
    cargarPostulaciones()
  }, [cargarPostulaciones])

  const handleDescargarCv = async (p) => {
    try {
      await descargarCvApi(p.id, p.cvOriginalName)
      onAviso?.(`Descarga iniciada: ${p.cvOriginalName}`)
    } catch {
      alert('Error al descargar el archivo de CV desde el servidor.')
    }
  }

  const handleCambiarEstado = async (id, nuevoEstado) => {
    try {
      await cambiarEstadoPostulacionApi(id, nuevoEstado)
      onAviso?.(`Postulación #${id} actualizada a "${nuevoEstado}".`)
      cargarPostulaciones()
    } catch {
      alert('No fue posible actualizar el estado de la postulación.')
    }
  }

  const handleEjecutarIa = async (p) => {
    setAnalizandoIaId(p.id)
    setErrorIa('')
    setResultadoIa(null)

    try {
      const data = await analizarCvIaApi(p.id)
      setResultadoIa(data)
    } catch (err) {
      setErrorIa(err.message || 'Error al conectar con el módulo de IA.')
    } finally {
      setAnalizandoIaId(null)
    }
  }

  const abrirCarpetaPrivada = async (p) => {
    setCargandoCarpeta(true)
    setErrorDoc('')
    setTextoDoc('')
    setArchivoDoc(null)
    setTranscripcionAutorizada(false)
    setCarpetaActiva({
      postulacionId: p.id,
      candidatoNombre: p.candidatoNombre,
      carpetaCodigo: p.cvFolder ? p.cvFolder.split('/').pop() : `postulacion_${p.id}`,
      cv: { nombreArchivo: p.cvOriginalName },
      archivos: []
    })
    try {
      const data = await obtenerArchivosCarpetaApi(p.id)
      setCarpetaActiva(data)
    } catch {
      // Mantiene vista básica si está desconectado
    } finally {
      setCargandoCarpeta(false)
    }
  }

  const handleGuardarDocumentoCarpeta = async (e) => {
    e.preventDefault()
    setErrorDoc('')
    if (tipoDoc === 'transcripcion_entrevista' && !transcripcionAutorizada) {
      setErrorDoc('Debe marcar la autorización explícita del participante antes de guardar una transcripción.')
      return
    }
    if (!archivoDoc && !textoDoc.trim()) {
      setErrorDoc('Debe adjuntar un archivo o ingresar el texto del informe/anotación.')
      return
    }

    setGuardandoDoc(true)
    try {
      let payload
      if (archivoDoc) {
        const fd = new FormData()
        fd.append('tipo', tipoDoc)
        fd.append('contenidoTexto', textoDoc.trim())
        fd.append('transcripcionAutorizada', String(transcripcionAutorizada))
        fd.append('archivo', archivoDoc)
        payload = fd
      } else {
        payload = {
          tipo: tipoDoc,
          contenidoTexto: textoDoc.trim(),
          transcripcionAutorizada
        }
      }
      await subirArchivoCarpetaApi(carpetaActiva.postulacionId, payload)
      onAviso?.('Documento guardado en carpeta privada del postulante.')
      setTextoDoc('')
      setArchivoDoc(null)
      const dataActualizada = await obtenerArchivosCarpetaApi(carpetaActiva.postulacionId)
      setCarpetaActiva(dataActualizada)
    } catch (err) {
      setErrorDoc(err.message || 'No se pudo guardar el documento en la carpeta.')
    } finally {
      setGuardandoDoc(false)
    }
  }

  const abrirHistorialResend = async () => {
    setMostrarHistorialResend(true)
    setCargandoHistorial(true)
    try {
      const logs = await obtenerHistorialNotificacionesApi()
      setHistorialResend(Array.isArray(logs) ? logs : [])
    } catch {
      setHistorialResend([])
    } finally {
      setCargandoHistorial(false)
    }
  }

  return (
    <div className="postulaciones-panel">
      <div className="d-flex flex-column flex-sm-row justify-content-between align-items-start align-items-sm-center gap-3 mb-4">
        <div>
          <h2 className="h5 fw-bold mb-1 text-dark d-flex align-items-center gap-2">
            <i className="bi bi-file-earmark-person-fill text-primary"></i>
            <span>Postulaciones y Almacenamiento de CVs</span>
            <span className="badge bg-secondary rounded-pill">{postulaciones.length}</span>
          </h2>
          <p className="text-muted small mb-0">
            Consulta antecedentes recibidos, carpetas privadas (CV, informe y transcripción) y asistente de IA.
          </p>
        </div>
        <button
          type="button"
          className="btn btn-outline-dark btn-sm d-flex align-items-center gap-1.5"
          onClick={abrirHistorialResend}
        >
          <i className="bi bi-envelope-check text-primary"></i>
          <span>Registro Resend</span>
        </button>
      </div>

      <div className="card border-0 shadow-sm mb-4 mobile-filter-sticky">
        <div className="card-body p-3">
          <div className="row g-2 align-items-center">
            <div className="col-12 col-md-8">
              <div className="input-group input-group-sm">
                <span className="input-group-text bg-light text-muted">
                  <i className="bi bi-search"></i>
                </span>
                <input
                  type="text"
                  className="form-control"
                  placeholder="Buscar por postulante, correo o cargo..."
                  aria-label="Buscar postulaciones por postulante, correo o cargo"
                  value={busqueda}
                  onChange={(e) => setBusqueda(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && cargarPostulaciones()}
                />
              </div>
            </div>

            <div className="col-12 col-md-4">
              <select
                className="form-select form-select-sm"
                value={filtroEstado}
                onChange={(e) => setFiltroEstado(e.target.value)}
              >
                <option value="Todos">Todos los Estados</option>
                <option value="Recibida">Recibida</option>
                <option value="En revisión">En revisión</option>
                <option value="En evaluación">En evaluación</option>
                <option value="Finalizada">Finalizada</option>
                <option value="Descartada">Descartada</option>
              </select>
            </div>
          </div>
        </div>
      </div>

      {cargando ? (
        <div className="text-center py-5">
          <div className="spinner-border text-primary" role="status"></div>
          <p className="text-muted small mt-2">Cargando postulaciones y archivos...</p>
        </div>
      ) : error ? (
        <div className="alert alert-warning small">{error}</div>
      ) : postulaciones.length === 0 ? (
        <div className="card text-center p-5 border-0 shadow-sm">
          <i className="bi bi-inbox fs-1 text-muted mb-2"></i>
          <h3 className="h6 text-muted">No se registran postulaciones con los filtros seleccionados</h3>
        </div>
      ) : (
        <div className="card border-0 shadow-sm overflow-hidden">
          <div className="table-responsive">
            <table className="table table-hover align-middle mb-0 small table-mobile-cards table-postulaciones-mobile">
              <thead className="table-light">
                <tr>
                  <th style={{ width: '5%' }}>#</th>
                  <th style={{ width: '23%' }}>Postulante</th>
                  <th style={{ width: '23%' }}>Cargo Solicitado</th>
                  <th style={{ width: '15%' }}>Archivo CV</th>
                  <th style={{ width: '14%' }}>Estado</th>
                  <th style={{ width: '20%' }} className="text-center">Herramientas</th>
                </tr>
              </thead>
              <tbody>
                {postulaciones.map((p) => (
                  <tr key={p.id}>
                    <td className="fw-semibold text-muted td-post-id">#{p.id}</td>
                    <td className="td-post-cand">
                      <div className="fw-bold text-dark">{p.candidatoNombre}</div>
                      <div className="text-muted small d-flex flex-column">
                        <span>{p.candidatoCorreo}</span>
                        <span>{p.candidatoTelefono}</span>
                      </div>
                    </td>
                    <td className="td-post-cargo">
                      <div className="fw-semibold text-primary">{p.ofertaCargo}</div>
                      <span className="badge bg-light text-secondary border small">
                        {p.ofertaCategoria}
                      </span>
                    </td>
                    <td className="td-post-cv">
                      <div className="d-flex align-items-center gap-1.5">
                        <i className="bi bi-file-earmark-pdf-fill text-danger fs-5"></i>
                        <span className="text-truncate" style={{ maxWidth: 140 }} title={p.cvOriginalName}>
                          {p.cvOriginalName}
                        </span>
                      </div>
                      <div className="d-flex flex-wrap gap-2 mt-1">
                        <button
                          type="button"
                          className="btn btn-link btn-sm p-0 text-decoration-none small text-primary"
                          onClick={() => handleDescargarCv(p)}
                        >
                          <i className="bi bi-download me-1"></i>
                          Descargar archivo
                        </button>
                        <button
                          type="button"
                          className="btn btn-link btn-sm p-0 text-decoration-none small text-secondary"
                          onClick={() => abrirCarpetaPrivada(p)}
                        >
                          <i className="bi bi-folder2-open me-1"></i>
                          Carpeta
                        </button>
                      </div>
                    </td>
                    <td className="td-post-estado">
                      {puedeCambiarEstado ? (
                        <div className="dropdown">
                          <button
                            className="btn btn-sm btn-outline-secondary dropdown-toggle py-1 px-2 d-inline-flex align-items-center justify-content-between"
                            style={{ width: '130px', fontSize: '0.825rem' }}
                            type="button"
                            data-bs-toggle="dropdown"
                          >
                            <span className="text-truncate">{p.estado}</span>
                          </button>
                          <ul className="dropdown-menu shadow-sm small">
                            {['Recibida', 'En revisión', 'En evaluación', 'Finalizada', 'Descartada'].map((st) => (
                              <li key={st}>
                                <button
                                  className="dropdown-item"
                                  type="button"
                                  onClick={() => handleCambiarEstado(p.id, st)}
                                >
                                  {st}
                                </button>
                              </li>
                            ))}
                          </ul>
                        </div>
                      ) : (
                        <span className="badge bg-light text-dark border">{p.estado}</span>
                      )}
                    </td>
                    <td className="text-center td-post-acciones">
                      <div className="d-inline-flex gap-2 align-items-center justify-content-center">
                        {puedeOperar ? (
                          <>
                            <button
                              type="button"
                              className="btn btn-sm btn-outline-primary d-inline-flex align-items-center justify-content-center gap-1.5 px-2.5 py-1 text-nowrap"
                              style={{ width: '105px', height: '34px', fontSize: '0.8rem' }}
                              onClick={() => handleEjecutarIa(p)}
                              disabled={analizandoIaId === p.id}
                            >
                              {analizandoIaId === p.id ? (
                                <>
                                  <span className="spinner-border spinner-border-sm"></span>
                                  <span>Analizando</span>
                                </>
                              ) : (
                                <>
                                  <i className="bi bi-stars text-warning"></i>
                                  <span>Asistente IA</span>
                                </>
                              )}
                            </button>
                            {onAgendarEntrevista && (
                              <button
                                type="button"
                                className="btn btn-sm btn-outline-info text-dark d-inline-flex align-items-center justify-content-center gap-1.5 px-2.5 py-1 text-nowrap"
                                style={{ width: '105px', height: '34px', fontSize: '0.8rem' }}
                                title="Agendar entrevista con Google Meet"
                                onClick={() =>
                                  onAgendarEntrevista({
                                    nombre: p.candidatoNombre,
                                    correo: p.candidatoCorreo,
                                    cargo: p.ofertaCargo,
                                    postulacionId: p.id,
                                    solicitudId: p.solicitudId
                                  })
                                }
                              >
                                <i className="bi bi-calendar-plus text-primary"></i>
                                <span>Agendar</span>
                              </button>
                            )}
                          </>
                        ) : (
                          <span className="badge bg-light text-muted border">Solo lectura</span>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {(resultadoIa || errorIa) && (
        <div className="modal show d-block" tabIndex="-1" style={{ backgroundColor: 'rgba(0,0,0,0.5)' }}>
          <div className="modal-dialog modal-dialog-centered modal-lg modal-dialog-scrollable">
            <div className="modal-content border-0 shadow">
              <div className="modal-header bg-dark text-white">
                <div className="d-flex align-items-center gap-2">
                  <i className="bi bi-stars text-warning fs-4"></i>
                  <div>
                    <h5 className="modal-title fw-bold text-white mb-0">
                      Asistente de Selección con IA · AquaChile
                    </h5>
                    <span className="text-white-50 small">
                      Apoyo orientativo al analista para revisión de CV y pauta de entrevista
                    </span>
                  </div>
                </div>
                <button
                  type="button"
                  className="btn-close btn-close-white"
                  aria-label="Cerrar"
                  onClick={() => { setResultadoIa(null); setErrorIa(''); }}
                ></button>
              </div>

              <div className="modal-body p-4">
                {errorIa ? (
                  <div className="alert alert-danger">{errorIa}</div>
                ) : (
                  <>
                    <div className="alert alert-warning border-warning-subtle small d-flex gap-3 align-items-start mb-4">
                      <i className="bi bi-shield-exclamation fs-4 text-warning flex-shrink-0 mt-0.5"></i>
                      <div>
                        <strong>Aviso Ético de Asistencia Laboral:</strong>
                        <p className="mb-1 mt-1">
                          {resultadoIa.advertenciaEtica}
                        </p>
                        <div className="text-muted mt-2 pt-2 border-top border-warning-subtle">
                          <strong>Modelo y criterios:</strong>{' '}
                          {resultadoIa.transparenciaIa?.modeloUtilizado || (resultadoIa.fuenteIa === 'groq' ? 'Groq LLM' : 'Motor local orientativo')}.{' '}
                          <strong>Sesgos y limitaciones:</strong> no evalúa habilidades blandas ni reemplaza la entrevista humana; PDFs escaneados o sinónimos pueden subestimarse.
                        </div>
                      </div>
                    </div>

                    {resultadoIa.avisoIa && (
                      <div className="alert alert-info py-2 small mb-3">
                        <i className="bi bi-info-circle me-2"></i>
                        Nota del motor IA: {resultadoIa.avisoIa} (se muestra análisis local de respaldo).
                      </div>
                    )}

                    {resultadoIa.resultadoMarkdown ? (
                      <>
                        <div className="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-3 pb-2 border-bottom small text-muted">
                          <div>
                            Postulante: <strong className="text-dark">{resultadoIa.candidato}</strong> · Cargo:{' '}
                            <strong className="text-primary">{resultadoIa.cargo}</strong>
                          </div>
                          {resultadoIa.fuenteIa && (
                            <span className="badge bg-light text-secondary border">
                              Motor: {resultadoIa.fuenteIa === 'groq' ? 'Groq IA' : 'Respaldo local'}
                            </span>
                          )}
                        </div>
                        <ResultadoIaMarkdown resultado={resultadoIa.resultadoMarkdown} />
                      </>
                    ) : (
                      <>
                        <div className="row g-3 mb-4">
                          <div className="col-12 col-md-5">
                            <div className="card h-100 bg-light border-0 p-3 text-center d-flex flex-column justify-content-center">
                              <span className="text-muted small text-uppercase fw-semibold mb-1">
                                Puntuación Orientativa de Adecuación
                              </span>
                              <div className="display-4 fw-bold text-primary mb-1">
                                {resultadoIa.puntajeAdecuacion}%
                              </div>
                              <span className="badge bg-success-subtle text-success border border-success-subtle mx-auto px-3 py-1">
                                {resultadoIa.interpretacion}
                              </span>
                              <span className="text-muted small mt-2">
                                Postulante: <strong>{resultadoIa.candidato}</strong>
                              </span>
                            </div>
                          </div>

                          <div className="col-12 col-md-7">
                            <div className="card h-100 border p-3">
                              <h6 className="fw-bold mb-2 text-dark d-flex align-items-center gap-1.5">
                                <i className="bi bi-check2-circle text-success"></i>
                                <span>Criterios Técnicos y Competencias Detectadas</span>
                              </h6>
                              <ul className="list-unstyled mb-0 small text-muted d-flex flex-column gap-2">
                                {resultadoIa.criteriosUsados?.map((crit, idx) => (
                                  <li key={idx} className="d-flex align-items-start gap-2">
                                    <i className="bi bi-arrow-right-short text-primary fs-5 mt-n1 flex-shrink-0"></i>
                                    <span className="lh-sm">{crit}</span>
                                  </li>
                                ))}
                              </ul>
                              {resultadoIa.habilidadesDetectadas && resultadoIa.habilidadesDetectadas.length > 0 && (
                                <div className="mt-3 pt-2 border-top">
                                  <span className="text-muted small fw-semibold d-block mb-1">Habilidades clave:</span>
                                  <div className="d-flex flex-wrap gap-1">
                                    {resultadoIa.habilidadesDetectadas.map((h, i) => (
                                      <span key={i} className="badge bg-white text-secondary border">
                                        {h}
                                      </span>
                                    ))}
                                  </div>
                                </div>
                              )}
                            </div>
                          </div>
                        </div>

                        <div className="card border-primary-subtle shadow-sm p-3">
                          <h6 className="fw-bold text-primary mb-2 d-flex align-items-center gap-2">
                            <i className="bi bi-chat-quote-fill"></i>
                            <span>Preguntas Sugeridas para la Entrevista por Competencias</span>
                          </h6>
                          <p className="text-muted small mb-3">
                            Pauta estructurada para indagar en la experiencia laboral y resolución de problemas para el cargo de <strong>{resultadoIa.cargo}</strong>:
                          </p>
                          <div className="d-flex flex-column gap-3">
                            {resultadoIa.preguntasSugeridas?.map((preg, idx) => (
                              <div key={idx} className="py-1 px-1 small border-start border-3 border-primary ps-2.5">
                                <strong className="text-primary me-1">{idx + 1}.</strong>
                                <span className="text-dark">{preg}</span>
                              </div>
                            ))}
                          </div>
                        </div>
                      </>
                    )}
                  </>
                )}
              </div>

              <div className="modal-footer bg-light">
                <button
                  type="button"
                  className="btn btn-secondary btn-sm"
                  onClick={() => { setResultadoIa(null); setErrorIa(''); }}
                >
                  Cerrar Asistente
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {carpetaActiva && (
        <div className="modal show d-block" tabIndex="-1" style={{ backgroundColor: 'rgba(0,0,0,0.5)' }}>
          <div className="modal-dialog modal-dialog-centered modal-lg modal-dialog-scrollable">
            <div className="modal-content border-0 shadow">
              <div className="modal-header bg-aqua text-white">
                <div>
                  <h5 className="modal-title fw-bold mb-0">
                    <i className="bi bi-folder-lock me-2"></i>
                    Carpeta Privada · {carpetaActiva.candidatoNombre}
                  </h5>
                  <small className="text-white-50">
                    Código único: <code>{carpetaActiva.carpetaCodigo}</code>
                  </small>
                </div>
                <button
                  type="button"
                  className="btn-close btn-close-white"
                  aria-label="Cerrar carpeta"
                  onClick={() => setCarpetaActiva(null)}
                ></button>
              </div>
              <div className="modal-body p-4">
                <div className="mb-4">
                  <h6 className="fw-bold small text-uppercase text-muted mb-2">Documentos almacenados</h6>
                  {cargandoCarpeta ? (
                    <div className="small text-muted">Cargando carpeta...</div>
                  ) : (
                    <ul className="list-group small">
                      <li className="list-group-item d-flex justify-content-between align-items-center">
                        <span>
                          <i className="bi bi-file-earmark-pdf text-danger me-2"></i>
                          <strong>CV Original:</strong> {carpetaActiva.cv?.nombreArchivo}
                        </span>
                        <button
                          type="button"
                          className="btn btn-sm btn-outline-primary"
                          onClick={() => descargarCvApi(carpetaActiva.postulacionId, carpetaActiva.cv?.nombreArchivo)}
                        >
                          Descargar CV
                        </button>
                      </li>
                      {(carpetaActiva.archivos || []).map((a) => (
                        <li key={a.id} className="list-group-item d-flex justify-content-between align-items-center gap-2">
                          <div>
                            <span className="badge bg-light text-dark border me-2">{a.tipo}</span>
                            <strong>{a.nombreArchivo}</strong>
                            {a.transcripcionAutorizada ? (
                              <span className="badge bg-success-subtle text-success ms-2">Autorizada</span>
                            ) : null}
                            <div className="text-muted" style={{ fontSize: '0.75rem' }}>
                              Por {a.subidoPor} · {String(a.creadoEn || '').slice(0, 16)}
                            </div>
                          </div>
                          <button
                            type="button"
                            className="btn btn-sm btn-outline-secondary"
                            onClick={() => descargarArchivoCarpetaApi(carpetaActiva.postulacionId, a.id, a.nombreArchivo)}
                          >
                            Descargar
                          </button>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>

                {puedeOperar && (
                  <form onSubmit={handleGuardarDocumentoCarpeta} className="card bg-light border p-3">
                    <h6 className="fw-bold small text-dark mb-3">
                      Agregar Informe Psicolaboral, Anotaciones o Transcripción
                    </h6>
                    {errorDoc && <div className="alert alert-danger py-2 small">{errorDoc}</div>}
                    <div className="row g-2 mb-2">
                      <div className="col-md-6">
                        <label htmlFor="tipoDocCarpeta" className="form-label small fw-semibold">Tipo de documento</label>
                        <select
                          id="tipoDocCarpeta"
                          className="form-select form-select-sm"
                          value={tipoDoc}
                          onChange={(e) => setTipoDoc(e.target.value)}
                        >
                          <option value="informe_psicolaboral">Informe psicolaboral</option>
                          <option value="anotaciones">Anotaciones de entrevista</option>
                          <option value="transcripcion_entrevista">Transcripción en tiempo real</option>
                        </select>
                      </div>
                      <div className="col-md-6">
                        <label htmlFor="archivoDocCarpeta" className="form-label small fw-semibold">Adjuntar archivo (opcional)</label>
                        <input
                          id="archivoDocCarpeta"
                          type="file"
                          className="form-control form-control-sm"
                          accept=".pdf,.docx,.doc,.txt"
                          onChange={(e) => setArchivoDoc(e.target.files[0] || null)}
                        />
                      </div>
                    </div>

                    {tipoDoc === 'transcripcion_entrevista' && (
                      <div className="form-check mb-2 small">
                        <input
                          id="checkAutorizaTranscripcion"
                          type="checkbox"
                          className="form-check-input"
                          checked={transcripcionAutorizada}
                          onChange={(e) => setTranscripcionAutorizada(e.target.checked)}
                        />
                        <label htmlFor="checkAutorizaTranscripcion" className="form-check-label fw-semibold text-primary">
                          Confirmo autorización explícita del participante para registrar y almacenar la transcripción.
                        </label>
                      </div>
                    )}

                    <div className="mb-2">
                      <label htmlFor="textoDocCarpeta" className="form-label small fw-semibold">
                        Contenido / Síntesis / Notas en tiempo real
                      </label>
                      <textarea
                        id="textoDocCarpeta"
                        rows="3"
                        className="form-control form-control-sm"
                        placeholder="Escriba el informe, anotaciones o pegue la transcripción..."
                        value={textoDoc}
                        onChange={(e) => setTextoDoc(e.target.value)}
                      ></textarea>
                    </div>
                    <div className="text-end">
                      <button type="submit" className="btn btn-primary btn-sm" disabled={guardandoDoc}>
                        {guardandoDoc ? 'Guardando...' : 'Guardar en carpeta privada'}
                      </button>
                    </div>
                  </form>
                )}
              </div>
              <div className="modal-footer bg-light">
                <button type="button" className="btn btn-secondary btn-sm" onClick={() => setCarpetaActiva(null)}>
                  Cerrar
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {mostrarHistorialResend && (
        <div className="modal show d-block" tabIndex="-1" style={{ backgroundColor: 'rgba(0,0,0,0.5)' }}>
          <div className="modal-dialog modal-dialog-centered modal-lg modal-dialog-scrollable">
            <div className="modal-content border-0 shadow">
              <div className="modal-header bg-dark text-white">
                <h5 className="modal-title fw-bold mb-0">
                  <i className="bi bi-envelope-check me-2 text-info"></i>
                  Registro de Notificaciones y Errores (Resend)
                </h5>
                <button
                  type="button"
                  className="btn-close btn-close-white"
                  aria-label="Cerrar historial"
                  onClick={() => setMostrarHistorialResend(false)}
                ></button>
              </div>
              <div className="modal-body p-3">
                {cargandoHistorial ? (
                  <div className="small text-muted">Cargando historial...</div>
                ) : historialResend.length === 0 ? (
                  <div className="small text-muted text-center py-4">
                    Aún no hay envíos registrados en esta sesión de base de datos.
                  </div>
                ) : (
                  <div className="table-responsive">
                    <table className="table table-sm table-hover small mb-0">
                      <thead className="table-light">
                        <tr>
                          <th>Evento</th>
                          <th>Destinatario</th>
                          <th>Asunto</th>
                          <th>Estado</th>
                          <th>Fecha</th>
                        </tr>
                      </thead>
                      <tbody>
                        {historialResend.map((log) => (
                          <tr key={log.id}>
                            <td><span className="badge bg-light text-dark border">{log.tipo}</span></td>
                            <td>
                              <div>{log.destinatarioReal}</div>
                              {log.destinatarioOriginal !== log.destinatarioReal && (
                                <small className="text-muted">Orig: {log.destinatarioOriginal}</small>
                              )}
                            </td>
                            <td>{log.asunto}</td>
                            <td>
                              <span className={`badge ${
                                log.estadoEnvio === 'enviado'
                                  ? 'bg-success'
                                  : log.estadoEnvio === 'error'
                                  ? 'bg-danger'
                                  : 'bg-info text-dark'
                              }`}>
                                {log.estadoEnvio}
                              </span>
                              {log.errorMensaje && <div className="text-danger">{log.errorMensaje}</div>}
                            </td>
                            <td className="text-muted">{String(log.creadoEn || '').slice(0, 16)}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
              <div className="modal-footer bg-light">
                <button type="button" className="btn btn-secondary btn-sm" onClick={() => setMostrarHistorialResend(false)}>
                  Cerrar
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
