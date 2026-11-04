import React, { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'

export default function SolicitudesPanel({
  solicitudes,
  candidatos,
  onActualizarEvaluacion,
  puedeEvaluar,
  filtroEstado = 'Todos',
  onFiltroEstado,
  abrirSolicitudId,
  onSolicitudAbierta
}) {
  const [busqueda, setBusqueda] = useState('')
  const [filtroFamilia, setFiltroFamilia] = useState('Todas')
  const [solicitudActiva, setSolicitudActiva] = useState(null)

  // Estado local del formulario de evaluación (RF08 y RF09)
  const [formEval, setFormEval] = useState({
    estado: 'Pendiente',
    fechaEvaluacion: '',
    resultadoEvaluacion: '',
    observaciones: ''
  })
  const [errorEval, setErrorEval] = useState('')

  // Abre directamente una solicitud (viene desde "Requieren atención" o parámetro externo)
  useEffect(() => {
    if (abrirSolicitudId) {
      const sol = solicitudes.find((x) => x.id === abrirSolicitudId)
      if (sol) abrirModalEvaluacion(sol)
      onSolicitudAbierta?.()
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [abrirSolicitudId])

  // Esc cierra el detalle
  useEffect(() => {
    const onKey = (e) => e.key === 'Escape' && setSolicitudActiva(null)
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [])

  const obtenerCandidato = (candidatoId) =>
    candidatos.find((c) => c.id === Number(candidatoId)) || {
      nombre: 'Candidato no encontrado',
      correo: '-'
    }

  const familiasDisponibles = [
    'Todas',
    ...new Set(solicitudes.map((s) => s.familiaCargo))
  ]

  // RF07: Filtrado por candidato/cargo/responsable, estado y familia de cargo
  const solicitudesFiltradas = solicitudes.filter((sol) => {
    const cand = obtenerCandidato(sol.candidatoId)
    const texto = `${cand.nombre} ${sol.cargo} ${sol.responsable}`.toLowerCase()
    const coincideTexto = texto.includes(busqueda.toLowerCase())
    const coincideEstado =
      filtroEstado === 'Todos' || sol.estado === filtroEstado
    const coincideFamilia =
      filtroFamilia === 'Todas' || sol.familiaCargo === filtroFamilia
    return coincideTexto && coincideEstado && coincideFamilia
  })

  const abrirModalEvaluacion = (sol) => {
    setSolicitudActiva(sol)
    setErrorEval('')
    setFormEval({
      estado: sol.estado,
      fechaEvaluacion: sol.fechaEvaluacion || '',
      resultadoEvaluacion: sol.resultadoEvaluacion || '',
      observaciones: sol.observaciones || ''
    })
  }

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
  }

  const renderBadgeEstado = (estado) => {
    if (estado === 'Pendiente')
      return <span className="badge badge-pendiente">Pendiente</span>
    if (estado === 'En proceso')
      return <span className="badge badge-proceso">En proceso</span>
    return <span className="badge badge-finalizada">Finalizada</span>
  }

  return (
    <div className="card border-0 shadow-sm">
      <div className="card-header bg-white py-3">
        <div className="row g-2 align-items-center">
          <div className="col-12 col-md-4">
            <h5 className="mb-0 fw-bold">
              <i className="bi bi-clipboard2-check text-primary me-2"></i>
              Solicitudes y Evaluaciones
            </h5>
          </div>
          {/* Controles de búsqueda y filtro (RF07) */}
          <div className="col-12 col-sm-7 col-md-5">
            <div className="input-group input-group-sm">
              <span className="input-group-text bg-light">
                <i className="bi bi-search"></i>
              </span>
              <input
                type="text"
                className="form-control"
                placeholder="Buscar candidato, cargo o evaluador..."
                value={busqueda}
                onChange={(e) => setBusqueda(e.target.value)}
                aria-label="Buscar solicitudes"
              />
            </div>
          </div>
          <div className="col-12 col-sm-5 col-md-3">
            <select
              className="form-select form-select-sm"
              value={filtroFamilia}
              onChange={(e) => setFiltroFamilia(e.target.value)}
              aria-label="Filtrar por familia"
            >
              {familiasDisponibles.map((fam) => (
                <option key={fam} value={fam}>
                  {fam === 'Todas' ? 'Familia: Todas' : fam}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Filtro rápido por estado (RF07) */}
        <div className="d-flex flex-wrap gap-2 mt-3" role="group" aria-label="Filtrar por estado">
          {['Todos', 'Pendiente', 'En proceso', 'Finalizada'].map((est) => {
            const n = est === 'Todos' ? solicitudes.length : solicitudes.filter((x) => x.estado === est).length
            return (
              <button
                key={est}
                type="button"
                className={`btn btn-sm rounded-pill ${filtroEstado === est ? 'btn-primary' : 'btn-outline-secondary'}`}
                onClick={() => onFiltroEstado && onFiltroEstado(est)}
              >
                {est} <span className="badge bg-white text-dark ms-1">{n}</span>
              </button>
            )
          })}
        </div>
      </div>

      <div className="card-body p-0">
        <div className="table-responsive">
          <table className="table table-hover align-middle mb-0">
            <thead className="table-light small text-uppercase text-muted">
              <tr>
                <th className="ps-3">ID</th>
                <th>Candidato</th>
                <th>Cargo / Familia</th>
                <th>Solicitud</th>
                <th>Responsable</th>
                <th>Estado</th>
                <th>Evaluación</th>
                <th className="text-end pe-3">Acciones</th>
              </tr>
            </thead>
            <tbody>
              {solicitudesFiltradas.length === 0 ? (
                <tr>
                  <td colSpan="8" className="text-center py-4 text-muted">
                    <i className="bi bi-inbox fs-2 d-block mb-1"></i>
                    No hay solicitudes con estos filtros.{' '}
                    <button
                      type="button"
                      className="btn btn-link btn-sm p-0 align-baseline"
                      onClick={() => {
                        setBusqueda('')
                        onFiltroEstado && onFiltroEstado('Todos')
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
                  return (
                    <tr key={sol.id}>
                      <td className="ps-3 fw-semibold text-secondary">#{sol.id}</td>
                      <td>
                        <div className="fw-semibold text-dark">{cand.nombre}</div>
                        <div className="small text-muted">{cand.correo}</div>
                      </td>
                      <td>
                        <div className="fw-medium">{sol.cargo}</div>
                        <span className="badge bg-light text-secondary border">
                          {sol.familiaCargo}
                        </span>
                      </td>
                      <td className="small">{sol.fechaSolicitud}</td>
                      <td className="small">
                        <i className="bi bi-person-check me-1 text-secondary"></i>
                        {sol.responsable}
                      </td>
                      <td>{renderBadgeEstado(sol.estado)}</td>
                      <td className="small">
                        {sol.fechaEvaluacion ? (
                          <div>
                            <div className="fw-semibold text-success">
                              <i className="bi bi-calendar-check me-1"></i>
                              {sol.fechaEvaluacion}
                            </div>
                            <div className="text-muted text-truncate" style={{ maxWidth: '180px' }}>
                              {sol.resultadoEvaluacion || sol.observaciones}
                            </div>
                          </div>
                        ) : (
                          <span className="text-muted fst-italic">Sin evaluar</span>
                        )}
                      </td>
                      <td className="text-end pe-3">
                        <div className="d-flex justify-content-end gap-1">
                          <Link
                            to={`/solicitudes/${sol.id}`}
                            className="btn btn-sm btn-outline-secondary"
                            title="Ver ficha completa"
                          >
                            <i className="bi bi-eye"></i>
                          </Link>
                          <button
                            type="button"
                            className="btn btn-sm btn-outline-primary"
                            onClick={() => abrirModalEvaluacion(sol)}
                          >
                            <i className="bi bi-pencil-square me-1"></i>
                            {puedeEvaluar ? 'Gestionar / Evaluar' : 'Detalle'}
                          </button>
                        </div>
                      </td>
                    </tr>
                  )
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Modal / Panel de Detalle y Evaluación Psicolaboral (RF06, RF08, RF09) */}
      {solicitudActiva && (
        <div
          className="modal d-block"
          style={{ backgroundColor: 'rgba(0,0,0,0.5)' }}
          tabIndex="-1"
          role="dialog"
          aria-modal="true"
        >
          <div className="modal-dialog modal-lg modal-dialog-centered">
            <div className="modal-content border-0 shadow">
              <div className="modal-header bg-aqua text-white">
                <h5 className="modal-title">
                  Solicitud #{solicitudActiva.id} · Evaluación Psicolaboral
                </h5>
                <button
                  type="button"
                  className="btn-close btn-close-white"
                  onClick={() => setSolicitudActiva(null)}
                  aria-label="Cerrar"
                ></button>
              </div>
              <form onSubmit={guardarEvaluacion}>
                <div className="modal-body">
                  <div className="row g-3 mb-3 bg-light p-3 rounded border">
                    <div className="col-md-6">
                      <small className="text-muted d-block">Candidato Asociado</small>
                      <strong>{obtenerCandidato(solicitudActiva.candidatoId).nombre}</strong>
                    </div>
                    <div className="col-md-6">
                      <small className="text-muted d-block">Cargo / Familia</small>
                      <strong>
                        {solicitudActiva.cargo} ({solicitudActiva.familiaCargo})
                      </strong>
                    </div>
                    <div className="col-md-6">
                      <small className="text-muted d-block">Fecha de Solicitud</small>
                      <span>{solicitudActiva.fechaSolicitud}</span>
                    </div>
                    <div className="col-md-6">
                      <small className="text-muted d-block">Psicólogo / Responsable</small>
                      <span>{solicitudActiva.responsable}</span>
                    </div>
                  </div>

                  {errorEval && (
                    <div className="alert alert-danger py-2 small" role="alert">{errorEval}</div>
                  )}

                  <div className="row g-3">
                    <div className="col-md-6">
                      <label htmlFor="eval-panel-estado" className="form-label fw-semibold small">
                        Estado de la Solicitud (RF08)
                      </label>
                      <select
                        id="eval-panel-estado"
                        className="form-select"
                        disabled={!puedeEvaluar}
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
                      <label htmlFor="eval-panel-fecha" className="form-label fw-semibold small">
                        Fecha de Evaluación (RF09)
                      </label>
                      <input
                        id="eval-panel-fecha"
                        type="date"
                        className="form-control"
                        disabled={!puedeEvaluar}
                        value={formEval.fechaEvaluacion}
                        onChange={(e) =>
                          setFormEval({ ...formEval, fechaEvaluacion: e.target.value })
                        }
                      />
                    </div>

                    <div className="col-12">
                      <label htmlFor="eval-panel-resultado" className="form-label fw-semibold small">
                        Resultado General de Evaluación (RF09)
                      </label>
                      <select
                        id="eval-panel-resultado"
                        className="form-select"
                        disabled={!puedeEvaluar}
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
                      <label htmlFor="eval-panel-obs" className="form-label fw-semibold small">
                        Observaciones Psicolaborales / Antecedentes
                      </label>
                      <textarea
                        id="eval-panel-obs"
                        rows="3"
                        className="form-control"
                        disabled={!puedeEvaluar}
                        placeholder="Ingrese síntesis de competencias, adecuación al perfil o comentarios de entrevista..."
                        value={formEval.observaciones}
                        onChange={(e) =>
                          setFormEval({ ...formEval, observaciones: e.target.value })
                        }
                      ></textarea>
                    </div>
                  </div>
                </div>
                <div className="modal-footer bg-light">
                  <button
                    type="button"
                    className="btn btn-secondary"
                    onClick={() => setSolicitudActiva(null)}
                  >
                    Cerrar
                  </button>
                  {puedeEvaluar && (
                    <button type="submit" className="btn btn-primary">
                      <i className="bi bi-check2-circle me-1"></i>
                      Guardar Evaluación
                    </button>
                  )}
                </div>
              </form>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
