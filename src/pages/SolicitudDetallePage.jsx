import React, { useState, useEffect } from 'react'
import { useParams, Link, useNavigate } from 'react-router-dom'
import { usePsicolaboral } from '../context/PsicolaboralContext'

export default function SolicitudDetallePage() {
  const { id } = useParams()
  const navigate = useNavigate()
  const {
    solicitudes,
    obtenerCandidato,
    puedeEvaluar,
    actualizarEvaluacion
  } = usePsicolaboral()

  const solicitudId = Number(id)
  const solicitud = solicitudes.find((s) => s.id === solicitudId)
  const candidato = solicitud ? obtenerCandidato(solicitud.candidatoId) : null

  const [form, setForm] = useState({
    estado: 'Pendiente',
    fechaEvaluacion: '',
    resultadoEvaluacion: '',
    observaciones: ''
  })
  const [error, setError] = useState('')
  const [modoEdicion, setModoEdicion] = useState(false)

  useEffect(() => {
    if (solicitud) {
      setForm({
        estado: solicitud.estado,
        fechaEvaluacion:
          solicitud.fechaEvaluacion || new Date().toISOString().split('T')[0],
        resultadoEvaluacion: solicitud.resultadoEvaluacion || '',
        observaciones: solicitud.observaciones || ''
      })
    }
  }, [solicitud])

  if (!solicitud) {
    return (
      <div className="container py-4">
        <div className="card border-0 shadow-sm text-center py-5">
          <div className="card-body">
            <i className="bi bi-search fs-1 text-muted d-block mb-2"></i>
            <h4>Solicitud no encontrada</h4>
            <p className="text-muted">
              No se encontró ninguna solicitud de evaluación con el ID #{id}.
            </p>
            <Link to="/solicitudes" className="btn btn-primary btn-sm">
              <i className="bi bi-arrow-left me-1"></i>
              Volver al listado de solicitudes
            </Link>
          </div>
        </div>
      </div>
    )
  }

  const handleGuardar = (e) => {
    e.preventDefault()
    if (
      form.estado === 'Finalizada' &&
      (!form.fechaEvaluacion || !form.resultadoEvaluacion.trim())
    ) {
      setError(
        'Para finalizar la evaluación es obligatorio especificar la fecha de realización y el resultado dictaminado.'
      )
      return
    }

    actualizarEvaluacion(solicitud.id, form)
    setModoEdicion(false)
    setError('')
  }

  const getPasoClass = (paso) => {
    if (solicitud.estado === 'Finalizada') return 'bg-success text-white'
    if (solicitud.estado === 'En proceso') {
      if (paso === 1 || paso === 2) return 'bg-primary text-white'
      return 'bg-light text-muted border'
    }
    // Pendiente
    if (paso === 1) return 'bg-warning text-dark'
    return 'bg-light text-muted border'
  }

  return (
    <div className="container">
      {/* Breadcrumb de navegación */}
      <nav aria-label="breadcrumb" className="mb-3">
        <ol className="breadcrumb">
          <li className="breadcrumb-item">
            <Link to="/" className="text-decoration-none">
              Resumen
            </Link>
          </li>
          <li className="breadcrumb-item">
            <Link to="/solicitudes" className="text-decoration-none">
              Solicitudes
            </Link>
          </li>
          <li className="breadcrumb-item active" aria-current="page">
            Solicitud #{solicitud.id}
          </li>
        </ol>
      </nav>

      {/* Encabezado */}
      <div className="d-flex flex-column flex-md-row justify-content-between align-items-md-center mb-4 gap-3">
        <div>
          <div className="d-flex align-items-center gap-2 mb-1">
            <h2 className="fw-bold h3 mb-0">Solicitud #{solicitud.id}</h2>
            <span
              className={`badge ${
                solicitud.estado === 'Pendiente'
                  ? 'badge-pendiente'
                  : solicitud.estado === 'En proceso'
                  ? 'badge-proceso'
                  : 'badge-finalizada'
              } fs-6`}
            >
              {solicitud.estado}
            </span>
          </div>
          <p className="text-muted small mb-0">
            Cargo:{' '}
            <strong className="text-dark">{solicitud.cargo}</strong> ({solicitud.familiaCargo})
          </p>
        </div>

        <div className="d-flex gap-2">
          <button
            type="button"
            className="btn btn-outline-secondary"
            onClick={() => navigate('/solicitudes')}
          >
            <i className="bi bi-arrow-left me-1"></i>
            Volver
          </button>
          {puedeEvaluar && !modoEdicion && (
            <button
              type="button"
              className="btn btn-primary"
              onClick={() => setModoEdicion(true)}
            >
              <i className="bi bi-pencil-square me-1"></i>
              Gestionar Evaluación
            </button>
          )}
        </div>
      </div>

      {/* Línea de Trazabilidad / Stepper Visual */}
      <div className="card border-0 shadow-sm mb-4">
        <div className="card-body p-4">
          <h6 className="fw-bold text-uppercase text-muted small mb-3">
            Trazabilidad del Proceso Psicolaboral (AquaChile)
          </h6>
          <div className="row text-center g-3">
            <div className="col-12 col-md-4">
              <div
                className={`p-3 rounded ${getPasoClass(
                  1
                )} d-flex flex-column align-items-center justify-content-center`}
              >
                <i className="bi bi-file-earmark-check fs-3 mb-1"></i>
                <div className="fw-bold">1. Solicitud Recibida</div>
                <small className="opacity-75">{solicitud.fechaSolicitud}</small>
              </div>
            </div>
            <div className="col-12 col-md-4">
              <div
                className={`p-3 rounded ${getPasoClass(
                  2
                )} d-flex flex-column align-items-center justify-content-center`}
              >
                <i className="bi bi-person-video fs-3 mb-1"></i>
                <div className="fw-bold">2. En Evaluación</div>
                <small className="opacity-75">{solicitud.responsable}</small>
              </div>
            </div>
            <div className="col-12 col-md-4">
              <div
                className={`p-3 rounded ${getPasoClass(
                  3
                )} d-flex flex-column align-items-center justify-content-center`}
              >
                <i className="bi bi-award fs-3 mb-1"></i>
                <div className="fw-bold">3. Informe y Cierre</div>
                <small className="opacity-75">
                  {solicitud.fechaEvaluacion
                    ? `${solicitud.fechaEvaluacion} (${solicitud.resultadoEvaluacion || 'Completado'})`
                    : 'Pendiente'}
                </small>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="row g-4">
        {/* Columna Izquierda: Ficha del Candidato */}
        <div className="col-12 col-lg-5">
          <div className="card border-0 shadow-sm h-100">
            <div className="card-header bg-white py-3">
              <h5 className="mb-0 fw-bold">
                <i className="bi bi-person-badge text-primary me-2"></i>
                Ficha del Postulante
              </h5>
            </div>
            <div className="card-body">
              {candidato ? (
                <>
                  <h5 className="fw-bold text-dark mb-1">{candidato.nombre}</h5>
                  <p className="text-primary fw-medium small mb-3">
                    {candidato.cargoPostula}
                  </p>

                  <ul className="list-group list-group-flush small">
                    <li className="list-group-item px-0 d-flex justify-content-between">
                      <span className="text-muted">Área / Familia:</span>
                      <span className="fw-semibold">{candidato.familiaCargo}</span>
                    </li>
                    <li className="list-group-item px-0 d-flex justify-content-between">
                      <span className="text-muted">Correo electrónico:</span>
                      <span className="fw-semibold">{candidato.correo}</span>
                    </li>
                    <li className="list-group-item px-0 d-flex justify-content-between">
                      <span className="text-muted">Teléfono de contacto:</span>
                      <span className="fw-semibold">{candidato.telefono}</span>
                    </li>
                    <li className="list-group-item px-0 d-flex justify-content-between">
                      <span className="text-muted">ID Sistema:</span>
                      <span className="badge bg-light text-dark border">
                        CAND-{candidato.id}
                      </span>
                    </li>
                  </ul>
                </>
              ) : (
                <p className="text-muted">Información de candidato no disponible.</p>
              )}
            </div>
            <div className="card-footer bg-light border-0 small text-muted">
              <i className="bi bi-shield-check me-1"></i>
              Datos ficticios conforme a pauta VcM Duoc UC.
            </div>
          </div>
        </div>

        {/* Columna Derecha: Detalle de Evaluación o Formulario de Edición */}
        <div className="col-12 col-lg-7">
          <div className="card border-0 shadow-sm h-100">
            <div className="card-header bg-white py-3 d-flex justify-content-between align-items-center">
              <h5 className="mb-0 fw-bold">
                <i className="bi bi-clipboard2-pulse text-info me-2"></i>
                Dictamen Psicolaboral
              </h5>
              <span className="badge bg-secondary bg-opacity-10 text-secondary border">
                Responsable: {solicitud.responsable}
              </span>
            </div>

            <div className="card-body">
              {error && (
                <div className="alert alert-danger py-2 small" role="alert">
                  <i className="bi bi-exclamation-triangle me-1"></i>
                  {error}
                </div>
              )}

              {modoEdicion && puedeEvaluar ? (
                <form onSubmit={handleGuardar}>
                  <div className="mb-3">
                    <label htmlFor="detalle-estado" className="form-label fw-semibold small">
                      Estado del Proceso *
                    </label>
                    <select
                      id="detalle-estado"
                      className="form-select"
                      value={form.estado}
                      onChange={(e) =>
                        setForm({ ...form, estado: e.target.value })
                      }
                    >
                      <option value="Pendiente">Pendiente</option>
                      <option value="En proceso">En proceso</option>
                      <option value="Finalizada">Finalizada</option>
                    </select>
                  </div>

                  <div className="row g-2 mb-3">
                    <div className="col-12 col-md-6">
                      <label htmlFor="detalle-fecha" className="form-label fw-semibold small">
                        Fecha de Evaluación{' '}
                        {form.estado === 'Finalizada' && '*'}
                      </label>
                      <input
                        id="detalle-fecha"
                        type="date"
                        className="form-control"
                        value={form.fechaEvaluacion}
                        onChange={(e) =>
                          setForm({ ...form, fechaEvaluacion: e.target.value })
                        }
                      />
                    </div>
                    <div className="col-12 col-md-6">
                      <label htmlFor="detalle-resultado" className="form-label fw-semibold small">
                        Resultado de Idoneidad{' '}
                        {form.estado === 'Finalizada' && '*'}
                      </label>
                      <select
                        id="detalle-resultado"
                        className="form-select"
                        value={form.resultadoEvaluacion}
                        onChange={(e) =>
                          setForm({
                            ...form,
                            resultadoEvaluacion: e.target.value
                          })
                        }
                      >
                        <option value="">-- Seleccionar resultado --</option>
                        <option value="Recomendable">Recomendable</option>
                        <option value="Recomendable con observaciones">
                          Recomendable con observaciones
                        </option>
                        <option value="No recomendable para el cargo">
                          No recomendable para el cargo
                        </option>
                      </select>
                    </div>
                  </div>

                  <div className="mb-3">
                    <label htmlFor="detalle-obs" className="form-label fw-semibold small">
                      Informe / Observaciones Psicológicas
                    </label>
                    <textarea
                      id="detalle-obs"
                      className="form-control"
                      rows="4"
                      placeholder="Indique competencias evaluadas, tests proyectivos, fortalezas y brechas..."
                      value={form.observaciones}
                      onChange={(e) =>
                        setForm({ ...form, observaciones: e.target.value })
                      }
                    ></textarea>
                  </div>

                  <div className="d-flex gap-2 justify-content-end">
                    <button
                      type="button"
                      className="btn btn-outline-secondary"
                      onClick={() => setModoEdicion(false)}
                    >
                      Cancelar
                    </button>
                    <button type="submit" className="btn btn-primary fw-semibold">
                      <i className="bi bi-save me-1"></i>
                      Guardar Cambios
                    </button>
                  </div>
                </form>
              ) : (
                <div className="d-flex flex-column gap-3">
                  <div>
                    <label className="text-muted small fw-semibold text-uppercase">
                      Resultado Final:
                    </label>
                    <div>
                      {solicitud.resultadoEvaluacion ? (
                        <span className="badge bg-success bg-opacity-10 text-success border border-success p-2 fs-6">
                          <i className="bi bi-check-circle-fill me-1"></i>
                          {solicitud.resultadoEvaluacion}
                        </span>
                      ) : (
                        <span className="text-muted fst-italic">
                          Evaluación aún no finalizada
                        </span>
                      )}
                    </div>
                  </div>

                  <div>
                    <label className="text-muted small fw-semibold text-uppercase">
                      Fecha de Evaluación Realizada:
                    </label>
                    <div className="fw-medium">
                      {solicitud.fechaEvaluacion || 'Pendiente de agendamiento'}
                    </div>
                  </div>

                  <div>
                    <label className="text-muted small fw-semibold text-uppercase">
                      Observaciones y Conclusiones:
                    </label>
                    <div
                      className="p-3 bg-light rounded border text-secondary"
                      style={{ minHeight: '80px' }}
                    >
                      {solicitud.observaciones ||
                        'Sin observaciones registradas por el momento.'}
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
