import React from 'react'

export default function CandidatoCard({
  candidato,
  solicitudesCount,
  onEditar,
  onCrearSolicitud,
  puedeGestionarCandidatos
}) {
  return (
    <div className="card border-0 shadow-sm h-100 card-hover">
      <div className="card-body d-flex flex-column justify-content-between">
        <div>
          <div className="d-flex justify-content-between align-items-start mb-2">
            <div>
              <h6 className="fw-bold mb-0 text-dark">{candidato.nombre}</h6>
              <span className="badge bg-secondary bg-opacity-10 text-secondary border mt-1">
                {candidato.familiaCargo}
              </span>
            </div>
            <span className="badge rounded-pill bg-primary bg-opacity-10 text-primary">
              {solicitudesCount} {solicitudesCount === 1 ? 'solicitud' : 'solicitudes'}
            </span>
          </div>

          <p className="small text-primary fw-semibold mb-2">
            <i className="bi bi-briefcase me-1"></i>
            {candidato.cargoPostula}
          </p>

          <ul className="list-unstyled small text-muted mb-3">
            <li className="mb-1">
              <i className="bi bi-envelope me-2"></i>
              {candidato.correo}
            </li>
            <li>
              <i className="bi bi-telephone me-2"></i>
              {candidato.telefono}
            </li>
          </ul>
        </div>

        {puedeGestionarCandidatos && (
          <div className="d-flex gap-2 pt-2 border-top">
            <button
              type="button"
              className="btn btn-sm btn-outline-secondary flex-grow-1"
              onClick={() => onEditar(candidato)}
            >
              <i className="bi bi-pencil-square me-1"></i>
              Editar
            </button>
            <button
              type="button"
              className="btn btn-sm btn-primary flex-grow-1"
              onClick={() => onCrearSolicitud(candidato)}
            >
              <i className="bi bi-file-earmark-plus me-1"></i>
              Nueva Solicitud
            </button>
          </div>
        )}
      </div>
    </div>
  )
}