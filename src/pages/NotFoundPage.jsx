import { Link } from 'react-router-dom'

export default function NotFoundPage() {
  return (
    <div className="text-center py-5">
      <i className="bi bi-compass display-4 text-secondary"></i>
      <h5 className="fw-bold mt-3">Página no encontrada</h5>
      <p className="text-muted">La dirección que buscas no existe en este MVP.</p>
      <Link to="/" className="btn btn-primary">Volver al Resumen</Link>
    </div>
  )
}
