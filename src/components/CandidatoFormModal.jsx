import { useState } from 'react'
import ModalBase from './ModalBase'
import CampoForm from './CampoForm'
import { FAMILIAS_CARGO } from '../data/datosIniciales'
import { validarCandidato } from '../utils/validaciones'

const VACIO = { nombre: '', correo: '', telefono: '', cargoPostula: '', familiaCargo: FAMILIAS_CARGO[0] }

// RF02 (registrar) y RF03 (editar) con validaciones por campo
export default function CandidatoFormModal({ candidato, onClose, onSave }) {
  const [form, setForm] = useState(candidato ? { ...VACIO, ...candidato } : VACIO)
  const [errores, setErrores] = useState({})

  const set = (campo) => (e) => setForm({ ...form, [campo]: e.target.value })
  const cls = (campo) => `form-control ${errores[campo] ? 'is-invalid' : ''}`

  const handleSubmit = (e) => {
    e.preventDefault()
    const errs = validarCandidato(form)
    setErrores(errs)
    if (Object.keys(errs).length === 0) {
      const { nombre, correo, telefono, cargoPostula, familiaCargo } = form
      onSave({ nombre: nombre.trim(), correo: correo.trim(), telefono: telefono.trim(), cargoPostula: cargoPostula.trim(), familiaCargo })
    }
  }

  return (
    <ModalBase titulo={candidato ? 'Editar Candidato' : 'Registrar Nuevo Candidato'} onClose={onClose}>
      <form onSubmit={handleSubmit} noValidate>
        <div className="modal-body">
          <CampoForm id="cand-nombre" label="Nombre Completo (Ficticio)" error={errores.nombre}>
            <input id="cand-nombre" className={cls('nombre')} placeholder="Ej: Pedro Pablo Pérez" value={form.nombre} onChange={set('nombre')} />
          </CampoForm>
          <div className="row g-2">
            <div className="col-sm-6">
              <CampoForm id="cand-correo" label="Correo Electrónico" error={errores.correo}>
                <input id="cand-correo" type="email" className={cls('correo')} placeholder="ejemplo@demo.cl" value={form.correo} onChange={set('correo')} />
              </CampoForm>
            </div>
            <div className="col-sm-6">
              <CampoForm id="cand-telefono" label="Teléfono" error={errores.telefono}>
                <input id="cand-telefono" className={cls('telefono')} placeholder="+56 9 1234 5678" value={form.telefono} onChange={set('telefono')} />
              </CampoForm>
            </div>
          </div>
          <CampoForm id="cand-cargo" label="Cargo al que Postula" error={errores.cargoPostula}>
            <input id="cand-cargo" className={cls('cargoPostula')} placeholder="Ej: Operador de Alimentación Automatizada" value={form.cargoPostula} onChange={set('cargoPostula')} />
          </CampoForm>
          <CampoForm id="cand-familia" label="Familia de Cargo">
            <select id="cand-familia" className="form-select" value={form.familiaCargo} onChange={set('familiaCargo')}>
              {FAMILIAS_CARGO.map((f) => <option key={f} value={f}>{f}</option>)}
            </select>
          </CampoForm>
        </div>
        <div className="modal-footer bg-light">
          <button type="button" className="btn btn-secondary" onClick={onClose}>Cancelar</button>
          <button type="submit" className="btn btn-primary">Guardar Candidato</button>
        </div>
      </form>
    </ModalBase>
  )
}
