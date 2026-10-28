import { useState } from 'react'
import ModalBase from './ModalBase'
import CampoForm from './CampoForm'
import { FAMILIAS_CARGO, RESPONSABLES_EVALUADORES } from '../data/datosIniciales'
import { validarSolicitud } from '../utils/validaciones'

const hoy = () => new Date().toISOString().split('T')[0]

// RF04 y RF05: nueva solicitud asociada a un candidato
export default function SolicitudFormModal({ candidatos, candidatoInicial, onClose, onSave }) {
  const base = candidatoInicial || candidatos[0]
  const [form, setForm] = useState({
    candidatoId: base ? base.id : '',
    cargo: base ? base.cargoPostula : '',
    familiaCargo: base ? base.familiaCargo : FAMILIAS_CARGO[0],
    fechaSolicitud: hoy(),
    responsable: RESPONSABLES_EVALUADORES[0],
    observaciones: '',
  })
  const [errores, setErrores] = useState({})

  const set = (campo) => (e) => setForm({ ...form, [campo]: e.target.value })
  const cls = (campo) => `form-control ${errores[campo] ? 'is-invalid' : ''}`

  const cambiarCandidato = (e) => {
    const cand = candidatos.find((c) => c.id === Number(e.target.value))
    setForm({
      ...form,
      candidatoId: e.target.value,
      cargo: cand ? cand.cargoPostula : form.cargo,
      familiaCargo: cand ? cand.familiaCargo : form.familiaCargo,
    })
  }

  const handleSubmit = (e) => {
    e.preventDefault()
    const errs = validarSolicitud(form)
    setErrores(errs)
    if (Object.keys(errs).length === 0) onSave(form)
  }

  return (
    <ModalBase titulo="Nueva Solicitud de Evaluación Psicolaboral" onClose={onClose}>
      <form onSubmit={handleSubmit} noValidate>
        <div className="modal-body">
          <CampoForm id="sol-candidato" label="Candidato Asociado" error={errores.candidatoId}>
            <select id="sol-candidato" className="form-select" value={form.candidatoId} onChange={cambiarCandidato}>
              {candidatos.map((c) => <option key={c.id} value={c.id}>{c.nombre}</option>)}
            </select>
          </CampoForm>
          <CampoForm id="sol-cargo" label="Cargo a Evaluar" error={errores.cargo}>
            <input id="sol-cargo" className={cls('cargo')} value={form.cargo} onChange={set('cargo')} />
          </CampoForm>
          <div className="row g-2">
            <div className="col-sm-6">
              <CampoForm id="sol-familia" label="Familia de Cargo">
                <select id="sol-familia" className="form-select" value={form.familiaCargo} onChange={set('familiaCargo')}>
                  {FAMILIAS_CARGO.map((f) => <option key={f} value={f}>{f}</option>)}
                </select>
              </CampoForm>
            </div>
            <div className="col-sm-6">
              <CampoForm id="sol-fecha" label="Fecha de Solicitud" error={errores.fechaSolicitud}>
                <input id="sol-fecha" type="date" className={cls('fechaSolicitud')} value={form.fechaSolicitud} onChange={set('fechaSolicitud')} />
              </CampoForm>
            </div>
          </div>
          <CampoForm id="sol-resp" label="Profesional Evaluador Responsable">
            <select id="sol-resp" className="form-select" value={form.responsable} onChange={set('responsable')}>
              {RESPONSABLES_EVALUADORES.map((r) => <option key={r} value={r}>{r}</option>)}
            </select>
          </CampoForm>
          <CampoForm id="sol-obs" label="Observaciones Iniciales de Reclutamiento">
            <textarea id="sol-obs" rows="2" className="form-control" placeholder="Ej: Priorizar evaluación de tolerancia al trabajo en turnos rotativos..." value={form.observaciones} onChange={set('observaciones')}></textarea>
          </CampoForm>
        </div>
        <div className="modal-footer bg-light">
          <button type="button" className="btn btn-secondary" onClick={onClose}>Cancelar</button>
          <button type="submit" className="btn btn-primary">Crear Solicitud</button>
        </div>
      </form>
    </ModalBase>
  )
}
