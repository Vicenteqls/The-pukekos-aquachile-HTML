import { useState, useEffect, useCallback } from 'react'
import {
  obtenerOfertasApi,
  crearOfertaApi,
  actualizarOfertaApi,
  cambiarEstadoOfertaApi,
  eliminarOfertaApi
} from '../services/api'

const CATEGORIAS_OFERTA = [
  'Operaciones Centros de Cultivo',
  'Planta de Procesos',
  'Mantenimiento y Salud de Peces',
  'Administración y Logística'
]

const MODALIDADES = ['Presencial', 'Híbrida', 'Remota']

export default function OfertasAdminPanel({ rolActual, onAviso }) {
  const [ofertas, setOfertas] = useState([])
  const [cargando, setCargando] = useState(true)
  const [error, setError] = useState('')

  const [busqueda, setBusqueda] = useState('')
  const [filtroCategoria, setFiltroCategoria] = useState('Todas')
  const [filtroEstado, setFiltroEstado] = useState('Todos')

  const [mostrarModal, setMostrarModal] = useState(false)
  const [ofertaEditando, setOfertaEditando] = useState(null)
  const [guardando, setGuardando] = useState(false)
  const [errorForm, setErrorForm] = useState('')
  const [erroresCampo, setErroresCampo] = useState({ cargo: '', ubicacion: '', descripcion: '', cupos: '' })

  const [formOferta, setFormOferta] = useState({
    cargo: '',
    categoriaFamilia: CATEGORIAS_OFERTA[0],
    ubicacion: '',
    modalidad: MODALIDADES[0],
    fechaPublicacion: new Date().toISOString().split('T')[0],
    cupos: 1,
    descripcion: '',
    funcionesPrincipales: '',
    requisitos: '',
    beneficios: '',
    rangoSalarial: '',
    estado: 'Publicada',
    motivoCierre: ''
  })

  const puedeGestionar =
    rolActual === 'Analista de Reclutamiento' || rolActual === 'Administrador Académico'

  const cargarOfertas = useCallback(async (terminoBusqueda = busqueda) => {
    setCargando(true)
    setError('')
    try {
      const data = await obtenerOfertasApi({
        busqueda: terminoBusqueda,
        categoria: filtroCategoria,
        estado: filtroEstado
      })
      setOfertas(data)
    } catch {
      setError('No fue posible cargar las ofertas desde el backend.')
    } finally {
      setCargando(false)
    }
  }, [busqueda, filtroCategoria, filtroEstado])

  useEffect(() => {
    cargarOfertas()
  }, [cargarOfertas])

  const abrirCrearOferta = () => {
    setOfertaEditando(null)
    setErrorForm('')
    setErroresCampo({ cargo: '', ubicacion: '', descripcion: '', cupos: '' })
    setFormOferta({
      cargo: '',
      categoriaFamilia: CATEGORIAS_OFERTA[0],
      ubicacion: 'Región de Los Lagos',
      modalidad: MODALIDADES[0],
      fechaPublicacion: new Date().toISOString().split('T')[0],
      cupos: 1,
      descripcion: '',
      funcionesPrincipales: '',
      requisitos: '',
      beneficios: 'Casino, buses de acercamiento, seguro de salud complementario.',
      rangoSalarial: '$1.000.000 - $1.300.000 líquidos',
      estado: 'Publicada',
      motivoCierre: ''
    })
    setMostrarModal(true)
  }

  const abrirEditarOferta = (o) => {
    setOfertaEditando(o)
    setErrorForm('')
    setErroresCampo({ cargo: '', ubicacion: '', descripcion: '', cupos: '' })
    setFormOferta({
      cargo: o.cargo || '',
      categoriaFamilia: o.categoriaFamilia || CATEGORIAS_OFERTA[0],
      ubicacion: o.ubicacion || '',
      modalidad: o.modalidad || MODALIDADES[0],
      fechaPublicacion: o.fechaPublicacion || '',
      cupos: o.cupos || 1,
      descripcion: o.descripcion || '',
      funcionesPrincipales: o.funcionesPrincipales || '',
      requisitos: o.requisitos || '',
      beneficios: o.beneficios || '',
      rangoSalarial: o.rangoSalarial || '',
      estado: o.estado || 'Publicada',
      motivoCierre: o.motivoCierre || ''
    })
    setMostrarModal(true)
  }

  const handleGuardarOferta = async (e) => {
    e.preventDefault()
    const errs = { cargo: '', ubicacion: '', descripcion: '', cupos: '' }
    if (!formOferta.cargo.trim()) errs.cargo = 'El nombre del cargo es obligatorio.'
    if (!formOferta.ubicacion.trim()) errs.ubicacion = 'La ubicación es obligatoria.'
    if (!formOferta.descripcion.trim()) errs.descripcion = 'La descripción es obligatoria.'
    if (!Number(formOferta.cupos) || Number(formOferta.cupos) < 1) errs.cupos = 'Debe indicar al menos 1 cupo.'

    if (errs.cargo || errs.ubicacion || errs.descripcion || errs.cupos) {
      setErroresCampo(errs)
      setErrorForm('El cargo, ubicación y descripción son campos obligatorios.')
      return
    }

    setGuardando(true)
    setErrorForm('')

    try {
      if (ofertaEditando) {
        await actualizarOfertaApi(ofertaEditando.id, formOferta)
        onAviso?.(`Oferta "${formOferta.cargo}" actualizada con éxito.`)
      } else {
        await crearOfertaApi(formOferta)
        onAviso?.(`Nueva oferta laboral "${formOferta.cargo}" creada exitosamente.`)
      }
      setMostrarModal(false)
      cargarOfertas()
    } catch (err) {
      setErrorForm(err.message || 'Error al guardar la oferta.')
    } finally {
      setGuardando(false)
    }
  }

  const handleToggleEstado = async (oferta) => {
    const nuevoEstado = oferta.estado === 'Publicada' ? 'Despublicada' : 'Publicada'
    try {
      await cambiarEstadoOfertaApi(oferta.id, nuevoEstado)
      onAviso?.(`Oferta #${oferta.id} cambiada a "${nuevoEstado}".`)
      cargarOfertas()
    } catch {
      alert('No fue posible cambiar el estado de la oferta.')
    }
  }

  const handleCerrarOferta = async (oferta) => {
    const motivo = window.prompt(
      `Motivo de cierre para "${oferta.cargo}" (ej: Cupos cubiertos o Decisión administrativa):`,
      'Cierre por cupos cubiertos'
    )
    if (motivo === null) return
    try {
      await actualizarOfertaApi(oferta.id, { estado: 'Cerrada', motivoCierre: motivo })
      onAviso?.(`Oferta #${oferta.id} cerrada (${motivo || 'Decisión administrativa'}).`)
      cargarOfertas()
    } catch {
      alert('No fue posible cerrar la oferta.')
    }
  }

  const handleEliminar = async (oferta) => {
    if (!window.confirm(`¿Seguro que deseas eliminar la oferta "${oferta.cargo}"?`)) return
    try {
      await eliminarOfertaApi(oferta.id)
      onAviso?.(`Oferta "${oferta.cargo}" eliminada correctamente.`)
      cargarOfertas()
    } catch {
      alert('Error al eliminar la oferta laboral.')
    }
  }

  return (
    <div className="ofertas-admin-panel">
      <div className="d-flex flex-column flex-sm-row justify-content-between align-items-start align-items-sm-center gap-3 mb-4">
        <div>
          <h2 className="h5 fw-bold mb-1 text-dark d-flex align-items-center gap-2">
            <i className="bi bi-briefcase-fill text-primary"></i>
            <span>Administración de Ofertas Laborales</span>
            <span className="badge bg-secondary rounded-pill">{ofertas.length}</span>
          </h2>
          <p className="text-muted small mb-0">
            Gestiona la publicación de cargos y vacantes visibles en el Portal de Empleos.
          </p>
        </div>

        {puedeGestionar && (
          <button
            type="button"
            className="btn btn-primary btn-sm d-flex align-items-center gap-1.5 shadow-sm fw-semibold"
            onClick={abrirCrearOferta}
          >
            <i className="bi bi-plus-circle"></i>
            <span>Nueva Oferta</span>
          </button>
        )}
      </div>

      <div className="card border-0 shadow-sm mb-4 mobile-filter-sticky">
        <div className="card-body p-3">
          <div className="row g-2 align-items-center">
            <div className="col-12 col-md-5">
              <div className="input-group input-group-sm">
                <span className="input-group-text bg-light text-muted">
                  <i className="bi bi-search"></i>
                </span>
                <input
                  type="text"
                  className="form-control"
                  placeholder="Buscar cargo, ubicación o requisito..."
                  value={busqueda}
                  onChange={(e) => setBusqueda(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && cargarOfertas()}
                />
              </div>
            </div>

            <div className="col-6 col-md-4">
              <select
                className="form-select form-select-sm"
                value={filtroCategoria}
                onChange={(e) => setFiltroCategoria(e.target.value)}
              >
                <option value="Todas">Todas las Familias</option>
                {CATEGORIAS_OFERTA.map((c) => (
                  <option key={c} value={c}>{c}</option>
                ))}
              </select>
            </div>

            <div className="col-6 col-md-3">
              <select
                className="form-select form-select-sm"
                value={filtroEstado}
                onChange={(e) => setFiltroEstado(e.target.value)}
              >
                <option value="Todos">Todos los Estados</option>
                <option value="Publicada">Publicadas</option>
                <option value="Borrador">Borradores</option>
                <option value="Despublicada">Despublicadas</option>
                <option value="Cerrada">Cerradas</option>
              </select>
            </div>
          </div>
        </div>
      </div>

      {cargando ? (
        <div className="text-center py-5">
          <div className="spinner-border text-primary" role="status"></div>
          <p className="text-muted small mt-2">Cargando catálogo de ofertas...</p>
        </div>
      ) : error ? (
        <div className="alert alert-warning small">{error}</div>
      ) : ofertas.length === 0 ? (
        <div className="card text-center p-5 border-0 shadow-sm">
          <i className="bi bi-folder2-open fs-1 text-muted mb-2"></i>
          <h3 className="h6 text-muted">No hay ofertas registradas con los filtros seleccionados</h3>
        </div>
      ) : (
        <div className="card border-0 shadow-sm overflow-hidden">
          <div className="table-responsive">
            <table className="table table-hover align-middle mb-0 small table-mobile-cards table-ofertas-mobile">
              <thead className="table-light">
                <tr>
                  <th style={{ width: '5%' }}>#</th>
                  <th style={{ width: '35%' }}>Cargo y Ubicación</th>
                  <th style={{ width: '25%' }}>Familia / Modalidad</th>
                  <th style={{ width: '15%' }}>Cupos / Postulaciones</th>
                  <th style={{ width: '10%' }} className="text-center">Estado</th>
                  <th style={{ width: '10%' }} className="text-center">Acciones</th>
                </tr>
              </thead>
              <tbody>
                {ofertas.map((o) => (
                  <tr key={o.id}>
                    <td className="fw-semibold text-muted td-of-id">#{o.id}</td>
                    <td className="td-of-cargo">
                      <div className="fw-bold text-dark">{o.cargo}</div>
                      <div className="text-muted d-flex align-items-center gap-1">
                        <i className="bi bi-geo-alt text-danger"></i>
                        <span>{o.ubicacion}</span>
                      </div>
                    </td>
                    <td className="td-of-familia">
                      <div>{o.categoriaFamilia}</div>
                      <span className="badge bg-light text-secondary border">
                        {o.modalidad}
                      </span>
                    </td>
                    <td className="td-of-cupos">
                      <div><strong>{o.cupos}</strong> cupo{o.cupos > 1 ? 's' : ''}</div>
                      <span className="badge bg-info-subtle text-primary border border-info-subtle">
                        {o.totalPostulaciones || 0} postulante{(o.totalPostulaciones || 0) !== 1 ? 's' : ''}
                      </span>
                    </td>
                    <td className="td-of-estado text-center">
                      <span
                        className={`badge ${
                          o.estado === 'Publicada'
                            ? 'bg-success'
                            : o.estado === 'Borrador'
                            ? 'bg-warning text-dark'
                            : o.estado === 'Cerrada'
                            ? 'bg-danger'
                            : 'bg-secondary'
                        }`}
                        style={{ minWidth: '82px', display: 'inline-block' }}
                        title={o.motivoCierre || o.estado}
                      >
                        {o.estado}
                      </span>
                      {o.estado === 'Cerrada' && o.motivoCierre && (
                        <div className="text-muted mt-1" style={{ fontSize: '0.7rem' }}>
                          {o.motivoCierre}
                        </div>
                      )}
                    </td>
                    <td className="text-center td-of-acciones">
                      <div className="d-inline-flex gap-1 justify-content-center">
                        {puedeGestionar && (
                          <>
                            <button
                              type="button"
                              className="btn btn-sm btn-outline-primary"
                              title="Editar oferta"
                              onClick={() => abrirEditarOferta(o)}
                            >
                              <i className="bi bi-pencil-square"></i>
                            </button>
                            <button
                              type="button"
                              className={`btn btn-sm ${
                                o.estado === 'Publicada' ? 'btn-outline-warning' : 'btn-outline-success'
                              }`}
                              title={o.estado === 'Publicada' ? 'Despublicar' : 'Publicar'}
                              onClick={() => handleToggleEstado(o)}
                            >
                              <i className={`bi ${o.estado === 'Publicada' ? 'bi-eye-slash' : 'bi-check2'}`}></i>
                            </button>
                            {o.estado !== 'Cerrada' && (
                              <button
                                type="button"
                                className="btn btn-sm btn-outline-dark"
                                title="Cerrar oferta por cupos o decisión administrativa"
                                onClick={() => handleCerrarOferta(o)}
                              >
                                <i className="bi bi-lock"></i>
                              </button>
                            )}
                            {rolActual === 'Administrador Académico' && (
                              <button
                                type="button"
                                className="btn btn-sm btn-outline-danger"
                                title="Eliminar oferta"
                                onClick={() => handleEliminar(o)}
                              >
                                <i className="bi bi-trash"></i>
                              </button>
                            )}
                          </>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {mostrarModal && (
        <div className="modal show d-block" tabIndex="-1" style={{ backgroundColor: 'rgba(0,0,0,0.5)' }}>
          <div className="modal-dialog modal-dialog-centered modal-lg modal-dialog-scrollable">
            <div className="modal-content border-0 shadow d-flex flex-column" style={{ maxHeight: '90vh' }}>
              <div className="modal-header bg-dark text-white flex-shrink-0">
                <h5 className="modal-title fw-bold text-white">
                  {ofertaEditando ? `Editar Oferta #${ofertaEditando.id}` : 'Crear Nueva Oferta Laboral'}
                </h5>
                <button
                  type="button"
                  className="btn-close btn-close-white"
                  aria-label="Cerrar"
                  onClick={() => setMostrarModal(false)}
                ></button>
              </div>

              <form onSubmit={handleGuardarOferta} className="d-flex flex-column flex-grow-1 overflow-hidden">
                <div className="modal-body p-4 overflow-y-auto" style={{ maxHeight: 'calc(90vh - 130px)' }}>
                  {errorForm && (
                    <div className="alert alert-danger small mb-3">{errorForm}</div>
                  )}

                  <div className="row g-3">
                    <div className="col-12 col-md-8">
                      <label htmlFor="ofertaCargo" className="form-label small fw-semibold">
                        Cargo Laboral *
                      </label>
                      <input
                        id="ofertaCargo"
                        type="text"
                        className={`form-control ${erroresCampo.cargo ? 'is-invalid' : ''}`}
                        placeholder="Ej: Médico Veterinario de Salud de Peces"
                        value={formOferta.cargo}
                        onChange={(e) => {
                          setFormOferta({ ...formOferta, cargo: e.target.value })
                          if (erroresCampo.cargo) setErroresCampo((p) => ({ ...p, cargo: '' }))
                        }}
                        required
                      />
                      {erroresCampo.cargo && <div className="invalid-feedback d-block">{erroresCampo.cargo}</div>}
                    </div>

                    <div className="col-12 col-md-4">
                      <label htmlFor="ofertaCupos" className="form-label small fw-semibold">
                        Cupos / Vacantes *
                      </label>
                      <input
                        id="ofertaCupos"
                        type="number"
                        min="1"
                        className="form-control"
                        value={formOferta.cupos}
                        onChange={(e) => setFormOferta({ ...formOferta, cupos: e.target.value })}
                        required
                      />
                    </div>

                    <div className="col-12 col-md-6">
                      <label htmlFor="ofertaCategoria" className="form-label small fw-semibold">
                        Categoría / Familia *
                      </label>
                      <select
                        id="ofertaCategoria"
                        className="form-select"
                        value={formOferta.categoriaFamilia}
                        onChange={(e) => setFormOferta({ ...formOferta, categoriaFamilia: e.target.value })}
                      >
                        {CATEGORIAS_OFERTA.map((c) => (
                          <option key={c} value={c}>{c}</option>
                        ))}
                      </select>
                    </div>

                    <div className="col-12 col-md-6">
                      <label htmlFor="ofertaModalidad" className="form-label small fw-semibold">
                        Modalidad *
                      </label>
                      <select
                        id="ofertaModalidad"
                        className="form-select"
                        value={formOferta.modalidad}
                        onChange={(e) => setFormOferta({ ...formOferta, modalidad: e.target.value })}
                      >
                        {MODALIDADES.map((m) => (
                          <option key={m} value={m}>{m}</option>
                        ))}
                      </select>
                    </div>

                    <div className="col-12 col-md-6">
                      <label htmlFor="ofertaUbicacion" className="form-label small fw-semibold">
                        Ubicación *
                      </label>
                      <input
                        id="ofertaUbicacion"
                        type="text"
                        className={`form-control ${erroresCampo.ubicacion ? 'is-invalid' : ''}`}
                        placeholder="Ej: Piscicultura Río Pescado, Puerto Varas"
                        value={formOferta.ubicacion}
                        onChange={(e) => {
                          setFormOferta({ ...formOferta, ubicacion: e.target.value })
                          if (erroresCampo.ubicacion) setErroresCampo((p) => ({ ...p, ubicacion: '' }))
                        }}
                        required
                      />
                      {erroresCampo.ubicacion && <div className="invalid-feedback d-block">{erroresCampo.ubicacion}</div>}
                    </div>

                    <div className="col-12 col-md-6">
                      <label htmlFor="ofertaSueldo" className="form-label small fw-semibold">
                        Rango Salarial *
                      </label>
                      <input
                        id="ofertaSueldo"
                        type="text"
                        className="form-control"
                        placeholder="Ej: $1.200.000 - $1.500.000 líquidos"
                        value={formOferta.rangoSalarial}
                        onChange={(e) => setFormOferta({ ...formOferta, rangoSalarial: e.target.value })}
                      />
                    </div>

                    <div className="col-12">
                      <label htmlFor="ofertaDesc" className="form-label small fw-semibold">
                        Descripción General *
                      </label>
                      <textarea
                        id="ofertaDesc"
                        rows="3"
                        className={`form-control ${erroresCampo.descripcion ? 'is-invalid' : ''}`}
                        placeholder="Resumen del objetivo del cargo..."
                        value={formOferta.descripcion}
                        onChange={(e) => {
                          setFormOferta({ ...formOferta, descripcion: e.target.value })
                          if (erroresCampo.descripcion) setErroresCampo((p) => ({ ...p, descripcion: '' }))
                        }}
                        required
                      ></textarea>
                      {erroresCampo.descripcion && <div className="invalid-feedback d-block">{erroresCampo.descripcion}</div>}
                    </div>

                    <div className="col-12">
                      <label htmlFor="ofertaFunc" className="form-label small fw-semibold">
                        Funciones Principales
                      </label>
                      <textarea
                        id="ofertaFunc"
                        rows="3"
                        className="form-control"
                        placeholder="Detalle de tareas operativas..."
                        value={formOferta.funcionesPrincipales}
                        onChange={(e) => setFormOferta({ ...formOferta, funcionesPrincipales: e.target.value })}
                      ></textarea>
                    </div>

                    <div className="col-12">
                      <label htmlFor="ofertaReq" className="form-label small fw-semibold">
                        Requisitos del Perfil
                      </label>
                      <textarea
                        id="ofertaReq"
                        rows="3"
                        className="form-control"
                        placeholder="Formación académica, experiencia previa, certificaciones..."
                        value={formOferta.requisitos}
                        onChange={(e) => setFormOferta({ ...formOferta, requisitos: e.target.value })}
                      ></textarea>
                    </div>

                    <div className="col-12 col-md-8">
                      <label htmlFor="ofertaBen" className="form-label small fw-semibold">
                        Beneficios
                      </label>
                      <input
                        id="ofertaBen"
                        type="text"
                        className="form-control"
                        placeholder="Seguros, alimentación, transporte..."
                        value={formOferta.beneficios}
                        onChange={(e) => setFormOferta({ ...formOferta, beneficios: e.target.value })}
                      />
                    </div>

                    <div className="col-12 col-md-4">
                      <label htmlFor="ofertaEstadoSel" className="form-label small fw-semibold">
                        Estado Inicial *
                      </label>
                      <select
                        id="ofertaEstadoSel"
                        className="form-select"
                        value={formOferta.estado}
                        onChange={(e) => setFormOferta({ ...formOferta, estado: e.target.value })}
                      >
                        <option value="Publicada">Publicada</option>
                        <option value="Borrador">Borrador</option>
                        <option value="Despublicada">Despublicada</option>
                        <option value="Cerrada">Cerrada</option>
                      </select>
                    </div>
                  </div>
                </div>

                <div className="modal-footer bg-light flex-shrink-0">
                  <button
                    type="button"
                    className="btn btn-secondary btn-sm"
                    onClick={() => setMostrarModal(false)}
                    disabled={guardando}
                  >
                    Cancelar
                  </button>
                  <button
                    type="submit"
                    className="btn btn-primary btn-sm fw-semibold"
                    disabled={guardando}
                  >
                    {guardando ? 'Guardando...' : ofertaEditando ? 'Guardar Cambios' : 'Publicar Oferta'}
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
