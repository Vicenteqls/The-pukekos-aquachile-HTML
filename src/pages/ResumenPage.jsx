import { useNavigate } from 'react-router-dom'
import IndicadorCard from '../components/IndicadorCard'
import { BadgeEstado } from '../components/SolicitudesPanel'
import { useDatos } from '../context/DatosContext'
import { puedeEvaluar } from '../utils/permisos'
import { useRol } from '../utils/useRol'

// RF10: indicadores del dashboard + solicitudes que requieren atención
export default function ResumenPage() {
  const { candidatos, solicitudes } = useDatos()
  const rol = useRol()
  const navigate = useNavigate()

  const cuenta = (estado) => solicitudes.filter((s) => s.estado === estado).length
  const irA = (estado) => navigate(estado ? `/solicitudes?estado=${encodeURIComponent(estado)}` : '/solicitudes')

  const requierenAtencion = solicitudes
    .filter((s) => s.estado !== 'Finalizada')
    .sort((a, b) => a.fechaSolicitud.localeCompare(b.fechaSolicitud))

  const nombre = (id) => candidatos.find((c) => c.id === Number(id))?.nombre || 'Candidato'

  return (
    <>
      <div className="row g-3 mb-4">
        <div className="col-6 col-lg-3">
          <IndicadorCard titulo="Total Candidatos" valor={candidatos.length} subtitulo="Registrados en plataforma"
            icono="bi-people-fill" variante="primary" onClick={() => navigate('/candidatos')} />
        </div>
        <div className="col-6 col-lg-3">
          <IndicadorCard titulo="Solicitudes Pendientes" valor={cuenta('Pendiente')} subtitulo="Por iniciar evaluación"
            icono="bi-hourglass-split" variante="warning" onClick={() => irA('Pendiente')} />
        </div>
        <div className="col-6 col-lg-3">
          <IndicadorCard titulo="En Proceso" valor={cuenta('En proceso')} subtitulo="Entrevista / Test en curso"
            icono="bi-arrow-repeat" variante="info" onClick={() => irA('En proceso')} />
        </div>
        <div className="col-6 col-lg-3">
          <IndicadorCard titulo="Evaluaciones Finalizadas" valor={cuenta('Finalizada')} subtitulo="Con informe / conclusión"
            icono="bi-check2-all" variante="success" onClick={() => irA('Finalizada')} />
        </div>
      </div>

      <div className="card border-0 shadow-sm">
        <div className="card-header bg-white py-3 d-flex justify-content-between align-items-center">
          <h5 className="mb-0 fw-bold">
            <i className="bi bi-bell text-warning me-2"></i>Requieren atención ({requierenAtencion.length})
          </h5>
          <button type="button" className="btn btn-sm btn-link" onClick={() => irA()}>Ver todas</button>
        </div>
        <ul className="list-group list-group-flush">
          {requierenAtencion.length === 0 && (
            <li className="list-group-item text-center text-muted py-4">
              <i className="bi bi-emoji-smile me-2"></i>Todo al día, no hay solicitudes pendientes.
            </li>
          )}
          {requierenAtencion.map((sol) => (
            <li key={sol.id} className="list-group-item d-flex flex-wrap align-items-center gap-2 py-3">
              <div className="flex-grow-1">
                <div className="fw-semibold">{nombre(sol.candidatoId)}</div>
                <div className="small text-muted">{sol.cargo} · solicitada {sol.fechaSolicitud}</div>
              </div>
              <BadgeEstado estado={sol.estado} />
              <button type="button" className="btn btn-sm btn-primary" onClick={() => navigate(`/solicitudes/${sol.id}`)}>
                {puedeEvaluar(rol) ? 'Evaluar' : 'Ver detalle'}
              </button>
            </li>
          ))}
        </ul>
      </div>
    </>
  )
}
