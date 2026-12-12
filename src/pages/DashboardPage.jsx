import { useEffect, useState, useMemo, useCallback, useRef } from 'react'
import IndicadorCard from '../components/IndicadorCard'
import CandidatoCard from '../components/CandidatoCard'
import SolicitudesPanel from '../components/SolicitudesPanel'
import OfertasAdminPanel from '../components/OfertasAdminPanel'
import PostulacionesPanel from '../components/PostulacionesPanel'
import AsistenteIaPanel from '../components/AsistenteIaPanel'
import AgendarEntrevistaModal from '../components/AgendarEntrevistaModal'
import EstadoBadge from '../components/EstadoBadge'
import {
  obtenerDatosIniciales,
  guardarCandidatoApi,
  crearSolicitudApi,
  actualizarEvaluacionApi
} from '../services/api'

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
    nombre: 'Javiera Paz Cárdenas Mansilla',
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

  const [vista, setVista] = useState('resumen')
  const [filtroEstado, setFiltroEstado] = useState('Todos')
  const [busquedaCand, setBusquedaCand] = useState('')
  const [abrirSolicitudId, setAbrirSolicitudId] = useState(null)
  const [aviso, setAviso] = useState('')
  const [menuMasAbierto, setMenuMasAbierto] = useState(false)
  const [accionesRapidasAbiertas, setAccionesRapidasAbiertas] = useState(false)
  const avisoTimerRef = useRef(null)

  const mostrarAviso = useCallback((msg) => {
    setAviso(msg)
    if (avisoTimerRef.current) clearTimeout(avisoTimerRef.current)
    avisoTimerRef.current = setTimeout(() => setAviso(''), 3000)
  }, [])

  const irASolicitudes = useCallback((estado = 'Todos', idAbrir = null) => {
    setFiltroEstado(estado)
    setAbrirSolicitudId(idAbrir)
    setVista('solicitudes')
  }, [])

  const [candidatoAgendar, setCandidatoAgendar] = useState(null)
  const [mostrarModalAgendar, setMostrarModalAgendar] = useState(false)

  const abrirAgendarEntrevista = useCallback((candOInfo) => {
    setCandidatoAgendar(candOInfo)
    setMostrarModalAgendar(true)
  }, [])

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
  const [selectorMobileAbierto, setSelectorMobileAbierto] = useState(false)

  useEffect(() => {
    obtenerDatosIniciales(CANDIDATOS_INICIALES, SOLICITUDES_INICIALES)
      .then((datos) => {
        if (datos && datos.candidatos && datos.candidatos.length > 0) {
          setCandidatos(datos.candidatos)
        }
        if (datos && datos.solicitudes && datos.solicitudes.length > 0) {
          setSolicitudes(datos.solicitudes)
        }
      })
      .catch(() => {})

    const onKey = (e) => {
      if (e.key === 'Escape') {
        setMostrarFormCandidato(false)
        setMostrarFormSolicitud(false)
        setSelectorMobileAbierto(false)
        setMenuMasAbierto(false)
        setAccionesRapidasAbiertas(false)
      }
    }
    const onClickDoc = (e) => {
      if (!e.target.closest('.selector-vistas-mobile-wrapper') && !e.target.closest('.btn-tab-mas')) {
        setSelectorMobileAbierto(false)
      }
      if (!e.target.closest('.mobile-bottom-nav, .mobile-nav-more-menu')) {
        setMenuMasAbierto(false)
      }
      if (!e.target.closest('.mobile-quick-actions')) {
        setAccionesRapidasAbiertas(false)
      }
    }
    window.addEventListener('keydown', onKey)
    document.addEventListener('click', onClickDoc)
    return () => {
      window.removeEventListener('keydown', onKey)
      document.removeEventListener('click', onClickDoc)
      if (avisoTimerRef.current) clearTimeout(avisoTimerRef.current)
    }
  }, [])

  const puedeGestionarCandidatos =
    rolActual === 'Analista de Reclutamiento' ||
    rolActual === 'Administrador Académico'

  const puedeEvaluar =
    rolActual === 'Profesional Evaluador' ||
    rolActual === 'Administrador Académico'

  const { pendientes, enProceso, finalizadas } = useMemo(() => {
    let p = 0, ep = 0, f = 0
    for (const s of solicitudes) {
      if (s.estado === 'Pendiente') p++
      else if (s.estado === 'En proceso') ep++
      else if (s.estado === 'Finalizada') f++
    }
    return { pendientes: p, enProceso: ep, finalizadas: f }
  }, [solicitudes])

  const totalCandidatos = candidatos.length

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

  const guardarCandidato = async (e) => {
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

    try {
      if (candidatoEditando) {
        const payload = { ...formCandidato, id: candidatoEditando.id }
        await guardarCandidatoApi(payload, true)
        setCandidatos(
          candidatos.map((c) =>
            c.id === candidatoEditando.id ? payload : c
          )
        )
      } else {
        const nuevo = await guardarCandidatoApi(formCandidato, false)
        setCandidatos([nuevo, ...candidatos])
      }
    } catch {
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
    }
    setMostrarFormCandidato(false)
    mostrarAviso(
      candidatoEditando
        ? 'Candidato actualizado correctamente.'
        : 'Candidato registrado correctamente.'
    )
  }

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

  const guardarSolicitud = async (e) => {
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
      id:
        solicitudes.length > 0
          ? Math.max(...solicitudes.map((s) => s.id)) + 1
          : 101,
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

    try {
      const guardada = await crearSolicitudApi(nuevaSol)
      setSolicitudes([guardada || nuevaSol, ...solicitudes])
    } catch {
      setSolicitudes([nuevaSol, ...solicitudes])
    }
    setMostrarFormSolicitud(false)
    mostrarAviso(`Solicitud #${nuevaSol.id} creada. Quedó en estado Pendiente.`)
    irASolicitudes('Todos')
  }

  const actualizarEvaluacion = useCallback(async (idSolicitud, datosActualizados) => {
    try {
      await actualizarEvaluacionApi(idSolicitud, datosActualizados)
    } catch { void 0 }

    setSolicitudes((prev) =>
      prev.map((sol) =>
        sol.id === idSolicitud ? { ...sol, ...datosActualizados } : sol
      )
    )
    mostrarAviso(`Solicitud #${idSolicitud} actualizada.`)
  }, [mostrarAviso])

  const candidatosMap = useMemo(
    () => new Map(candidatos.map((c) => [Number(c.id), c])),
    [candidatos]
  )

  const solicitudesCountMap = useMemo(() => {
    const mapa = new Map()
    for (const s of solicitudes) {
      const id = Number(s.candidatoId)
      mapa.set(id, (mapa.get(id) || 0) + 1)
    }
    return mapa
  }, [solicitudes])

  const nombreCandidato = useCallback(
    (id) => candidatosMap.get(Number(id))?.nombre || 'Candidato',
    [candidatosMap]
  )

  const requierenAtencion = useMemo(
    () =>
      solicitudes
        .filter((s) => s.estado !== 'Finalizada')
        .sort((a, b) => a.fechaSolicitud.localeCompare(b.fechaSolicitud)),
    [solicitudes]
  )

  const candidatosFiltrados = useMemo(() => {
    const term = busquedaCand.trim().toLowerCase()
    if (!term) return candidatos
    return candidatos.filter((c) =>
      `${c.nombre} ${c.cargoPostula} ${c.familiaCargo}`
        .toLowerCase()
        .includes(term)
    )
  }, [candidatos, busquedaCand])

  const TABS = useMemo(() => [
    { id: 'resumen', label: 'Resumen', icono: 'bi-speedometer2' },
    {
      id: 'candidatos',
      label: 'Candidatos',
      icono: 'bi-people',
      n: candidatos.length
    },
    {
      id: 'solicitudes',
      label: 'Solicitudes',
      icono: 'bi-clipboard2-check',
      n: solicitudes.length
    },
    {
      id: 'ofertas',
      label: 'Ofertas Laborales',
      icono: 'bi-briefcase'
    },
    {
      id: 'postulaciones',
      label: 'Postulaciones & IA',
      icono: 'bi-file-earmark-person'
    },
    {
      id: 'asistente-ia',
      label: 'Asistente IA',
      icono: 'bi-stars'
    },
    {
      id: 'calendario',
      label: 'Entrevistas & Meet',
      icono: 'bi-calendar-event'
    }
  ], [candidatos.length, solicitudes.length])

  const cambiarVistaMovil = (id) => {
    if (id === 'solicitudes') {
      irASolicitudes('Todos')
    } else {
      setVista(id)
    }
    setMenuMasAbierto(false)
  }

  return (
    <div className="container py-2">
      <div className="d-flex flex-column flex-md-row justify-content-between align-items-md-center mb-4 gap-3 dashboard-header">
        <div>
          <h4 className="fw-bold mb-1 text-dark fs-5 fs-md-4">
            Dashboard de Evaluación Psicolaboral
          </h4>
          <p className="text-muted small mb-0">
            Flujo centralizado de Reclutamiento y Selección · Perfil activo:{' '}
            <strong className="text-primary">{rolActual}</strong>
          </p>
        </div>

        {puedeGestionarCandidatos && (
          <div className="d-flex flex-wrap gap-2 header-actions">
            <button
              type="button"
              className="btn btn-outline-primary btn-nowrap"
              onClick={abrirNuevoCandidato}
            >
              <i className="bi bi-person-plus"></i>
              <span>Registrar Candidato</span>
            </button>
            <button
              type="button"
              className="btn btn-primary btn-nowrap"
              onClick={() => abrirNuevaSolicitud(null)}
            >
              <i className="bi bi-plus-circle"></i>
              <span>Crear Solicitud</span>
            </button>
          </div>
        )}
      </div>

      {aviso && (
        <div
          className="toast-aviso alert alert-success shadow d-flex align-items-center gap-2 mb-0"
          role="status"
        >
          <i className="bi bi-check-circle-fill fs-5 text-success"></i>
          <span className="fw-medium">{aviso}</span>
        </div>
      )}

      <div className="d-md-none mb-2.5 selector-vistas-mobile-wrapper position-relative">
        <button
          type="button"
          className="btn btn-white bg-white border border-primary border-opacity-25 shadow-sm w-100 d-flex justify-content-between align-items-center py-2 px-3 rounded-3"
          onClick={() => setSelectorMobileAbierto((prev) => !prev)}
          aria-expanded={selectorMobileAbierto}
          aria-label="Seleccionar sección a mostrar"
        >
          <div className="d-flex align-items-center gap-2 text-start min-w-0">
            <div
              className="rounded-circle bg-primary bg-opacity-10 text-primary d-flex align-items-center justify-content-center flex-shrink-0"
              style={{ width: 34, height: 34 }}
            >
              <i className={`bi ${TABS.find((t) => t.id === vista)?.icono || 'bi-speedometer2'} fs-5`}></i>
            </div>
            <div className="lh-sm min-w-0">
              <span
                className="text-muted d-block fw-semibold"
                style={{ fontSize: '0.68rem', textTransform: 'uppercase', letterSpacing: '0.04em' }}
              >
                Sección activa
              </span>
              <strong className="text-dark d-block text-truncate" style={{ fontSize: '0.925rem' }}>
                {TABS.find((t) => t.id === vista)?.label}
              </strong>
            </div>
          </div>
          <div className="d-flex align-items-center gap-1.5 flex-shrink-0">
            <span
              className="badge bg-primary text-white rounded-pill px-2.5 py-1.5 d-inline-flex align-items-center gap-1 shadow-sm"
              style={{ fontSize: '0.78rem' }}
            >
              <i className="bi bi-grid-fill"></i>
              <span>Seleccionar</span>
              <i className={`bi bi-chevron-${selectorMobileAbierto ? 'up' : 'down'} ms-0.5`}></i>
            </span>
          </div>
        </button>

        {selectorMobileAbierto && (
          <div
            className="dropdown-menu show w-100 shadow-lg border border-primary border-opacity-10 mt-1 py-1 rounded-3 position-absolute"
            style={{ zIndex: 1050 }}
          >
            <div className="dropdown-header text-uppercase small fw-bold text-muted px-3 py-1.5 border-bottom d-flex justify-content-between align-items-center">
              <span>Seleccionar lo que se muestra</span>
              <span className="badge bg-light text-secondary border">{TABS.length} secciones</span>
            </div>
            {TABS.map((t) => {
              const activa = vista === t.id
              return (
                <button
                  key={t.id}
                  type="button"
                  className={`dropdown-item d-flex align-items-center justify-content-between py-2.5 px-3 ${
                    activa ? 'active fw-bold' : ''
                  }`}
                  onClick={() => {
                    if (t.id === 'solicitudes') {
                      irASolicitudes('Todos')
                    } else {
                      setVista(t.id)
                    }
                    setSelectorMobileAbierto(false)
                  }}
                >
                  <div className="d-flex align-items-center gap-2">
                    <i className={`bi ${t.icono} ${activa ? 'text-white' : 'text-primary fs-5'}`}></i>
                    <span>{t.label}</span>
                  </div>
                  <div className="d-flex align-items-center gap-2">
                    {t.n !== undefined && (
                      <span className={`badge rounded-pill ${activa ? 'bg-white text-primary' : 'bg-secondary'}`}>
                        {t.n}
                      </span>
                    )}
                    {activa && <i className="bi bi-check2 text-white fw-bold fs-6"></i>}
                  </div>
                </button>
              )
            })}
          </div>
        )}
      </div>

      <div className="app-tabs-container d-none d-md-flex" role="tablist" aria-label="Navegación principal">
        {TABS.map((t) => (
          <button
            key={t.id}
            type="button"
            role="tab"
            aria-selected={vista === t.id}
            className={`app-tab-btn ${vista === t.id ? 'active' : ''}`}
            onClick={() =>
              t.id === 'solicitudes' ? irASolicitudes('Todos') : setVista(t.id)
            }
          >
            <i className={`bi ${t.icono}`}></i>
            <span>{t.label}</span>
            {t.n !== undefined && (
              <span className="tab-counter">{t.n}</span>
            )}
          </button>
        ))}
      </div>

      <nav className="mobile-bottom-nav d-md-none" aria-label="Navegación principal móvil">
        <button
          type="button"
          className={vista === 'resumen' ? 'active' : ''}
          aria-current={vista === 'resumen' ? 'page' : undefined}
          onClick={() => cambiarVistaMovil('resumen')}
        >
          <i className="bi bi-speedometer2" aria-hidden="true"></i>
          <span>Inicio</span>
        </button>
        <button
          type="button"
          className={vista === 'solicitudes' ? 'active' : ''}
          aria-current={vista === 'solicitudes' ? 'page' : undefined}
          onClick={() => cambiarVistaMovil('solicitudes')}
        >
          <i className="bi bi-clipboard2-check" aria-hidden="true"></i>
          <span>Solicitudes</span>
          <span className="mobile-nav-counter">{solicitudes.length}</span>
        </button>
        <button
          type="button"
          className={vista === 'candidatos' ? 'active' : ''}
          aria-current={vista === 'candidatos' ? 'page' : undefined}
          onClick={() => cambiarVistaMovil('candidatos')}
        >
          <i className="bi bi-people" aria-hidden="true"></i>
          <span>Candidatos</span>
          <span className="mobile-nav-counter">{candidatos.length}</span>
        </button>
        <button
          type="button"
          className={TABS.some((tab) => !['resumen', 'solicitudes', 'candidatos'].includes(tab.id) && tab.id === vista) ? 'active' : ''}
          aria-expanded={menuMasAbierto}
          aria-label="Más secciones"
          onClick={() => setMenuMasAbierto((abierto) => !abierto)}
        >
          <i className="bi bi-grid" aria-hidden="true"></i>
          <span>Más</span>
        </button>
      </nav>

      {menuMasAbierto && (
        <div className="mobile-nav-more-menu d-md-none" role="menu" aria-label="Más secciones">
          {TABS.filter((tab) => !['resumen', 'solicitudes', 'candidatos'].includes(tab.id)).map((tab) => (
            <button
              key={tab.id}
              type="button"
              role="menuitem"
              className={vista === tab.id ? 'active' : ''}
              onClick={() => cambiarVistaMovil(tab.id)}
            >
              <i className={`bi ${tab.icono}`} aria-hidden="true"></i>
              <span>{tab.label}</span>
              {tab.n !== undefined && <span className="badge rounded-pill bg-light text-secondary">{tab.n}</span>}
            </button>
          ))}
        </div>
      )}

      {puedeGestionarCandidatos && (
        <div className="mobile-quick-actions d-md-none">
          {accionesRapidasAbiertas && (
            <div className="mobile-quick-action-menu" role="group" aria-label="Acciones rápidas">
              <button
                type="button"
                onClick={() => {
                  setAccionesRapidasAbiertas(false)
                  abrirNuevoCandidato()
                }}
              >
                <i className="bi bi-person-plus" aria-hidden="true"></i>
                <span>Registrar candidato</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  setAccionesRapidasAbiertas(false)
                  abrirNuevaSolicitud(null)
                }}
              >
                <i className="bi bi-file-earmark-plus" aria-hidden="true"></i>
                <span>Crear solicitud</span>
              </button>
            </div>
          )}
          <button
            type="button"
            className="mobile-quick-action-trigger"
            aria-label={accionesRapidasAbiertas ? 'Cerrar acciones rápidas' : 'Abrir acciones rápidas'}
            aria-expanded={accionesRapidasAbiertas}
            onClick={() => setAccionesRapidasAbiertas((abiertas) => !abiertas)}
          >
            <i className={`bi ${accionesRapidasAbiertas ? 'bi-x-lg' : 'bi-plus-lg'}`} aria-hidden="true"></i>
          </button>
        </div>
      )}

      {vista === 'resumen' && (
        <>
          <div className="row g-3 mb-4 dashboard-summary-metrics">
            <div className="col-6 col-md-3">
              <IndicadorCard
                titulo="Total Candidatos"
                valor={totalCandidatos}
                subtitulo="Registrados en plataforma"
                icono="bi-people-fill"
                variante="primary"
                onClick={() => setVista('candidatos')}
              />
            </div>
            <div className="col-6 col-md-3">
              <IndicadorCard
                titulo="Solicitudes Pendientes"
                valor={pendientes}
                subtitulo="Por iniciar evaluación"
                icono="bi-hourglass-split"
                variante="warning"
                onClick={() => irASolicitudes('Pendiente')}
              />
            </div>
            <div className="col-6 col-md-3">
              <IndicadorCard
                titulo="En Proceso"
                valor={enProceso}
                subtitulo="Entrevista / Test en curso"
                icono="bi-arrow-repeat"
                variante="info"
                onClick={() => irASolicitudes('En proceso')}
              />
            </div>
            <div className="col-6 col-md-3">
              <IndicadorCard
                titulo="Evaluaciones Finalizadas"
                valor={finalizadas}
                subtitulo="Con informe / conclusión"
                icono="bi-check2-all"
                variante="success"
                onClick={() => irASolicitudes('Finalizada')}
              />
            </div>
          </div>

          <div className="card border-0 shadow-sm attention-card">
            <div className="card-header bg-white py-3 d-flex flex-wrap justify-content-between align-items-center gap-2">
              <h5 className="mb-0 fw-bold d-flex align-items-center fs-6 fs-sm-5">
                <i className="bi bi-bell text-warning me-2"></i>
                <span>Requieren atención</span>
                <span className="badge bg-warning bg-opacity-10 text-warning-emphasis ms-2 rounded-pill px-2">
                  {requierenAtencion.length}
                </span>
              </h5>
              <button
                type="button"
                className="btn btn-sm btn-link text-decoration-none btn-nowrap p-0"
                onClick={() => irASolicitudes('Todos')}
              >
                <span className="d-none d-sm-inline">Ver todas las solicitudes →</span>
                <span className="d-sm-none">Ver todas →</span>
              </button>
            </div>
            <ul className="list-group list-group-flush">
              {requierenAtencion.length === 0 && (
                <li className="list-group-item text-center text-muted py-4">
                  <i className="bi bi-emoji-smile me-2 fs-5"></i>
                  Todo al día, no hay solicitudes pendientes de evaluación.
                </li>
              )}
              {requierenAtencion.map((sol) => (
                <li
                  key={sol.id}
                  className="list-group-item d-flex flex-wrap align-items-center justify-content-between gap-3 py-3 atencion-list-item"
                >
                  <div className="min-w-0 flex-grow-1">
                    <div className="fw-semibold text-dark text-truncate">
                      {nombreCandidato(sol.candidatoId)}
                    </div>
                    <div className="small text-muted text-truncate">
                      {sol.cargo} · Solicitada el {sol.fechaSolicitud}
                    </div>
                  </div>
                  <div className="d-flex align-items-center gap-2 flex-shrink-0 atencion-item-actions">
                    <EstadoBadge estado={sol.estado} />
                    <button
                      type="button"
                      className="btn btn-sm btn-primary btn-nowrap"
                      onClick={() => irASolicitudes('Todos', sol.id)}
                    >
                      <i className="bi bi-eye"></i>
                      <span>{puedeEvaluar ? 'Evaluar' : 'Ver detalle'}</span>
                    </button>
                  </div>
                </li>
              ))}
            </ul>
          </div>
        </>
      )}

      {vista === 'candidatos' && (
        <div>
          <div className="row g-2 align-items-center mb-3 mobile-filter-sticky candidate-search-row">
            <div className="col-12 col-md-6">
              <div className="input-group">
                <span className="input-group-text bg-white border-end-0">
                  <i className="bi bi-search text-muted"></i>
                </span>
                <input
                  type="search"
                  className="form-control border-start-0"
                  placeholder="Buscar por nombre, cargo o familia..."
                  value={busquedaCand}
                  onChange={(e) => setBusquedaCand(e.target.value)}
                />
              </div>
            </div>
            <div className="col-12 col-md-6 text-md-end small text-muted">
              Mostrando {candidatosFiltrados.length} de {candidatos.length} candidatos
            </div>
          </div>

          <div className="row g-3">
            {candidatosFiltrados.length === 0 && (
              <div className="col-12 text-center text-muted py-5">
                <i className="bi bi-search fs-1 d-block mb-2"></i>
                No se encontraron candidatos que coincidan con la búsqueda.
              </div>
            )}
            {candidatosFiltrados.map((cand) => {
              const count = solicitudesCountMap.get(Number(cand.id)) || 0
              return (
                <div key={cand.id} className="col-12 col-md-6 col-lg-4">
                  <CandidatoCard
                    candidato={cand}
                    solicitudesCount={count}
                    onEditar={abrirEditarCandidato}
                    onCrearSolicitud={abrirNuevaSolicitud}
                    puedeGestionarCandidatos={puedeGestionarCandidatos}
                    onAgendarEntrevista={abrirAgendarEntrevista}
                  />
                </div>
              )
            })}
          </div>
        </div>
      )}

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
          onAgendarEntrevista={abrirAgendarEntrevista}
        />
      )}

      {vista === 'ofertas' && (
        <OfertasAdminPanel rolActual={rolActual} onAviso={mostrarAviso} />
      )}

      {vista === 'postulaciones' && (
        <PostulacionesPanel
          rolActual={rolActual}
          onAviso={mostrarAviso}
          onAgendarEntrevista={abrirAgendarEntrevista}
        />
      )}

      {vista === 'asistente-ia' && <AsistenteIaPanel onAviso={mostrarAviso} />}

      {vista === 'calendario' && (
        <div className="py-2">
          <AgendarEntrevistaModal
            esModal={false}
            candidatos={candidatos}
            onAgendadoExito={(res) =>
              mostrarAviso(`Entrevista agendada con éxito para ${res.nombre} (${res.fecha})`)
            }
          />
        </div>
      )}

      {mostrarFormCandidato && (
        <div
          className="modal d-block"
          style={{ backgroundColor: 'rgba(0,0,0,0.5)' }}
          tabIndex="-1"
          role="dialog"
          aria-modal="true"
        >
          <div className="modal-dialog modal-dialog-centered modal-dialog-scrollable">
            <div className="modal-content border-0 shadow">
              <div className="modal-header bg-aqua text-white">
                <h5 className="modal-title fw-bold">
                  {candidatoEditando ? 'Editar Candidato' : 'Registrar Nuevo Candidato'}
                </h5>
                <button
                  type="button"
                  className="btn-close btn-close-white"
                  aria-label="Cerrar"
                  onClick={() => setMostrarFormCandidato(false)}
                ></button>
              </div>
              <form onSubmit={guardarCandidato}>
                <div className="modal-body p-3 p-md-4">
                  {errorCandidato && (
                    <div className="alert alert-danger py-2 small mb-3">
                      <i className="bi bi-exclamation-triangle me-1"></i>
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
                <div className="modal-footer bg-light d-flex justify-content-end gap-2">
                  <button
                    type="button"
                    className="btn btn-secondary btn-nowrap"
                    onClick={() => setMostrarFormCandidato(false)}
                  >
                    Cancelar
                  </button>
                  <button type="submit" className="btn btn-primary btn-nowrap">
                    Guardar Candidato
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}

      {mostrarFormSolicitud && (
        <div
          className="modal d-block"
          style={{ backgroundColor: 'rgba(0,0,0,0.5)' }}
          tabIndex="-1"
          role="dialog"
          aria-modal="true"
        >
          <div className="modal-dialog modal-dialog-centered modal-dialog-scrollable">
            <div className="modal-content border-0 shadow">
              <div className="modal-header bg-aqua text-white">
                <h5 className="modal-title fw-bold">
                  Nueva Solicitud de Evaluación Psicolaboral
                </h5>
                <button
                  type="button"
                  className="btn-close btn-close-white"
                  aria-label="Cerrar"
                  onClick={() => setMostrarFormSolicitud(false)}
                ></button>
              </div>
              <form onSubmit={guardarSolicitud}>
                <div className="modal-body p-3 p-md-4">
                  {errorSolicitud && (
                    <div className="alert alert-danger py-2 small mb-3">
                      <i className="bi bi-exclamation-triangle me-1"></i>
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
                <div className="modal-footer bg-light d-flex justify-content-end gap-2">
                  <button
                    type="button"
                    className="btn btn-secondary btn-nowrap"
                    onClick={() => setMostrarFormSolicitud(false)}
                  >
                    Cancelar
                  </button>
                  <button type="submit" className="btn btn-primary btn-nowrap">
                    Crear Solicitud
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}
      <AgendarEntrevistaModal
        esModal={true}
        mostrar={mostrarModalAgendar}
        onCerrar={() => setMostrarModalAgendar(false)}
        candidatoInicial={candidatoAgendar}
        candidatos={candidatos}
        onAgendadoExito={(res) => {
          mostrarAviso(`Entrevista agendada con éxito para ${res.nombre} (${res.fecha})`)
          setMostrarModalAgendar(false)
        }}
      />
    </div>
  )
}
