import React, { useState, useEffect } from 'react'
import { useSearchParams, useNavigate } from 'react-router-dom'
import SolicitudesPanel from '../components/SolicitudesPanel'
import SolicitudFormModal from '../components/SolicitudFormModal'
import { usePsicolaboral } from '../context/PsicolaboralContext'

export default function SolicitudesPage() {
  const {
    solicitudes,
    candidatos,
    puedeGestionarCandidatos,
    puedeEvaluar,
    agregarSolicitud,
    actualizarEvaluacion
  } = usePsicolaboral()

  const [searchParams, setSearchParams] = useSearchParams()
  const navigate = useNavigate()

  const estadoParam = searchParams.get('estado') || 'Todos'
  const [filtroEstado, setFiltroEstado] = useState(estadoParam)
  const [modalNuevaSolicitud, setModalNuevaSolicitud] = useState(false)

  useEffect(() => {
    const p = searchParams.get('estado') || 'Todos'
    setFiltroEstado(p)
  }, [searchParams])

  const handleCambiarFiltroEstado = (nuevoEstado) => {
    setFiltroEstado(nuevoEstado)
    if (nuevoEstado === 'Todos') {
      searchParams.delete('estado')
      setSearchParams(searchParams)
    } else {
      setSearchParams({ estado: nuevoEstado })
    }
  }

  const handleCrearSolicitud = (datos) => {
    const nueva = agregarSolicitud(datos)
    navigate(`/solicitudes/${nueva.id}`)
  }

  return (
    <div className="container">
      {/* Encabezado */}
      <div className="d-flex flex-column flex-md-row justify-content-between align-items-md-center mb-4 gap-3">
        <div>
          <h2 className="fw-bold mb-1 h3">Seguimiento de Solicitudes</h2>
          <p className="text-muted small mb-0">
            Control de flujo y trazabilidad de las evaluaciones psicolaborales de AquaChile
          </p>
        </div>

        {puedeGestionarCandidatos && (
          <button
            type="button"
            className="btn btn-primary"
            onClick={() => setModalNuevaSolicitud(true)}
          >
            <i className="bi bi-plus-circle me-1"></i>
            Nueva Solicitud
          </button>
        )}
      </div>

      {/* Panel interactivo de solicitudes */}
      <SolicitudesPanel
        solicitudes={solicitudes}
        candidatos={candidatos}
        puedeEvaluar={puedeEvaluar}
        filtroEstado={filtroEstado}
        onFiltroEstado={handleCambiarFiltroEstado}
        onActualizarEvaluacion={actualizarEvaluacion}
      />

      {/* Modal para crear nueva solicitud */}
      <SolicitudFormModal
        mostrar={modalNuevaSolicitud}
        candidatos={candidatos}
        candidatoPreseleccionado={null}
        onCerrar={() => setModalNuevaSolicitud(false)}
        onGuardar={handleCrearSolicitud}
      />
    </div>
  )
}
