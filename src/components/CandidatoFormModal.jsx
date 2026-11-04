import React, { useState, useEffect } from 'react'
import { FAMILIAS_CARGO } from '../context/PsicolaboralContext'

export default function CandidatoFormModal({
  candidatoEditando,
  mostrar,
  onCerrar,
  onGuardar
}) {
  const [form, setForm] = useState({
    nombre: '',
    correo: '',
    telefono: '',
    cargoPostula: '',
    familiaCargo: FAMILIAS_CARGO[0]
  })
  const [error, setError] = useState('')

  useEffect(() => {
    if (candidatoEditando) {
      setForm({
        nombre: candidatoEditando.nombre || '',
        correo: candidatoEditando.correo || '',
        telefono: candidatoEditando.telefono || '',
        cargoPostula: candidatoEditando.cargoPostula || '',
        familiaCargo: candidatoEditando.familiaCargo || FAMILIAS_CARGO[0]
      })
    } else {
      setForm({
        nombre: '',
        correo: '',
        telefono: '',
        cargoPostula: '',
        familiaCargo: FAMILIAS_CARGO[0]
      })
    }
    setError('')
  }, [candidatoEditando, mostrar])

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

  const handleSubmit = (e) => {
    e.preventDefault()
    if (
      !form.nombre.trim() ||
      !form.correo.trim() ||
      !form.telefono.trim() ||
      !form.cargoPostula.trim()
    ) {
      setError('Todos los campos son obligatorios para registrar al candidato.')
      return
    }

    // Validación básica de formato de correo
    if (!form.correo.includes('@') || !form.correo.includes('.')) {
      setError('Por favor ingrese un correo electrónico válido.')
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
              <i className="bi bi-person-fill-gear me-2"></i>
              {candidatoEditando ? 'Editar Candidato' : 'Registrar Nuevo Candidato'}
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
                <strong>Modo Simulación:</strong> El registro quedará disponible en memoria para evaluación.
              </div>

              {error && (
                <div className="alert alert-danger py-2 small" role="alert">
                  <i className="bi bi-exclamation-octagon me-1"></i>
                  {error}
                </div>
              )}

              <div className="mb-3">
                <label htmlFor="cand-nombre" className="form-label fw-semibold small">
                  Nombre Completo *
                </label>
                <input
                  id="cand-nombre"
                  type="text"
                  className="form-control"
                  placeholder="Ej: Rodrigo Andrés Valenzuela"
                  value={form.nombre}
                  onChange={(e) => setForm({ ...form, nombre: e.target.value })}
                  required
                />
              </div>

              <div className="row g-2 mb-3">
                <div className="col-12 col-md-6">
                  <label htmlFor="cand-correo" className="form-label fw-semibold small">
                    Correo Electrónico *
                  </label>
                  <input
                    id="cand-correo"
                    type="email"
                    className="form-control"
                    placeholder="nombre@ejemplo.cl"
                    value={form.correo}
                    onChange={(e) => setForm({ ...form, correo: e.target.value })}
                    required
                  />
                </div>
                <div className="col-12 col-md-6">
                  <label htmlFor="cand-telefono" className="form-label fw-semibold small">
                    Teléfono de Contacto *
                  </label>
                  <input
                    id="cand-telefono"
                    type="tel"
                    className="form-control"
                    placeholder="+56 9 1234 5678"
                    value={form.telefono}
                    onChange={(e) => setForm({ ...form, telefono: e.target.value })}
                    required
                  />
                </div>
              </div>

              <div className="mb-3">
                <label htmlFor="cand-cargo" className="form-label fw-semibold small">
                  Cargo al que Postula *
                </label>
                <input
                  id="cand-cargo"
                  type="text"
                  className="form-control"
                  placeholder="Ej: Encargado de Centro de Mar"
                  value={form.cargoPostula}
                  onChange={(e) => setForm({ ...form, cargoPostula: e.target.value })}
                  required
                />
              </div>

              <div className="mb-2">
                <label htmlFor="cand-familia" className="form-label fw-semibold small">
                  Familia de Cargo *
                </label>
                <select
                  id="cand-familia"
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
                <i className="bi bi-save me-1"></i>
                {candidatoEditando ? 'Guardar Cambios' : 'Registrar Candidato'}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  )
}
