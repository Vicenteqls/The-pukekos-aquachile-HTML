import React, { useEffect, useState } from 'react'
import IndicadorCard from '../components/IndicadorCard'
import CandidatoCard from '../components/CandidatoCard'
import SolicitudesPanel from '../components/SolicitudesPanel'

const FAMILIAS_CARGO = [
  'Operaciones Centros de Cultivo',
  'Planta de Procesos',
  'Mantenimiento y Salud de Peces',
  'Administración y Logística'
]

const RESPONSABLES_EVALUADORES = [
  'Ps. Camila Vargas (Evaluadora Senior)',
  'Ps. Rodrigo Muñoz (Evaluador Externo)',
  'Ps. Valentina Soto (Selección Sur)'
]

const CANDIDATOS_INICIALES = [
  {
    id: 1,
    nombre: 'Matías Alejandro Oyarzún Soto',
    correo: 'm.oyarzun.ficticio@correo-demo.cl',
    telefono: '+56 9 8412 3301',
    cargoPostula: 'Jefe de Centro de Cultivo Agua Mar',
    familiaCargo: 'Operaciones Centros de Cultivo'
  },
  {
    id: 2,
    nombre: 'Javiera Pazárdenas Mansilla',
    correo: 'j.cardenas.ficticio@correo-demo.cl',
    telefono: '+56 9 7654 1190',
    cargoPostula: 'Supervisor(a) de Aseguramiento de Calidad',
    familiaCargo: 'Planta de Procesos'
  },
  {
    id: 3,
    nombre: 'Sebastián Ignacio Almonacid Vera',
    correo: 's.almonacid.ficticio@correo-demo.cl',
    telefono: '+56 9 6120 9984',
    cargoPostula: 'Técnico en Mantención Electromecánica',
    familiaCargo: 'Mantenimiento y Salud de Peces'
  },
  {
    id: 4,
    nombre: 'Constanza Belén Ulloa Santana',
    correo: 'c.ulloa.ficticio@correo-demo.cl',
    telefono: '+56 9 9341 5528',
    cargoPostula: 'Coordinador(a) de Despacho y Frigorífico',
    familiaCargo: 'Administración y Logística'
  }
]

const SOLICITUDES_INICIALES = [
  {
    id: 101,
    candidatoId: 1,
    cargo: 'Jefe de Centro de Cultivo Agua Mar',
    familiaCargo: 'Operaciones Centros de Cultivo',
    fechaSolicitud: '2026-10-05',
    estado: 'Finalizada',
    responsable: 'Ps. Camila Vargas (Evaluadora Senior)',
    fechaEvaluacion: '2026-10-09',
    resultadoEvaluacion: 'Recomendable',
    observaciones:
      'Alta capacidad de liderazgo en condiciones climáticas adversas y sólido manejo de protocolos de bioseguridad.'
  },
  {
    id: 102,
    candidatoId: 2,
    cargo: 'Supervisor(a) de Aseguramiento de Calidad',
    familiaCargo: 'Planta de Procesos',
    fechaSolicitud: '2026-10-12',
    estado: 'En proceso',
    responsable: 'Ps. Valentina Soto (Selección Sur)',
    fechaEvaluacion: '2026-10-15',
    resultadoEvaluacion: '',
    observaciones:
      'Entrevista por competencias realizada. Pendiente revisión de test proyectivo e informe final.'
  },
  {
    id: 103,
    candidatoId: 3,
    cargo: 'Técnico en Mantención Electromecánica',
    familiaCargo: 'Mantenimiento y Salud de Peces',
    fechaSolicitud: '2026-10-14',
    estado: 'Pendiente',
    responsable: 'Ps. Rodrigo Muñoz (Evaluador Externo)',
    fechaEvaluacion: '',
    resultadoEvaluacion: '',
    observaciones: 'Candidato citado para evaluación online el próximo lunes.'
  }
]

