import { memo } from 'react'

function CandidatoCard({
  candidato,
  solicitudesCount,
  onEditar,
  onCrearSolicitud,
  puedeGestionarCandidatos,
  onAgendarEntrevista
}) {
  return (
    <div className="card border-0 shadow-sm h-100 card-hover candidato-card-custom">
      <div className="card-body d-flex flex-column justify-content-between p-3 p-md-4">
        <div>
          <div className="d-flex justify-content-between align-items-start mb-2 gap-2">
            <div className="min-w-0 flex-grow-1">
              <h6 className="fw-bold mb-0 text-dark lh-sm" title={candidato.nombre}>
                {candidato.nombre}
              </h6>
            </div>
            <span
              className="badge rounded-pill bg-primary bg-opacity-10 text-primary border border-primary border-opacity-25 text-nowrap flex-shrink-0"
              style={{ fontSize: '0.75rem' }}
              title={`${solicitudesCount} ${solicitudesCount === 1 ? 'solicitud asociada' : 'solicitudes asociadas'}`}
            >
              {solicitudesCount} {solicitudesCount === 1 ? 'solicitud' : 'solicitudes'}
            </span>
          </div>

          <div className="mb-2.5 d-flex flex-column gap-1">
            <div>
              <span
                className="badge bg-light text-secondary border fw-normal"
                style={{ fontSize: '0.72rem' }}
                title={`Familia: ${candidato.familiaCargo}`}
              >
                <i className="bi bi-diagram-3 me-1 text-muted"></i>
                {candidato.familiaCargo}
              </span>
            </div>
            <div
              className="small text-primary fw-semibold d-flex align-items-center gap-1.5"
              title={candidato.cargoPostula}
            >
              <i className="bi bi-briefcase flex-shrink-0 text-primary"></i>
              <span className="lh-sm">{candidato.cargoPostula}</span>
            </div>
          </div>

          <ul className="list-unstyled small text-muted mb-3 d-flex flex-column gap-1.5">
            <li
              className="d-flex align-items-center gap-2 text-break"
              title={candidato.correo}
            >
              <i className="bi bi-envelope text-secondary flex-shrink-0"></i>
              <span className="text-break">{candidato.correo}</span>
            </li>
            <li className="d-flex align-items-center gap-2 text-nowrap">
              <i className="bi bi-telephone text-secondary flex-shrink-0"></i>
              <span>{candidato.telefono}</span>
            </li>
          </ul>
        </div>

        {puedeGestionarCandidatos && (
          <div className="d-flex flex-column gap-2 pt-3 border-top mt-auto">
            <div className="d-flex gap-2">
              <button
                type="button"
                className="btn btn-sm btn-outline-secondary flex-grow-1 btn-nowrap"
                onClick={() => onEditar(candidato)}
              >
                <i className="bi bi-pencil-square"></i>
                <span>Editar</span>
              </button>
              <button
                type="button"
                className="btn btn-sm btn-primary flex-grow-1 btn-nowrap"
                onClick={() => onCrearSolicitud(candidato)}
              >
                <i className="bi bi-file-earmark-plus"></i>
                <span>Nueva Solicitud</span>
              </button>
            </div>
            {onAgendarEntrevista && (
              <button
                type="button"
                className="btn btn-sm btn-outline-primary d-flex align-items-center justify-content-center gap-1.5 btn-nowrap"
                onClick={() => onAgendarEntrevista(candidato)}
              >
                <i className="bi bi-calendar-plus"></i>
                <span>Agendar Entrevista Meet</span>
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  )
}

export default memo(CandidatoCard)
