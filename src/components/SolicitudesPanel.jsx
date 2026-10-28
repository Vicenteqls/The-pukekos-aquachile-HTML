import React, { useState } from 'react'

export const ESTADOS = ['Todos', 'Pendiente', 'En proceso', 'Finalizada']

export function BadgeEstado({ estado }) {
  const clase = estado === 'Pendiente' ? 'badge-pendiente' : estado === 'En proceso' ? 'badge-proceso' : 'badge-finalizada'
  return <span className={`badge ${clase}`}>{estado}</span>
}

// RF06 y RF07: listado de solicitudes con búsqueda y filtros (estado y familia de cargo)
export default function SolicitudesPanel({
  solicitudes,
  candidatos,
  puedeEvaluar,
  filtroEstado,
  onFiltroEstado,
  onAbrir,
}) {
  const [busqueda, setBusqueda] = useState('')
  const [filtroFamilia, setFiltroFamilia] = useState('Todas')

  const obtenerCandidato = (candidatoId) =>
    candidatos.find((c) => c.id === Number(candidatoId)) || { nombre: 'Candidato no encontrado', correo: '-' }

  const familiasDisponibles = ['Todas', ...new Set(solicitudes.map((s) => s.familiaCargo))]

  const solicitudesFiltradas = solicitudes.filter((sol) => {
    const cand = obtenerCandidato(sol.candidatoId)
    const texto = `${cand.nombre} ${sol.cargo} ${sol.responsable}`.toLowerCase()
    return (
      texto.includes(busqueda.toLowerCase()) &&
      (filtroEstado === 'Todos' || sol.estado === filtroEstado) &&
      (filtroFamilia === 'Todas' || sol.familiaCargo === filtroFamilia)
    )
  })

  const limpiar = () => {
    setBusqueda('')
    setFiltroFamilia('Todas')
    onFiltroEstado('Todos')
  }

  return (
    <div className="card border-0 shadow-sm">
      <div className="card-header bg-white py-3">
        <div className="row g-2 align-items-center">
          <div className="col-12 col-md-4">
            <h5 className="mb-0 fw-bold">
              <i className="bi bi-clipboard2-check text-primary me-2"></i>
              Solicitudes y Evaluaciones
            </h5>
          </div>
          <div className="col-12 col-sm-7 col-md-5">
            <div className="input-group input-group-sm">
              <span className="input-group-text bg-light"><i className="bi bi-search"></i></span>
              <input
                type="search"
                className="form-control"
                aria-label="Buscar solicitudes"
                placeholder="Buscar candidato, cargo o evaluador..."
                value={busqueda}
                onChange={(e) => setBusqueda(e.target.value)}
              />
            </div>
          </div>
          <div className="col-12 col-sm-5 col-md-3">
            <select
              className="form-select form-select-sm"
              aria-label="Filtrar por familia de cargo"
              value={filtroFamilia}
              onChange={(e) => setFiltroFamilia(e.target.value)}
            >
              {familiasDisponibles.map((fam) => (
                <option key={fam} value={fam}>{fam === 'Todas' ? 'Familia: Todas' : fam}</option>
              ))}
            </select>
          </div>
        </div>

        <div className="d-flex flex-wrap gap-2 mt-3" role="group" aria-label="Filtrar por estado">
          {ESTADOS.map((est) => {
            const n = est === 'Todos' ? solicitudes.length : solicitudes.filter((x) => x.estado === est).length
            return (
              <button
                key={est}
                type="button"
                aria-pressed={filtroEstado === est}
                className={`btn btn-sm rounded-pill ${filtroEstado === est ? 'btn-primary' : 'btn-outline-secondary'}`}
                onClick={() => onFiltroEstado(est)}
              >
                {est} <span className="badge bg-white text-dark ms-1">{n}</span>
              </button>
            )
          })}
        </div>
      </div>

      <div className="card-body p-0">
        <div className="table-responsive">
          <table className="table table-hover align-middle mb-0">
            <thead className="table-light small text-uppercase text-muted">
              <tr>
                <th className="ps-3">ID</th>
                <th>Candidato</th>
                <th>Cargo / Familia</th>
                <th>Solicitud</th>
                <th>Responsable</th>
                <th>Estado</th>
                <th>Evaluación</th>
                <th className="text-end pe-3">Acciones</th>
              </tr>
            </thead>
            <tbody>
              {solicitudesFiltradas.length === 0 ? (
                <tr>
                  <td colSpan="8" className="text-center py-4 text-muted">
                    <i className="bi bi-inbox fs-2 d-block mb-1"></i>
                    No hay solicitudes con estos filtros.{' '}
                    <button type="button" className="btn btn-link btn-sm p-0 align-baseline" onClick={limpiar}>
                      Limpiar filtros
                    </button>
                  </td>
                </tr>
              ) : (
                solicitudesFiltradas.map((sol) => {
                  const cand = obtenerCandidato(sol.candidatoId)
                  return (
                    <tr key={sol.id}>
                      <td className="ps-3 fw-semibold text-secondary">#{sol.id}</td>
                      <td>
                        <div className="fw-semibold text-dark">{cand.nombre}</div>
                        <div className="small text-muted">{cand.correo}</div>
                      </td>
                      <td>
                        <div className="fw-medium">{sol.cargo}</div>
                        <span className="badge bg-light text-secondary border">{sol.familiaCargo}</span>
                      </td>
                      <td className="small">{sol.fechaSolicitud}</td>
                      <td className="small">
                        <i className="bi bi-person-check me-1 text-secondary"></i>
                        {sol.responsable}
                      </td>
                      <td><BadgeEstado estado={sol.estado} /></td>
                      <td className="small">
                        {sol.fechaEvaluacion ? (
                          <div>
                            <div className="fw-semibold text-success">
                              <i className="bi bi-calendar-check me-1"></i>
                              {sol.fechaEvaluacion}
                            </div>
                            <div className="text-muted text-truncate" style={{ maxWidth: '180px' }}>
                              {sol.resultadoEvaluacion || sol.observaciones}
                            </div>
                          </div>
                        ) : (
                          <span className="text-muted fst-italic">Sin evaluar</span>
                        )}
                      </td>
                      <td className="text-end pe-3">
                        <button type="button" className="btn btn-sm btn-outline-primary" onClick={() => onAbrir(sol)}>
                          <i className="bi bi-eye me-1"></i>
                          {puedeEvaluar ? 'Gestionar / Evaluar' : 'Ver Detalle'}
                        </button>
                      </td>
                    </tr>
                  )
                })
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}
