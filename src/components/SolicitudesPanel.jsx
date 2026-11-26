import { useEffect, useState, useMemo, useCallback } from 'react'
import { formatearResponsable } from '../utils/formatters'

export default function SolicitudesPanel({
  solicitudes,
  candidatos,
  onActualizarEvaluacion,
  puedeEvaluar,
  filtroEstado,
  onFiltroEstado,
  abrirSolicitudId,
  onSolicitudAbierta,
  onAgendarEntrevista
}) {
  const [busqueda, setBusqueda] = useState('')
  const [filtroFamilia, setFiltroFamilia] = useState('Todas')
  const [solicitudActiva, setSolicitudActiva] = useState(null)
  const [modoEdicion, setModoEdicion] = useState(false)

  const [formEval, setFormEval] = useState({
    estado: 'Pendiente',
    fechaEvaluacion: '',
    resultadoEvaluacion: '',
    observaciones: ''
  })
  const [errorEval, setErrorEval] = useState('')

  const candidatosMap = useMemo(
    () => new Map(candidatos.map((c) => [Number(c.id), c])),
    [candidatos]
  )

  const obtenerCandidato = useCallback(
    (candidatoId) =>
      candidatosMap.get(Number(candidatoId)) || {
        nombre: 'Candidato no encontrado',
        correo: '-',
        telefono: '-'
      },
    [candidatosMap]
  )

  const familiasDisponibles = useMemo(
    () => ['Todas', ...new Set(solicitudes.map((s) => s.familiaCargo))],
    [solicitudes]
  )

  const abrirModalDetalle = useCallback((sol, iniciarEnEdicion = false) => {
    setSolicitudActiva(sol)
    setErrorEval('')
    setModoEdicion(puedeEvaluar && iniciarEnEdicion)
    setFormEval({
      estado: sol.estado,
      fechaEvaluacion: sol.fechaEvaluacion || '',
      resultadoEvaluacion: sol.resultadoEvaluacion || '',
      observaciones: sol.observaciones || ''
    })
  }, [puedeEvaluar])

  useEffect(() => {
    if (abrirSolicitudId) {
      const sol = solicitudes.find((x) => x.id === abrirSolicitudId)
      if (sol) abrirModalDetalle(sol, puedeEvaluar)
      onSolicitudAbierta?.()
    }
  }, [abrirSolicitudId, abrirModalDetalle, puedeEvaluar, solicitudes, onSolicitudAbierta])

  useEffect(() => {
    const onKey = (e) => {
      if (e.key === 'Escape') {
        setSolicitudActiva(null)
        setModoEdicion(false)
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [])

  const solicitudesFiltradas = useMemo(() => {
    const term = busqueda.trim().toLowerCase()
    return solicitudes.filter((sol) => {
      const cand = obtenerCandidato(sol.candidatoId)
      const texto = `${cand.nombre} ${sol.cargo} ${sol.responsable}`.toLowerCase()
      const coincideTexto = !term || texto.includes(term)
      const coincideEstado =
        filtroEstado === 'Todos' || sol.estado === filtroEstado
      const coincideFamilia =
        filtroFamilia === 'Todas' || sol.familiaCargo === filtroFamilia
      return coincideTexto && coincideEstado && coincideFamilia
    })
  }, [solicitudes, obtenerCandidato, busqueda, filtroEstado, filtroFamilia])

  const guardarEvaluacion = (e) => {
    e.preventDefault()
    if (
      formEval.estado === 'Finalizada' &&
      (!formEval.fechaEvaluacion || !formEval.resultadoEvaluacion.trim())
    ) {
      setErrorEval(
        'Para marcar una solicitud como "Finalizada", debe ingresar la fecha de evaluación y el resultado general.'
      )
      return
    }
    onActualizarEvaluacion(solicitudActiva.id, formEval)
    setSolicitudActiva(null)
    setModoEdicion(false)
  }

  const renderBadgeEstado = (estado) => {
    if (estado === 'Pendiente') {
      return (
        <span className="badge-estado badge-pendiente">
          <span className="badge-dot"></span>
          Pendiente
        </span>
      )
    }
    if (estado === 'En proceso') {
      return (
        <span className="badge-estado badge-proceso">
          <span className="badge-dot"></span>
          En proceso
        </span>
      )
    }
    return (
      <span className="badge-estado badge-finalizada">
        <span className="badge-dot"></span>
        Finalizada
      </span>
    )
  }

  const renderBadgeResultado = (resultado) => {
    if (!resultado) {
      return <span className="text-muted small fst-italic">Sin evaluar</span>
    }
    if (resultado === 'Recomendable') {
      return (
        <span className="badge bg-success bg-opacity-10 text-success border border-success border-opacity-25 btn-nowrap">
          <i className="bi bi-check-circle-fill me-1"></i>Recomendable
        </span>
      )
    }
    if (resultado === 'Recomendable con observaciones') {
      return (
        <span className="badge bg-warning bg-opacity-10 text-warning-emphasis border border-warning border-opacity-25 btn-nowrap">
          <i className="bi bi-exclamation-triangle-fill me-1"></i>Con observaciones
        </span>
      )
    }
    return (
      <span className="badge bg-danger bg-opacity-10 text-danger border border-danger border-opacity-25 btn-nowrap">
        <i className="bi bi-x-circle-fill me-1"></i>No recomendable
      </span>
    )
  }

  return (
    <div className="card border-0 shadow-sm solicitudes-panel">
      <div className="card-header bg-white py-3 mobile-filter-sticky">
        <div className="row g-2 align-items-center">
          <div className="col-12 col-md-4">
            <h5 className="mb-0 fw-bold d-flex align-items-center">
              <i className="bi bi-clipboard2-check text-primary me-2"></i>
              <span>Solicitudes y Evaluaciones</span>
            </h5>
          </div>

          <div className="col-12 col-sm-7 col-md-5">
            <div className="input-group input-group-sm">
              <span className="input-group-text bg-light border-end-0">
                <i className="bi bi-search text-muted"></i>
              </span>
              <input
                type="text"
                className="form-control border-start-0"
                placeholder="Buscar candidato, cargo o evaluador..."
                aria-label="Buscar solicitudes por candidato, cargo o evaluador"
                value={busqueda}
                onChange={(e) => setBusqueda(e.target.value)}
              />
            </div>
          </div>
          <div className="col-12 col-sm-5 col-md-3">
            <select
              className="form-select form-select-sm"
              value={filtroFamilia}
              onChange={(e) => setFiltroFamilia(e.target.value)}
            >
              {familiasDisponibles.map((fam) => (
                <option key={fam} value={fam}>
                  {fam === 'Todas' ? 'Familia: Todas' : fam}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="d-flex flex-wrap gap-1 gap-sm-2 mt-3 mobile-filter-pills" role="group" aria-label="Filtrar por estado">
          {['Todos', 'Pendiente', 'En proceso', 'Finalizada'].map((est) => {
            const n =
              est === 'Todos'
                ? solicitudes.length
                : solicitudes.filter((x) => x.estado === est).length
            return (
              <button
                key={est}
                type="button"
                className={`btn btn-sm rounded-pill btn-nowrap ${filtroEstado === est ? 'btn-primary' : 'btn-outline-secondary'
                  }`}
                onClick={() => onFiltroEstado(est)}
              >
                <span>{est}</span>
                <span className="badge bg-white bg-opacity-25 ms-1">{n}</span>
              </button>
            )
          })}
        </div>
      </div>

      <div className="card-body p-0">
        <div className="d-md-none bg-light border-bottom px-3 py-1.5 small text-muted d-flex align-items-center gap-1 table-desliza-aviso">
          <i className="bi bi-arrow-left-right text-primary"></i>
          <span>Desliza horizontalmente para ver todas las columnas</span>
        </div>
        <div className="table-responsive">
          <table className="table table-hover align-middle mb-0 table-single-line table-mobile-cards table-solicitudes-mobile">
            <thead className="table-light small text-uppercase text-muted">
              <tr>
                <th className="ps-3" style={{ width: '80px' }}>ID</th>
                <th>Candidato</th>
                <th>Cargo a Evaluar</th>
                <th>Fecha Solicitud</th>
                <th>Responsable</th>
                <th>Estado</th>
                <th>Evaluación</th>
                <th className="text-end pe-3" style={{ width: '160px' }}>Acciones</th>
              </tr>
            </thead>
            <tbody>
              {solicitudesFiltradas.length === 0 ? (
                <tr>
                  <td colSpan="8" className="text-center py-5 text-muted">
                    <i className="bi bi-inbox fs-2 d-block mb-1"></i>
                    No hay solicitudes con estos filtros.{' '}
                    <button
                      type="button"
                      className="btn btn-link btn-sm p-0 align-baseline"
                      onClick={() => {
                        setBusqueda('')
                        onFiltroEstado('Todos')
                        setFiltroFamilia('Todas')
                      }}
                    >
                      Limpiar filtros
                    </button>
                  </td>
                </tr>
              ) : (
                solicitudesFiltradas.map((sol) => {
                  const cand = obtenerCandidato(sol.candidatoId)
                  const resp = formatearResponsable(sol.responsable)
                  return (
                    <tr key={sol.id}>
                      <td className="ps-3 fw-semibold text-secondary td-sol-id">#{sol.id}</td>
                      <td className="td-sol-cand">
                        <div
                          className="fw-semibold text-dark text-nowrap"
                          title={`${cand.nombre} (${cand.correo})`}
                        >
                          {cand.nombre}
                        </div>
                      </td>
                      <td className="td-sol-cargo">
                        <div
                          className="fw-medium text-nowrap"
                          title={`${sol.cargo} · ${sol.familiaCargo}`}
                        >
                          {sol.cargo}
                        </div>
                      </td>
                      <td className="small text-secondary td-sol-fecha">{sol.fechaSolicitud}</td>
                      <td className="td-sol-resp">
                        <span
                          className="small text-nowrap d-inline-block"
                          title={sol.responsable}
                        >
                          <i className="bi bi-person-check text-secondary me-1"></i>
                          {resp.nombre}
                        </span>
                      </td>
                      <td className="td-sol-estado">{renderBadgeEstado(sol.estado)}</td>
                      <td className="td-sol-resultado">{renderBadgeResultado(sol.resultadoEvaluacion)}</td>
                      <td className="text-end pe-3 td-sol-acciones">
                        <button
                          type="button"
                          className="btn btn-sm btn-outline-primary btn-nowrap"
                          onClick={() => abrirModalDetalle(sol, puedeEvaluar)}
                        >
                          <i className="bi bi-eye"></i>
                          <span>{puedeEvaluar ? 'Gestionar / Evaluar' : 'Ver detalle'}</span>
                        </button>
                      </td>
                    </tr>
                  )
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {solicitudActiva && (
        <div
          className="modal d-block"
          style={{ backgroundColor: 'rgba(0,0,0,0.5)' }}
          tabIndex="-1"
          role="dialog"
          aria-modal="true"
        >
          <div className="modal-dialog modal-lg modal-dialog-centered modal-dialog-scrollable">
            <div className="modal-content border-0 shadow">
              <div className="modal-header bg-aqua text-white">
                <div className="pe-2 min-w-0">
                  <h5 className="modal-title mb-0 fw-bold fs-6 fs-sm-5 text-truncate">
                    Solicitud #{solicitudActiva.id} · Detalle de Postulación
                  </h5>
                  <small className="text-white-50 d-block text-truncate">
                    {modoEdicion ? 'Formulario de Evaluación Psicolaboral' : 'Vista de información y antecedentes'}
                  </small>
                </div>
                <button
                  type="button"
                  className="btn-close btn-close-white flex-shrink-0"
                  aria-label="Cerrar"
                  onClick={() => {
                    setSolicitudActiva(null)
                    setModoEdicion(false)
                  }}
                ></button>
              </div>

              <div className="modal-body p-3 p-md-4">
                <div className="row g-3 mb-4">
                  <div className="col-sm-6">
                    <div className="detail-card h-100">
                      <div className="detail-label">Candidato Asociado</div>
                      <div className="detail-value">
                        {obtenerCandidato(solicitudActiva.candidatoId).nombre}
                      </div>
                      <div className="detail-sub d-flex flex-column gap-1 text-break">
                        <span>
                          <i className="bi bi-envelope me-1"></i>
                          {obtenerCandidato(solicitudActiva.candidatoId).correo}
                        </span>
                        <span>
                          <i className="bi bi-telephone me-1"></i>
                          {obtenerCandidato(solicitudActiva.candidatoId).telefono}
                        </span>
                      </div>
                    </div>
                  </div>

                  <div className="col-sm-6">
                    <div className="detail-card h-100">
                      <div className="detail-label">Cargo y Familia Laboral</div>
                      <div className="detail-value">{solicitudActiva.cargo}</div>
                      <div className="detail-sub">
                        <span className="badge bg-light text-secondary border">
                          {solicitudActiva.familiaCargo}
                        </span>
                      </div>
                    </div>
                  </div>

                  <div className="col-sm-6">
                    <div className="detail-card h-100">
                      <div className="detail-label">Fecha de Solicitud</div>
                      <div className="detail-value d-flex align-items-center gap-1">
                        <i className="bi bi-calendar-event text-secondary"></i>
                        <span>{solicitudActiva.fechaSolicitud}</span>
                      </div>
                    </div>
                  </div>

                  <div className="col-sm-6">
                    <div className="detail-card h-100">
                      <div className="detail-label">Psicólogo / Responsable</div>
                      <div className="detail-value">
                        {formatearResponsable(solicitudActiva.responsable).nombre}
                      </div>
                      {formatearResponsable(solicitudActiva.responsable).complemento && (
                        <div className="detail-sub text-muted">
                          {formatearResponsable(solicitudActiva.responsable).complemento}
                        </div>
                      )}
                    </div>
                  </div>
                </div>

                {!modoEdicion ? (
                  <div className="border rounded p-3 bg-white">
                    <div className="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-3">
                      <h6 className="fw-bold mb-0 text-dark d-flex align-items-center gap-2">
                        <i className="bi bi-journal-check text-primary"></i>
                        <span>Estado y Resultado de la Evaluación</span>
                      </h6>
                      {renderBadgeEstado(solicitudActiva.estado)}
                    </div>

                    <div className="row g-3 mb-3">
                      <div className="col-sm-6">
                        <div className="small text-muted fw-semibold text-uppercase" style={{ fontSize: '0.72rem' }}>
                          Fecha de Evaluación
                        </div>
                        <div className="fw-medium text-dark mt-1">
                          {solicitudActiva.fechaEvaluacion ? (
                            <span className="d-inline-flex align-items-center gap-1 text-success">
                              <i className="bi bi-calendar-check"></i>
                              {solicitudActiva.fechaEvaluacion}
                            </span>
                          ) : (
                            <span className="text-muted fst-italic">Pendiente de agendar</span>
                          )}
                        </div>
                      </div>

                      <div className="col-sm-6">
                        <div className="small text-muted fw-semibold text-uppercase" style={{ fontSize: '0.72rem' }}>
                          Conclusión Psicolaboral
                        </div>
                        <div className="mt-1">
                          {renderBadgeResultado(solicitudActiva.resultadoEvaluacion)}
                        </div>
                      </div>
                    </div>

                    <div>
                      <div className="small text-muted fw-semibold text-uppercase mb-2" style={{ fontSize: '0.72rem' }}>
                        Observaciones Psicolaborales y Antecedentes
                      </div>
                      <div className="detail-observation-box">
                        {solicitudActiva.observaciones ? (
                          solicitudActiva.observaciones
                        ) : (
                          <span className="text-muted fst-italic">
                            No se han ingresado observaciones para esta postulación.
                          </span>
                        )}
                      </div>
                    </div>
                  </div>
                ) : (
                  <form onSubmit={guardarEvaluacion} id="form-evaluacion">
                    {errorEval && (
                      <div className="alert alert-danger py-2 small mb-3">
                        <i className="bi bi-exclamation-triangle me-1"></i>
                        {errorEval}
                      </div>
                    )}

                    <div className="card border bg-light p-3">
                      <h6 className="fw-bold mb-3 text-dark">
                        <i className="bi bi-pencil-square text-primary me-2"></i>
                        Registrar / Actualizar Evaluación
                      </h6>

                      <div className="row g-3">
                        <div className="col-md-6">
                          <label htmlFor="eval-estado" className="form-label fw-semibold small">
                            Estado de la Solicitud (RF08)
                          </label>
                          <select
                            id="eval-estado"
                            className="form-select"
                            value={formEval.estado}
                            onChange={(e) =>
                              setFormEval({ ...formEval, estado: e.target.value })
                            }
                          >
                            <option value="Pendiente">Pendiente</option>
                            <option value="En proceso">En proceso</option>
                            <option value="Finalizada">Finalizada</option>
                          </select>
                        </div>

                        <div className="col-md-6">
                          <label htmlFor="eval-fecha" className="form-label fw-semibold small">
                            Fecha de Evaluación (RF09)
                          </label>
                          <input
                            id="eval-fecha"
                            type="date"
                            className="form-control"
                            value={formEval.fechaEvaluacion}
                            onChange={(e) =>
                              setFormEval({
                                ...formEval,
                                fechaEvaluacion: e.target.value
                              })
                            }
                          />
                        </div>

                        <div className="col-12">
                          <label htmlFor="eval-resultado" className="form-label fw-semibold small">
                            Resultado General de Evaluación (RF09)
                          </label>
                          <select
                            id="eval-resultado"
                            className="form-select"
                            value={formEval.resultadoEvaluacion}
                            onChange={(e) =>
                              setFormEval({
                                ...formEval,
                                resultadoEvaluacion: e.target.value
                              })
                            }
                          >
                            <option value="">-- Seleccione conclusión psicolaboral --</option>
                            <option value="Recomendable">Recomendable para el cargo</option>
                            <option value="Recomendable con observaciones">
                              Recomendable con observaciones
                            </option>
                            <option value="No recomendable">No recomendable actualmente</option>
                          </select>
                        </div>

                        <div className="col-12">
                          <label htmlFor="eval-obs" className="form-label fw-semibold small">
                            Observaciones Psicolaborales / Antecedentes
                          </label>
                          <textarea
                            id="eval-obs"
                            rows="3"
                            className="form-control"
                            placeholder="Ingrese síntesis de competencias, adecuación al perfil o comentarios de entrevista..."
                            value={formEval.observaciones}
                            onChange={(e) =>
                              setFormEval({ ...formEval, observaciones: e.target.value })
                            }
                          ></textarea>
                        </div>
                      </div>
                    </div>
                  </form>
                )}
              </div>

              <div className="modal-footer bg-light d-flex justify-content-between flex-wrap gap-2">
                <div className="d-flex align-items-center gap-2">
                  {onAgendarEntrevista && (
                    <button
                      type="button"
                      className="btn btn-outline-info text-dark btn-nowrap"
                      onClick={() => {
                        const cand = obtenerCandidato(solicitudActiva.candidatoId)
                        onAgendarEntrevista({
                          ...cand,
                          cargo: solicitudActiva.cargo
                        })
                      }}
                    >
                      <i className="bi bi-calendar-plus me-1 text-primary"></i>
                      Agendar en Google Meet
                    </button>
                  )}
                  {puedeEvaluar && !modoEdicion && (
                    <button
                      type="button"
                      className="btn btn-outline-primary btn-nowrap"
                      onClick={() => setModoEdicion(true)}
                    >
                      <i className="bi bi-pencil me-1"></i>
                      Editar / Evaluar
                    </button>
                  )}
                  {puedeEvaluar && modoEdicion && (
                    <button
                      type="button"
                      className="btn btn-outline-secondary btn-nowrap"
                      onClick={() => setModoEdicion(false)}
                    >
                      Cancelar Edición
                    </button>
                  )}
                </div>

                <div className="d-flex gap-2">
                  <button
                    type="button"
                    className="btn btn-secondary btn-nowrap"
                    onClick={() => {
                      setSolicitudActiva(null)
                      setModoEdicion(false)
                    }}
                  >
                    Cerrar
                  </button>

                  {puedeEvaluar && modoEdicion && (
                    <button
                      type="submit"
                      form="form-evaluacion"
                      className="btn btn-primary btn-nowrap"
                    >
                      <i className="bi bi-check2-circle me-1"></i>
                      Guardar Evaluación
                    </button>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
