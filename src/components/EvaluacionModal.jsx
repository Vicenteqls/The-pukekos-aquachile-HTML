import { useState } from 'react'
import ModalBase from './ModalBase'
import CampoForm from './CampoForm'
import { validarEvaluacion } from '../utils/validaciones'

// RF06, RF08 y RF09: detalle de la solicitud y registro de la evaluación
export default function EvaluacionModal({ solicitud, candidato, puedeEvaluar, onClose, onSave }) {
  const [form, setForm] = useState({
    estado: solicitud.estado,
    fechaEvaluacion: solicitud.fechaEvaluacion || '',
    resultadoEvaluacion: solicitud.resultadoEvaluacion || '',
    observaciones: solicitud.observaciones || '',
  })
  const [errores, setErrores] = useState({})
  const set = (campo) => (e) => setForm({ ...form, [campo]: e.target.value })
  const cls = (campo, base = 'form-control') => `${base} ${errores[campo] ? 'is-invalid' : ''}`

  const handleSubmit = (e) => {
    e.preventDefault()
    const errs = validarEvaluacion(form)
    setErrores(errs)
    if (Object.keys(errs).length === 0) onSave(solicitud.id, form)
  }

  return (
    <ModalBase titulo={`Solicitud #${solicitud.id} · Evaluación Psicolaboral`} size="modal-lg" onClose={onClose}>
      <form onSubmit={handleSubmit} noValidate>
        <div className="modal-body">
          <div className="row g-3 mb-3 bg-light p-3 rounded border">
            <div className="col-md-6">
              <small className="text-muted d-block">Candidato Asociado</small>
              <strong>{candidato.nombre}</strong>
            </div>
            <div className="col-md-6">
              <small className="text-muted d-block">Cargo / Familia</small>
              <strong>{solicitud.cargo} ({solicitud.familiaCargo})</strong>
            </div>
            <div className="col-md-6">
              <small className="text-muted d-block">Fecha de Solicitud</small>
              <span>{solicitud.fechaSolicitud}</span>
            </div>
            <div className="col-md-6">
              <small className="text-muted d-block">Psicólogo / Responsable</small>
              <span>{solicitud.responsable}</span>
            </div>
          </div>

          {!puedeEvaluar && (
            <div className="alert alert-secondary py-2 small">
              <i className="bi bi-lock me-1"></i>Tu rol solo puede consultar esta evaluación.
            </div>
          )}

          <div className="row g-3">
            <div className="col-md-6">
              <CampoForm id="ev-estado" label="Estado de la Solicitud (RF08)">
                <select id="ev-estado" className="form-select" disabled={!puedeEvaluar} value={form.estado} onChange={set('estado')}>
                  <option value="Pendiente">Pendiente</option>
                  <option value="En proceso">En proceso</option>
                  <option value="Finalizada">Finalizada</option>
                </select>
              </CampoForm>
            </div>
            <div className="col-md-6">
              <CampoForm id="ev-fecha" label="Fecha de Evaluación (RF09)" error={errores.fechaEvaluacion}>
                <input id="ev-fecha" type="date" className={cls('fechaEvaluacion')} disabled={!puedeEvaluar} value={form.fechaEvaluacion} onChange={set('fechaEvaluacion')} />
              </CampoForm>
            </div>
            <div className="col-12">
              <CampoForm id="ev-resultado" label="Resultado General de Evaluación (RF09)" error={errores.resultadoEvaluacion}>
                <select id="ev-resultado" className={cls('resultadoEvaluacion', 'form-select')} disabled={!puedeEvaluar} value={form.resultadoEvaluacion} onChange={set('resultadoEvaluacion')}>
                  <option value="">-- Seleccione conclusión psicolaboral --</option>
                  <option value="Recomendable">Recomendable para el cargo</option>
                  <option value="Recomendable con observaciones">Recomendable con observaciones</option>
                  <option value="No recomendable">No recomendable actualmente</option>
                </select>
              </CampoForm>
            </div>
            <div className="col-12">
              <CampoForm id="ev-obs" label="Observaciones Psicolaborales / Antecedentes">
                <textarea id="ev-obs" rows="3" className="form-control" disabled={!puedeEvaluar}
                  placeholder="Ingrese síntesis de competencias, adecuación al perfil o comentarios de entrevista..."
                  value={form.observaciones} onChange={set('observaciones')}></textarea>
              </CampoForm>
            </div>
          </div>
        </div>
        <div className="modal-footer bg-light">
          <button type="button" className="btn btn-secondary" onClick={onClose}>Cerrar</button>
          {puedeEvaluar && (
            <button type="submit" className="btn btn-primary">
              <i className="bi bi-check2-circle me-1"></i>Guardar Evaluación
            </button>
          )}
        </div>
      </form>
    </ModalBase>
  )
}
