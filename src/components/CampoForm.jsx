// Campo de formulario reutilizable con etiqueta y mensaje de error por campo
export default function CampoForm({ id, label, error, children }) {
  return (
    <div className="mb-3">
      <label htmlFor={id} className="form-label small fw-semibold">{label}</label>
      {children}
      {error && <div className="invalid-feedback d-block" role="alert">{error}</div>}
    </div>
  )
}
