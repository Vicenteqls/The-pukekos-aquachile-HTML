import React, { useState, useEffect } from 'react'
import {
  FAMILIAS_CARGO,
  RESPONSABLES_EVALUADORES
} from '../context/PsicolaboralContext'

export default function SolicitudFormModal({
  candidatoPreseleccionado,
  candidatos,
  mostrar,
  onCerrar,
  onGuardar
}) {
  const [form, setForm] = useState({
    candidatoId: '',
    cargo: '',
    familiaCargo: FAMILIAS_CARGO[0],
    fechaSolicitud: new Date().toISOString().split('T')[0],
    responsable: RESPONSABLES_EVALUADORES[0],
    observaciones: ''
  })
  const [error, setError] = useState('')

  useEffect(() => {
    const cand = candidatoPreseleccionado || candidatos[0]
    if (cand) {
      setForm({
        candidatoId: cand.id,
        cargo: cand.cargoPostula || '',
        familiaCargo: cand.familiaCargo || FAMILIAS_CARGO[0],
        fechaSolicitud: new Date().toISOString().split('T')[0],
        responsable: RESPONSABLES_EVALUADORES[0],
        observaciones: ''
      })
    }
    setError('')
  }, [candidatoPreseleccionado, candidatos, mostrar])

  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'Escape' && mostrar) {
        onCerrar()
      }
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [mostrar, onCerrar])

  if (!mostrar) return null

  const handleCambioCandidato = (idSeleccionado) => {
    const cand = candidatos.find((c) => c.id === Number(idSeleccionado))
    setForm({
      ...form,
      candidatoId: idSeleccionado,
      cargo: cand ? cand.cargoPostula : form.cargo,
      familiaCargo: cand ? cand.familiaCargo : form.familiaCargo
    })
  }

  const handleSubmit = (e) => {
    e.preventDefault()
    if (!form.candidatoId || !form.cargo.trim() || !form.fechaSolicitud) {
      setError('Debe seleccionar un candidato, indicar el cargo y la fecha de solicitud.')
      return
    }

    onGuardar(form)
    onCerrar()
  }

  return (
    <div
      className="modal d-block"
      style={{ backgroundColor: 'rgba(0,0,0,0.5)' }}
      tabIndex="-1"
      role="dialog"
      aria-modal="true"
    >
      <div className="modal-dialog modal-dialog-centered">
        <div className="modal-content border-0 shadow">
          <div className="modal-header bg-aqua text-white">
            <h5 className="modal-title fw-bold">
              <i className="bi bi-file-earmark-plus me-2"></i>
              Nueva Solicitud de Evaluación Psicolaboral
            </h5>
            <button
              type="button"
              className="btn-close btn-close-white"
              onClick={onCerrar}
              aria-label="Cerrar"
            ></button>
          </div>

          <form onSubmit={handleSubmit} noValidate>
            <div className="modal-body">
              <div className="alert alert-info py-2 small mb-3">
                <i className="bi bi-info-circle me-1"></i>
                <strong>Trazabilidad AquaChile:</strong> La solicitud se creará inicialmente en estado{' '}
                <span className="badge bg-warning text-dark">Pendiente</span> asignada al profesional evaluador.
              </div>

              {error && (
                <div className="alert alert-danger py-2 small" role="alert">
                  <i className="bi bi-exclamation-octagon me-1"></i>
                  {error}
                </div>
              )}

              <div className="mb-3">
                <label htmlFor="modal-candidato-select" className="form-label fw-semibold small">
                  Candidato Postulante *
                </label>
                <select
                  id="modal-candidato-select"
                  className="form-select"
                  value={form.candidatoId}
                  onChange={(e) => handleCambioCandidato(e.target.value)}
                  required
                >
                  <option value="">-- Seleccione un candidato --</option>
                  {candidatos.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.nombre} ({c.cargoPostula})
                    </option>
                  ))}
                </select>
              </div>

              <div className="mb-3">
                <label htmlFor="modal-cargo-input" className="form-label fw-semibold small">
                  Cargo a Evaluar *
                </label>
                <input
                  id="modal-cargo-input"
                  type="text"
                  className="form-control"
                  value={form.cargo}
                  onChange={(e) => setForm({ ...form, cargo: e.target.value })}
                  required
                />
              </div>

              <div className="mb-3">
                <label htmlFor="modal-familia-select" className="form-label fw-semibold small">
                  Familia de Cargo *
                </label>
                <select
                  id="modal-familia-select"
                  className="form-select"
                  value={form.familiaCargo}
                  onChange={(e) => setForm({ ...form, familiaCargo: e.target.value })}
                >
                  {FAMILIAS_CARGO.map((fam) => (
                    <option key={fam} value={fam}>
                      {fam}
                    </option>
                  ))}
                </select>
              </div>

              <div className="row g-2 mb-3">
                <div className="col-12 col-md-6">
                  <label htmlFor="modal-fecha-sol" className="form-label fw-semibold small">
                    Fecha de Solicitud *
                  </label>
                  <input
                    id="modal-fecha-sol"
                    type="date"
                    className="form-control"
                    value={form.fechaSolicitud}
                    onChange={(e) => setForm({ ...form, fechaSolicitud: e.target.value })}
                    required
                  />
                </div>
                <div className="col-12 col-md-6">
                  <label htmlFor="modal-responsable-select" className="form-label fw-semibold small">
                    Responsable Evaluador *
                  </label>
                  <select
                    id="modal-responsable-select"
                    className="form-select"
                    value={form.responsable}
                    onChange={(e) => setForm({ ...form, responsable: e.target.value })}
                  >
                    {RESPONSABLES_EVALUADORES.map((resp) => (
                      <option key={resp} value={resp}>
                        {resp}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="mb-2">
                <label htmlFor="modal-obs-input" className="form-label fw-semibold small">
                  Observaciones / Requerimientos Específicos
                </label>
                <textarea
                  id="modal-obs-input"
                  className="form-control"
                  rows="3"
                  placeholder="Ej: Evaluar liderazgo bajo condiciones de aislamiento y toma de decisiones..."
                  value={form.observaciones}
                  onChange={(e) => setForm({ ...form, observaciones: e.target.value })}
                ></textarea>
              </div>
            </div>

            <div className="modal-footer bg-light">
              <button
                type="button"
                className="btn btn-outline-secondary"
                onClick={onCerrar}
              >
                Cancelar
              </button>
              <button type="submit" className="btn btn-primary fw-semibold">
                <i className="bi bi-check-lg me-1"></i>
                Crear Solicitud
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  )
}
