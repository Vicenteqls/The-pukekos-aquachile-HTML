import React, { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import CandidatoCard from '../components/CandidatoCard'
import CandidatoFormModal from '../components/CandidatoFormModal'
import SolicitudFormModal from '../components/SolicitudFormModal'
import { usePsicolaboral } from '../context/PsicolaboralContext'

export default function CandidatosPage() {
  const {
    candidatos,
    solicitudes,
    puedeGestionarCandidatos,
    agregarCandidato,
    actualizarCandidato,
    agregarSolicitud
  } = usePsicolaboral()

  const navigate = useNavigate()

  const [busqueda, setBusqueda] = useState('')
  const [modalCandidato, setModalCandidato] = useState(false)
  const [candidatoEditando, setCandidatoEditando] = useState(null)
  const [modalSolicitud, setModalSolicitud] = useState(false)
  const [candidatoParaSolicitud, setCandidatoParaSolicitud] = useState(null)

  const candidatosFiltrados = candidatos.filter((c) => {
    const texto = `${c.nombre} ${c.correo} ${c.cargoPostula} ${c.familiaCargo}`.toLowerCase()
    return texto.includes(busqueda.toLowerCase())
  })

  const abrirNuevoCandidato = () => {
    setCandidatoEditando(null)
    setModalCandidato(true)
  }

  const abrirEditarCandidato = (candidato) => {
    setCandidatoEditando(candidato)
    setModalCandidato(true)
  }

  const abrirNuevaSolicitud = (candidato) => {
    setCandidatoParaSolicitud(candidato)
    setModalSolicitud(true)
  }

  const handleGuardarCandidato = (form) => {
    if (candidatoEditando) {
      actualizarCandidato(candidatoEditando.id, form)
    } else {
      agregarCandidato(form)
    }
  }

  const handleGuardarSolicitud = (form) => {
    const nueva = agregarSolicitud(form)
    navigate(`/solicitudes/${nueva.id}`)
  }

  return (
    <div className="container">
      {/* Encabezado */}
      <div className="d-flex flex-column flex-md-row justify-content-between align-items-md-center mb-4 gap-3">
        <div>
          <h2 className="fw-bold mb-1 h3">Gestión de Candidatos</h2>
          <p className="text-muted small mb-0">
            Registro y perfil de postulantes para centros de cultivo y plantas de AquaChile
          </p>
        </div>

        {puedeGestionarCandidatos && (
          <button
            type="button"
            className="btn btn-primary"
            onClick={abrirNuevoCandidato}
          >
            <i className="bi bi-person-plus me-1"></i>
            Registrar Nuevo Candidato
          </button>
        )}
      </div>

      {/* Barra de búsqueda */}
      <div className="card border-0 shadow-sm mb-4">
        <div className="card-body py-2">
          <div className="input-group">
            <span className="input-group-text bg-white border-0">
              <i className="bi bi-search text-muted"></i>
            </span>
            <input
              type="text"
              className="form-control border-0 shadow-none ps-0"
              placeholder="Buscar por nombre, cargo, familia o correo..."
              value={busqueda}
              onChange={(e) => setBusqueda(e.target.value)}
              aria-label="Buscar candidatos"
            />
            {busqueda && (
              <button
                type="button"
                className="btn btn-link text-muted btn-sm"
                onClick={() => setBusqueda('')}
              >
                Limpiar
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Grid de Candidatos con .map() (Clases 3 y 4) */}
      <div className="row g-3">
        {candidatosFiltrados.length === 0 ? (
          <div className="col-12">
            <div className="card border-0 shadow-sm text-center py-5">
              <div className="card-body text-muted">
                <i className="bi bi-person-x fs-1 d-block mb-2 text-secondary"></i>
                <h5>No se encontraron candidatos</h5>
                <p className="small mb-3">
                  No hay postulantes que coincidan con el término "{busqueda}".
                </p>
                <button
                  type="button"
                  className="btn btn-outline-secondary btn-sm"
                  onClick={() => setBusqueda('')}
                >
                  Restablecer búsqueda
                </button>
              </div>
            </div>
          </div>
        ) : (
          candidatosFiltrados.map((candidato) => {
            const count = solicitudes.filter(
              (s) => s.candidatoId === candidato.id
            ).length
            return (
              <div key={candidato.id} className="col-12 col-md-6 col-lg-4">
                <CandidatoCard
                  candidato={candidato}
                  solicitudesCount={count}
                  onEditar={abrirEditarCandidato}
                  onCrearSolicitud={abrirNuevaSolicitud}
                  puedeGestionarCandidatos={puedeGestionarCandidatos}
                />
              </div>
            )
          })
        )}
      </div>

      {/* Modales */}
      <CandidatoFormModal
        mostrar={modalCandidato}
        candidatoEditando={candidatoEditando}
        onCerrar={() => setModalCandidato(false)}
        onGuardar={handleGuardarCandidato}
      />

      <SolicitudFormModal
        mostrar={modalSolicitud}
        candidatos={candidatos}
        candidatoPreseleccionado={candidatoParaSolicitud}
        onCerrar={() => setModalSolicitud(false)}
        onGuardar={handleGuardarSolicitud}
      />
    </div>
  )
}
