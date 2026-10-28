import { useState } from 'react'
import CandidatoCard from '../components/CandidatoCard'
import { useDatos } from '../context/DatosContext'
import { puedeGestionarCandidatos } from '../utils/permisos'
import { useRol } from '../utils/useRol'

// RF02 y RF03: listado y búsqueda de candidatos
export default function CandidatosPage() {
  const { candidatos, solicitudes, abrirModalCandidato, abrirModalSolicitud } = useDatos()
  const rol = useRol()
  const [busqueda, setBusqueda] = useState('')

  const filtrados = candidatos.filter((c) =>
    `${c.nombre} ${c.cargoPostula} ${c.familiaCargo}`.toLowerCase().includes(busqueda.toLowerCase()),
  )

  return (
    <div>
      <div className="row g-2 align-items-center mb-3">
        <div className="col-12 col-md-6">
          <div className="input-group">
            <span className="input-group-text bg-white"><i className="bi bi-search"></i></span>
            <input
              type="search"
              className="form-control"
              aria-label="Buscar candidatos"
              placeholder="Buscar candidato, cargo o familia..."
              value={busqueda}
              onChange={(e) => setBusqueda(e.target.value)}
            />
          </div>
        </div>
        <div className="col-12 col-md-6 text-md-end small text-muted">
          Mostrando {filtrados.length} de {candidatos.length} candidatos · datos simulados
        </div>
      </div>

      <div className="row g-3">
        {filtrados.length === 0 && (
          <div className="col-12 text-center text-muted py-5">
            <i className="bi bi-search fs-1 d-block mb-2"></i>
            No hay candidatos que coincidan con la búsqueda.
          </div>
        )}
        {filtrados.map((cand) => (
          <div key={cand.id} className="col-12 col-md-6 col-lg-4 col-xl-3">
            <CandidatoCard
              candidato={cand}
              solicitudesCount={solicitudes.filter((s) => s.candidatoId === cand.id).length}
              onEditar={abrirModalCandidato}
              onCrearSolicitud={abrirModalSolicitud}
              puedeGestionarCandidatos={puedeGestionarCandidatos(rol)}
            />
          </div>
        ))}
      </div>
    </div>
  )
}