export default function DashboardPage({ rolActual }) {
  const [candidatos, setCandidatos] = useState(CANDIDATOS_INICIALES)
  const [solicitudes, setSolicitudes] = useState(SOLICITUDES_INICIALES)

  // Navegación por pestañas, filtros compartidos y avisos de confirmación
  const [vista, setVista] = useState('resumen')
  const [filtroEstado, setFiltroEstado] = useState('Todos')
  const [busquedaCand, setBusquedaCand] = useState('')
  const [abrirSolicitudId, setAbrirSolicitudId] = useState(null)
  const [aviso, setAviso] = useState('')

  const mostrarAviso = (msg) => {
    setAviso(msg)
    setTimeout(() => setAviso(''), 3000)
  }

  const irASolicitudes = (estado = 'Todos', idAbrir = null) => {
    setFiltroEstado(estado)
    setAbrirSolicitudId(idAbrir)
    setVista('solicitudes')
  }

  // Control de modales/formularios
  const [mostrarFormCandidato, setMostrarFormCandidato] = useState(false)
  const [candidatoEditando, setCandidatoEditando] = useState(null)
  const [formCandidato, setFormCandidato] = useState({
    nombre: '',
    correo: '',
    telefono: '',
    cargoPostula: '',
    familiaCargo: FAMILIAS_CARGO[0]
  })
  const [errorCandidato, setErrorCandidato] = useState('')

  const [mostrarFormSolicitud, setMostrarFormSolicitud] = useState(false)
  const [formSolicitud, setFormSolicitud] = useState({
    candidatoId: '',
    cargo: '',
    familiaCargo: FAMILIAS_CARGO[0],
    fechaSolicitud: new Date().toISOString().split('T')[0],
    responsable: RESPONSABLES_EVALUADORES[0],
    observaciones: ''
  })
  const [errorSolicitud, setErrorSolicitud] = useState('')

  useEffect(() => {
    const onKey = (e) => {
      if (e.key === 'Escape') {
        setMostrarFormCandidato(false)
        setMostrarFormSolicitud(false)
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [])

  // Permisos según Rol Simulado (Sección 4.3 del Caso)
  const puedeGestionarCandidatos =
    rolActual === 'Analista de Reclutamiento' ||
    rolActual === 'Administrador Académico'

  const puedeEvaluar =
    rolActual === 'Profesional Evaluador' ||
    rolActual === 'Administrador Académico'

  // Indicadores para el Dashboard (RF10)
  const totalCandidatos = candidatos.length
  const pendientes = solicitudes.filter((s) => s.estado === 'Pendiente').length
  const enProceso = solicitudes.filter((s) => s.estado === 'En proceso').length
  const finalizadas = solicitudes.filter((s) => s.estado === 'Finalizada').length

  // Abrir formulario para nuevo candidato (RF02)
  const abrirNuevoCandidato = () => {
    setCandidatoEditando(null)
    setErrorCandidato('')
    setFormCandidato({
      nombre: '',
      correo: '',
      telefono: '',
      cargoPostula: '',
      familiaCargo: FAMILIAS_CARGO[0]
    })
    setMostrarFormCandidato(true)
  }

  // Abrir formulario para editar candidato (RF03)
  const abrirEditarCandidato = (cand) => {
    setCandidatoEditando(cand)
    setErrorCandidato('')
    setFormCandidato({
      nombre: cand.nombre,
      correo: cand.correo,
      telefono: cand.telefono,
      cargoPostula: cand.cargoPostula,
      familiaCargo: cand.familiaCargo
    })
    setMostrarFormCandidato(true)
  }

  const guardarCandidato = (e) => {
    e.preventDefault()
    if (
      !formCandidato.nombre.trim() ||
      !formCandidato.correo.trim() ||
      !formCandidato.telefono.trim() ||
      !formCandidato.cargoPostula.trim()
    ) {
      setErrorCandidato('Todos los campos del candidato son obligatorios.')
      return
    }

    if (candidatoEditando) {
      setCandidatos(
        candidatos.map((c) =>
          c.id === candidatoEditando.id ? { ...c, ...formCandidato } : c
        )
      )
    } else {
      const nuevo = {
        id: Date.now(),
        ...formCandidato
      }
      setCandidatos([nuevo, ...candidatos])
    }
    setMostrarFormCandidato(false)
    mostrarAviso(candidatoEditando ? 'Candidato actualizado correctamente.' : 'Candidato registrado correctamente.')
  }

  // Abrir formulario de nueva solicitud (RF04 y RF05)
  const abrirNuevaSolicitud = (candidatoPreseleccionado = null) => {
    const cand = candidatoPreseleccionado || candidatos[0]
    setErrorSolicitud('')
    setFormSolicitud({
      candidatoId: cand ? cand.id : '',
      cargo: cand ? cand.cargoPostula : '',
      familiaCargo: cand ? cand.familiaCargo : FAMILIAS_CARGO[0],
      fechaSolicitud: new Date().toISOString().split('T')[0],
      responsable: RESPONSABLES_EVALUADORES[0],
      observaciones: ''
    })
    setMostrarFormSolicitud(true)
  }

  const handleCambioCandidatoSolicitud = (idSeleccionado) => {
    const cand = candidatos.find((c) => c.id === Number(idSeleccionado))
    setFormSolicitud({
      ...formSolicitud,
      candidatoId: idSeleccionado,
      cargo: cand ? cand.cargoPostula : formSolicitud.cargo,
      familiaCargo: cand ? cand.familiaCargo : formSolicitud.familiaCargo
    })
  }

  const guardarSolicitud = (e) => {
    e.preventDefault()
    if (
      !formSolicitud.candidatoId ||
      !formSolicitud.cargo.trim() ||
      !formSolicitud.fechaSolicitud
    ) {
      setErrorSolicitud(
        'Debe seleccionar un candidato, indicar el cargo y la fecha de solicitud.'
      )
      return
    }

    const nuevaSol = {
      id: solicitudes.length > 0 ? Math.max(...solicitudes.map((s) => s.id)) + 1 : 101,
      candidatoId: Number(formSolicitud.candidatoId),
      cargo: formSolicitud.cargo,
      familiaCargo: formSolicitud.familiaCargo,
      fechaSolicitud: formSolicitud.fechaSolicitud,
      estado: 'Pendiente',
      responsable: formSolicitud.responsable,
      fechaEvaluacion: '',
      resultadoEvaluacion: '',
      observaciones: formSolicitud.observaciones
    }

    setSolicitudes([nuevaSol, ...solicitudes])
    setMostrarFormSolicitud(false)
    mostrarAviso(`Solicitud #${nuevaSol.id} creada. Quedó en estado Pendiente.`)
    irASolicitudes('Todos')
  }

  // Actualizar estado y datos de evaluación (RF08 y RF09)
  const actualizarEvaluacion = (idSolicitud, datosActualizados) => {
    setSolicitudes(
      solicitudes.map((sol) =>
        sol.id === idSolicitud ? { ...sol, ...datosActualizados } : sol
      )
    )
    mostrarAviso(`Solicitud #${idSolicitud} actualizada.`)
  }

  const nombreCandidato = (id) => candidatos.find((c) => c.id === Number(id))?.nombre || 'Candidato'
  const requierenAtencion = solicitudes
    .filter((s) => s.estado !== 'Finalizada')
    .sort((a, b) => a.fechaSolicitud.localeCompare(b.fechaSolicitud))

  const candidatosFiltrados = candidatos.filter((c) =>
    `${c.nombre} ${c.cargoPostula} ${c.familiaCargo}`.toLowerCase().includes(busquedaCand.toLowerCase())
  )

  const badgeEstado = (estado) =>
    estado === 'Pendiente' ? 'badge-pendiente' : estado === 'En proceso' ? 'badge-proceso' : 'badge-finalizada'

  const TABS = [
    { id: 'resumen', label: 'Resumen', icono: 'bi-speedometer2' },
    { id: 'candidatos', label: 'Candidatos', icono: 'bi-people', n: candidatos.length },
    { id: 'solicitudes', label: 'Solicitudes', icono: 'bi-clipboard2-check', n: solicitudes.length },
  ]

  return (
    <div className="container">
      {/* Encabezado y Acciones Principales */}
      <div className="d-flex flex-column flex-md-row justify-content-between align-items-md-center mb-4 gap-3">
        <div>
          <h4 className="fw-bold mb-1">
            Dashboard de Evaluación Psicolaboral
          </h4>
          <p className="text-muted small mb-0">
            Flujo centralizado de Reclutamiento y Selección · Perfil activo:{' '}
            <strong className="text-primary">{rolActual}</strong>
          </p>
        </div>

        {puedeGestionarCandidatos && (
          <div className="d-flex gap-2">
            <button
              type="button"
              className="btn btn-outline-primary"
              onClick={abrirNuevoCandidato}
            >
              <i className="bi bi-person-plus me-1"></i>
              Registrar Candidato
            </button>
            <button
              type="button"
              className="btn btn-primary"
              onClick={() => abrirNuevaSolicitud(null)}
            >
              <i className="bi bi-plus-circle me-1"></i>
              Crear Solicitud
            </button>
          </div>
        )}
      </div>

      {/* Aviso de confirmación */}
      {aviso && (
        <div className="toast-aviso alert alert-success shadow d-flex align-items-center gap-2 mb-0" role="status">
          <i className="bi bi-check-circle-fill"></i>
          {aviso}
        </div>
      )}

      {/* Navegación por pestañas */}
      <ul className="nav nav-pills nav-tabs-app mb-4 gap-1" role="tablist">
        {TABS.map((t) => (
          <li className="nav-item" key={t.id}>
            <button
              type="button"
              role="tab"
              aria-selected={vista === t.id}
              className={`nav-link d-flex align-items-center gap-2 ${vista === t.id ? 'active' : 'text-secondary'}`}
              onClick={() => (t.id === 'solicitudes' ? irASolicitudes('Todos') : setVista(t.id))}
            >
              <i className={`bi ${t.icono}`}></i>
              {t.label}
              {t.n !== undefined && <span className="badge rounded-pill bg-secondary bg-opacity-25 text-body">{t.n}</span>}
            </button>
          </li>
        ))}
      </ul>

      {/* ===== RESUMEN ===== */}
      {vista === 'resumen' && (
        <>
          <div className="row g-3 mb-4">
            <div className="col-6 col-lg-3">
              <IndicadorCard titulo="Total Candidatos" valor={totalCandidatos} subtitulo="Registrados en plataforma"
                icono="bi-people-fill" variante="primary" onClick={() => setVista('candidatos')} />
            </div>
            <div className="col-6 col-lg-3">
              <IndicadorCard titulo="Solicitudes Pendientes" valor={pendientes} subtitulo="Por iniciar evaluación"
                icono="bi-hourglass-split" variante="warning" onClick={() => irASolicitudes('Pendiente')} />
            </div>
            <div className="col-6 col-lg-3">
              <IndicadorCard titulo="En Proceso" valor={enProceso} subtitulo="Entrevista / Test en curso"
                icono="bi-arrow-repeat" variante="info" onClick={() => irASolicitudes('En proceso')} />
            </div>
            <div className="col-6 col-lg-3">
              <IndicadorCard titulo="Evaluaciones Finalizadas" valor={finalizadas} subtitulo="Con informe / conclusión"
                icono="bi-check2-all" variante="success" onClick={() => irASolicitudes('Finalizada')} />
            </div>
          </div>

          <div className="card border-0 shadow-sm">
            <div className="card-header bg-white py-3 d-flex justify-content-between align-items-center">
              <h5 className="mb-0 fw-bold">
                <i className="bi bi-bell text-warning me-2"></i>Requieren atención ({requierenAtencion.length})
              </h5>
              <button type="button" className="btn btn-sm btn-link" onClick={() => irASolicitudes('Todos')}>
                Ver todas
              </button>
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
                    <div className="fw-semibold">{nombreCandidato(sol.candidatoId)}</div>
                    <div className="small text-muted">{sol.cargo} · solicitada {sol.fechaSolicitud}</div>
                  </div>
                  <span className={`badge ${badgeEstado(sol.estado)}`}>{sol.estado}</span>
                  <button type="button" className="btn btn-sm btn-primary" onClick={() => irASolicitudes('Todos', sol.id)}>
                    {puedeEvaluar ? 'Evaluar' : 'Ver detalle'}
                  </button>
                </li>
              ))}
            </ul>
          </div>
        </>
      )}

      {/* ===== CANDIDATOS (RF02 y RF03) ===== */}
      {vista === 'candidatos' && (
        <div>
          <div className="row g-2 align-items-center mb-3">
            <div className="col-12 col-md-6">
              <div className="input-group">
                <span className="input-group-text bg-white"><i className="bi bi-search"></i></span>
                <input
                  type="search"
                  className="form-control"
                  placeholder="Buscar candidato, cargo o familia..."
                  value={busquedaCand}
                  onChange={(e) => setBusquedaCand(e.target.value)}
                />
              </div>
            </div>
            <div className="col-12 col-md-6 text-md-end small text-muted">
              Mostrando {candidatosFiltrados.length} de {candidatos.length} candidatos · datos simulados
            </div>
          </div>
          <div className="row g-3">
            {candidatosFiltrados.length === 0 && (
              <div className="col-12 text-center text-muted py-5">
                <i className="bi bi-search fs-1 d-block mb-2"></i>
                No hay candidatos que coincidan con la búsqueda.
              </div>
            )}
            {candidatosFiltrados.map((cand) => {
              const count = solicitudes.filter((s) => s.candidatoId === cand.id).length
              return (
                <div key={cand.id} className="col-12 col-md-6 col-lg-4 col-xl-3">
                  <CandidatoCard
                    candidato={cand}
                    solicitudesCount={count}
                    onEditar={abrirEditarCandidato}
                    onCrearSolicitud={abrirNuevaSolicitud}
                    puedeGestionarCandidatos={puedeGestionarCandidatos}
                  />
                </div>
              )
            })}
          </div>
        </div>
      )}

      {/* ===== SOLICITUDES (RF06, RF07, RF08, RF09) ===== */}
      {vista === 'solicitudes' && (
        <SolicitudesPanel
          solicitudes={solicitudes}
          candidatos={candidatos}
          onActualizarEvaluacion={actualizarEvaluacion}
          puedeEvaluar={puedeEvaluar}
          filtroEstado={filtroEstado}
          onFiltroEstado={setFiltroEstado}
          abrirSolicitudId={abrirSolicitudId}
          onSolicitudAbierta={() => setAbrirSolicitudId(null)}
        />
      )}

      {/* Modal Crear / Editar Candidato (RF02 y RF03) */}
      {mostrarFormCandidato && (
        <div
          className="modal d-block"
          style={{ backgroundColor: 'rgba(0,0,0,0.5)' }}
          tabIndex="-1"
        >
          <div className="modal-dialog modal-dialog-centered">
            <div className="modal-content border-0 shadow">
              <div className="modal-header bg-aqua text-white">
                <h5 className="modal-title">
                  {candidatoEditando ? 'Editar Candidato' : 'Registrar Nuevo Candidato'}
                </h5>
                <button
                  type="button"
                  className="btn-close btn-close-white"
                  onClick={() => setMostrarFormCandidato(false)}
                ></button>
              </div>
              <form onSubmit={guardarCandidato}>
                <div className="modal-body">
                  {errorCandidato && (
                    <div className="alert alert-danger py-2 small">
                      {errorCandidato}
                    </div>
                  )}
                  <div className="mb-3">
                    <label className="form-label small fw-semibold">
                      Nombre Completo (Ficticio)
                    </label>
                    <input
                      type="text"
                      className="form-control"
                      placeholder="Ej: Pedro Pablo Pérez"
                      value={formCandidato.nombre}
                      onChange={(e) =>
                        setFormCandidato({ ...formCandidato, nombre: e.target.value })
                      }
                    />
                  </div>
                  <div className="row g-2 mb-3">
                    <div className="col-sm-6">
                      <label className="form-label small fw-semibold">
                        Correo Electrónico
                      </label>
                      <input
                        type="email"
                        className="form-control"
                        placeholder="ejemplo@demo.cl"
                        value={formCandidato.correo}
                        onChange={(e) =>
                          setFormCandidato({ ...formCandidato, correo: e.target.value })
                        }
                      />
                    </div>
                    <div className="col-sm-6">
                      <label className="form-label small fw-semibold">Teléfono</label>
                      <input
                        type="text"
                        className="form-control"
                        placeholder="+56 9 1234 5678"
                        value={formCandidato.telefono}
                        onChange={(e) =>
                          setFormCandidato({
                            ...formCandidato,
                            telefono: e.target.value
                          })
                        }
                      />
                    </div>
                  </div>
                  <div className="mb-3">
                    <label className="form-label small fw-semibold">
                      Cargo al que Postula
                    </label>
                    <input
                      type="text"
                      className="form-control"
                      placeholder="Ej: Operador de Alimentación Automatizada"
                      value={formCandidato.cargoPostula}
                      onChange={(e) =>
                        setFormCandidato({
                          ...formCandidato,
                          cargoPostula: e.target.value
                        })
                      }
                    />
                  </div>
                  <div className="mb-2">
                    <label className="form-label small fw-semibold">
                      Familia de Cargo
                    </label>
                    <select
                      className="form-select"
                      value={formCandidato.familiaCargo}
                      onChange={(e) =>
                        setFormCandidato({
                          ...formCandidato,
                          familiaCargo: e.target.value
                        })
                      }
                    >
                      {FAMILIAS_CARGO.map((fam) => (
                        <option key={fam} value={fam}>
                          {fam}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>
                <div className="modal-footer bg-light">
                  <button
                    type="button"
                    className="btn btn-secondary"
                    onClick={() => setMostrarFormCandidato(false)}
                  >
                    Cancelar
                  </button>
                  <button type="submit" className="btn btn-primary">
                    Guardar Candidato
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}

      {/* Modal Crear Solicitud de Evaluación (RF04 y RF05) */}
      {mostrarFormSolicitud && (
        <div
          className="modal d-block"
          style={{ backgroundColor: 'rgba(0,0,0,0.5)' }}
          tabIndex="-1"
        >
          <div className="modal-dialog modal-dialog-centered">
            <div className="modal-content border-0 shadow">
              <div className="modal-header bg-aqua text-white">
                <h5 className="modal-title">
                  Nueva Solicitud de Evaluación Psicolaboral
                </h5>
                <button
                  type="button"
                  className="btn-close btn-close-white"
                  onClick={() => setMostrarFormSolicitud(false)}
                ></button>
              </div>
              <form onSubmit={guardarSolicitud}>
                <div className="modal-body">
                  {errorSolicitud && (
                    <div className="alert alert-danger py-2 small">
                      {errorSolicitud}
                    </div>
                  )}
                  <div className="mb-3">
                    <label className="form-label small fw-semibold">
                      Candidato Asociado
                    </label>
                    <select
                      className="form-select"
                      value={formSolicitud.candidatoId}
                      onChange={(e) => handleCambioCandidatoSolicitud(e.target.value)}
                    >
                      {candidatos.map((c) => (
                        <option key={c.id} value={c.id}>
                          {c.nombre}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div className="mb-3">
                    <label className="form-label small fw-semibold">
                      Cargo a Evaluar
                    </label>
                    <input
                      type="text"
                      className="form-control"
                      value={formSolicitud.cargo}
                      onChange={(e) =>
                        setFormSolicitud({ ...formSolicitud, cargo: e.target.value })
                      }
                    />
                  </div>
                  <div className="row g-2 mb-3">
                    <div className="col-sm-6">
                      <label className="form-label small fw-semibold">
                        Familia de Cargo
                      </label>
                      <select
                        className="form-select"
                        value={formSolicitud.familiaCargo}
                        onChange={(e) =>
                          setFormSolicitud({
                            ...formSolicitud,
                            familiaCargo: e.target.value
                          })
                        }
                      >
                        {FAMILIAS_CARGO.map((fam) => (
                          <option key={fam} value={fam}>
                            {fam}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div className="col-sm-6">
                      <label className="form-label small fw-semibold">
                        Fecha de Solicitud
                      </label>
                      <input
                        type="date"
                        className="form-control"
                        value={formSolicitud.fechaSolicitud}
                        onChange={(e) =>
                          setFormSolicitud({
                            ...formSolicitud,
                            fechaSolicitud: e.target.value
                          })
                        }
                      />
                    </div>
                  </div>
                  <div className="mb-3">
                    <label className="form-label small fw-semibold">
                      Profesional Evaluador Responsable
                    </label>
                    <select
                      className="form-select"
                      value={formSolicitud.responsable}
                      onChange={(e) =>
                        setFormSolicitud({
                          ...formSolicitud,
                          responsable: e.target.value
                        })
                      }
                    >
                      {RESPONSABLES_EVALUADORES.map((resp) => (
                        <option key={resp} value={resp}>
                          {resp}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div className="mb-2">
                    <label className="form-label small fw-semibold">
                      Observaciones Iniciales de Reclutamiento
                    </label>
                    <textarea
                      rows="2"
                      className="form-control"
                      placeholder="Ej: Priorizar evaluación de tolerancia al trabajo en turnos rotativos..."
                      value={formSolicitud.observaciones}
                      onChange={(e) =>
                        setFormSolicitud({
                          ...formSolicitud,
                          observaciones: e.target.value
                        })
                      }
                    ></textarea>
                  </div>
                </div>
                <div className="modal-footer bg-light">
                  <button
                    type="button"
                    className="btn btn-secondary"
                    onClick={() => setMostrarFormSolicitud(false)}
                  >
                    Cancelar
                  </button>
                  <button type="submit" className="btn btn-primary">
                    Crear Solicitud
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