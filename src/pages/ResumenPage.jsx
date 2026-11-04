import React, { useState } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import IndicadorCard from '../components/IndicadorCard'
import CandidatoFormModal from '../components/CandidatoFormModal'
import SolicitudFormModal from '../components/SolicitudFormModal'
import { usePsicolaboral } from '../context/PsicolaboralContext'

export default function ResumenPage() {
  const {
    usuario,
    candidatos,
    solicitudes,
    puedeGestionarCandidatos,
    agregarCandidato,
    agregarSolicitud,
    obtenerCandidato
  } = usePsicolaboral()

  const navigate = useNavigate()

  // Control de modales
  const [modalCandidato, setModalCandidato] = useState(false)
  const [modalSolicitud, setModalSolicitud] = useState(false)

  // Indicadores cuantitativos (RF10)
  const totalCandidatos = candidatos.length
  const pendientes = solicitudes.filter((s) => s.estado === 'Pendiente').length
  const enProceso = solicitudes.filter((s) => s.estado === 'En proceso').length
  const finalizadas = solicitudes.filter((s) => s.estado === 'Finalizada').length

  // Solicitudes prioritarias que requieren atención (no finalizadas, ordenadas por antigüedad)
  const requierenAtencion = solicitudes
    .filter((s) => s.estado !== 'Finalizada')
    .sort((a, b) => a.fechaSolicitud.localeCompare(b.fechaSolicitud))

  const handleGuardarCandidato = (datos) => {
    agregarCandidato(datos)
  }

  const handleGuardarSolicitud = (datos) => {
    const nueva = agregarSolicitud(datos)
    navigate(`/solicitudes/${nueva.id}`)
  }

  const renderBadgeEstado = (estado) => {
    if (estado === 'Pendiente') {
      return <span className="badge badge-pendiente">Pendiente</span>
    }
    if (estado === 'En proceso') {
      return <span className="badge badge-proceso">En proceso</span>
    }
    return <span className="badge badge-finalizada">Finalizada</span>
  }

  return (
    <div className="container">
      {/* Encabezado y Acciones Principales */}
      <div className="d-flex flex-column flex-md-row justify-content-between align-items-md-center mb-4 gap-3">
        <div>
          <h2 className="fw-bold mb-1 h3">
            Dashboard de Evaluación Psicolaboral
          </h2>
          <p className="text-muted small mb-0">
            Flujo centralizado de Reclutamiento y Selección AquaChile · Perfil activo:{' '}
            <strong className="text-primary">{usuario?.rol}</strong>
          </p>
        </div>

        {puedeGestionarCandidatos && (
          <div className="d-flex gap-2">
            <button
              type="button"
              className="btn btn-outline-primary"
              onClick={() => setModalCandidato(true)}
            >
              <i className="bi bi-person-plus me-1"></i>
              Registrar Candidato
            </button>
            <button
              type="button"
              className="btn btn-primary"
              onClick={() => setModalSolicitud(true)}
            >
              <i className="bi bi-plus-circle me-1"></i>
              Crear Solicitud
            </button>
          </div>
        )}
      </div>

      {/* Indicadores KPI (RF10) */}
      <div className="row g-3 mb-4">
        <div className="col-6 col-lg-3">
          <IndicadorCard
            titulo="Total Candidatos"
            valor={totalCandidatos}
            subtitulo="Registrados en plataforma"
            icono="bi-people-fill"
            variante="primary"
            onClick={() => navigate('/candidatos')}
          />
        </div>
        <div className="col-6 col-lg-3">
          <IndicadorCard
            titulo="Solicitudes Pendientes"
            valor={pendientes}
            subtitulo="Por iniciar evaluación"
            icono="bi-hourglass-split"
            variante="warning"
            onClick={() => navigate('/solicitudes?estado=Pendiente')}
          />
        </div>
        <div className="col-6 col-lg-3">
          <IndicadorCard
            titulo="En Proceso"
            valor={enProceso}
            subtitulo="Entrevista / Test en curso"
            icono="bi-arrow-repeat"
            variante="info"
            onClick={() => navigate('/solicitudes?estado=En proceso')}
          />
        </div>
        <div className="col-6 col-lg-3">
          <IndicadorCard
            titulo="Evaluaciones Finalizadas"
            valor={finalizadas}
            subtitulo="Con informe / conclusión"
            icono="bi-check2-all"
            variante="success"
            onClick={() => navigate('/solicitudes?estado=Finalizada')}
          />
        </div>
      </div>

      {/* Panel "Requieren Atención" */}
      <div className="card border-0 shadow-sm mb-4">
        <div className="card-header bg-white py-3 d-flex justify-content-between align-items-center">
          <div>
            <h5 className="mb-0 fw-bold">
              <i className="bi bi-bell text-warning me-2"></i>
              Requieren Atención Prioritaria ({requierenAtencion.length})
            </h5>
            <small className="text-muted">
              Evaluaciones abiertas ordenadas por fecha más antigua
            </small>
          </div>
          <Link to="/solicitudes" className="btn btn-sm btn-outline-primary">
            Ver todas las solicitudes
            <i className="bi bi-arrow-right ms-1"></i>
          </Link>
        </div>

        <div className="card-body p-0">
          <div className="table-responsive">
            <table className="table table-hover align-middle mb-0">
              <thead className="table-light small text-uppercase text-muted">
                <tr>
                  <th className="ps-3">ID</th>
                  <th>Candidato</th>
                  <th>Cargo Postulado</th>
                  <th>Fecha Solicitud</th>
                  <th>Responsable</th>
                  <th>Estado</th>
                  <th className="text-end pe-3">Acción</th>
                </tr>
              </thead>
              <tbody>
                {requierenAtencion.length === 0 ? (
                  <tr>
                    <td colSpan="7" className="text-center py-4 text-muted">
                      <i className="bi bi-check-circle fs-3 text-success d-block mb-1"></i>
                      ¡Al día! No existen solicitudes pendientes ni en proceso.
                    </td>
                  </tr>
                ) : (
                  requierenAtencion.map((sol) => {
                    const cand = obtenerCandidato(sol.candidatoId)
                    return (
                      <tr key={sol.id}>
                        <td className="ps-3 fw-bold text-secondary">#{sol.id}</td>
                        <td>
                          <div className="fw-semibold text-dark">
                            {cand?.nombre || 'Candidato Desconocido'}
                          </div>
                          <div className="small text-muted">{cand?.correo || '-'}</div>
                        </td>
                        <td>
                          <div className="fw-medium">{sol.cargo}</div>
                          <span className="badge bg-light text-secondary border">
                            {sol.familiaCargo}
                          </span>
                        </td>
                        <td className="small">
                          <i className="bi bi-calendar3 me-1 text-muted"></i>
                          {sol.fechaSolicitud}
                        </td>
                        <td className="small">
                          <i className="bi bi-person-check me-1 text-primary"></i>
                          {sol.responsable}
                        </td>
                        <td>{renderBadgeEstado(sol.estado)}</td>
                        <td className="text-end pe-3">
                          <Link
                            to={`/solicitudes/${sol.id}`}
                            className="btn btn-sm btn-outline-primary"
                          >
                            <i className="bi bi-journal-text me-1"></i>
                            Ver Ficha
                          </Link>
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

      {/* Modales */}
      <CandidatoFormModal
        mostrar={modalCandidato}
        candidatoEditando={null}
        onCerrar={() => setModalCandidato(false)}
        onGuardar={handleGuardarCandidato}
      />

      <SolicitudFormModal
        mostrar={modalSolicitud}
        candidatos={candidatos}
        candidatoPreseleccionado={null}
        onCerrar={() => setModalSolicitud(false)}
        onGuardar={handleGuardarSolicitud}
      />
    </div>
  )
}
