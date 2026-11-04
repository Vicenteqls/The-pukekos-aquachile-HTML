import React from 'react'
import { Link } from 'react-router-dom'

export default function NotFoundPage() {
  return (
    <div className="container py-5 text-center">
      <div className="card border-0 shadow-sm p-5 mx-auto" style={{ maxWidth: '500px' }}>
        <i className="bi bi-compass fs-1 text-primary mb-3"></i>
        <h2 className="fw-bold mb-2">404 - Página No Encontrada</h2>
        <p className="text-muted mb-4">
          La ruta ingresada no existe en el sistema de evaluación psicolaboral de AquaChile.
        </p>
        <Link to="/" className="btn btn-primary">
          <i className="bi bi-house-door me-2"></i>
          Volver al Inicio (Resumen)
        </Link>
      </div>
    </div>
  )
}
