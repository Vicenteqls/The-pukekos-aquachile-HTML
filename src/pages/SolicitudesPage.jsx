import { Navigate, useLocation, useNavigate, useParams, useSearchParams } from 'react-router-dom'
import SolicitudesPanel, { ESTADOS } from '../components/SolicitudesPanel'
import EvaluacionModal from '../components/EvaluacionModal'
import { useDatos } from '../context/DatosContext'
import { puedeEvaluar } from '../utils/permisos'
import { useRol } from '../utils/useRol'

// Rutas: /solicitudes (listado, filtro en ?estado=) y /solicitudes/:id (detalle y evaluación)
export default function SolicitudesPage() {
  const { solicitudes, candidatos, actualizarEvaluacion } = useDatos()
  const rol = useRol()
  const { id } = useParams()
  const { search } = useLocation()
  const navigate = useNavigate()
  const [params, setParams] = useSearchParams()

  const estadoUrl = params.get('estado')
  const filtroEstado = ESTADOS.includes(estadoUrl) ? estadoUrl : 'Todos'

  const activa = id ? solicitudes.find((s) => s.id === Number(id)) : null
  if (id && !activa) return <Navigate to="/solicitudes" replace />

  const candidatoActivo = activa && (candidatos.find((c) => c.id === activa.candidatoId) || { nombre: 'Candidato no encontrado' })

  return (
    <>
      <SolicitudesPanel
        solicitudes={solicitudes}
        candidatos={candidatos}
        puedeEvaluar={puedeEvaluar(rol)}
        filtroEstado={filtroEstado}
        onFiltroEstado={(est) => setParams(est === 'Todos' ? {} : { estado: est })}
        onAbrir={(sol) => navigate({ pathname: `/solicitudes/${sol.id}`, search })}
      />
      {activa && (
        <EvaluacionModal
          key={activa.id}
          solicitud={activa}
          candidato={candidatoActivo}
          puedeEvaluar={puedeEvaluar(rol)}
          onClose={() => navigate({ pathname: '/solicitudes', search })}
          onSave={(sid, datos) => {
            actualizarEvaluacion(sid, datos)
            navigate({ pathname: '/solicitudes', search })
          }}
        />
      )}
    </>
  )
}
