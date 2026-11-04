import React, { createContext, useContext, useState, useEffect } from 'react'

export const FAMILIAS_CARGO = [
  'Operaciones Centros de Cultivo',
  'Planta de Procesos',
  'Mantenimiento y Salud de Peces',
  'Administración y Logística'
]

export const RESPONSABLES_EVALUADORES = [
  'Ps. Camila Vargas (Evaluadora Senior)',
  'Ps. Rodrigo Muñoz (Evaluador Externo)',
  'Ps. Valentina Soto (Selección Sur)'
]

export const CANDIDATOS_INICIALES = [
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

export const SOLICITUDES_INICIALES = [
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
    observaciones: 'Candidato citado para evaluación psicológica online el próximo lunes.'
  }
]

const CLAVE_SESION = 'aquachile_usuario'
const CLAVE_CANDIDATOS = 'aquachile_candidatos'
const CLAVE_SOLICITUDES = 'aquachile_solicitudes'

const PsicolaboralContext = createContext(null)

export function PsicolaboralProvider({ children }) {
  // RF01: Sesión simulada persistida en sessionStorage
  const [usuario, setUsuario] = useState(() => {
    try {
      const data = sessionStorage.getItem(CLAVE_SESION)
      return data ? JSON.parse(data) : null
    } catch {
      return null
    }
  })

  // Candidatos
  const [candidatos, setCandidatos] = useState(() => {
    try {
      const guardados = sessionStorage.getItem(CLAVE_CANDIDATOS)
      return guardados ? JSON.parse(guardados) : CANDIDATOS_INICIALES
    } catch {
      return CANDIDATOS_INICIALES
    }
  })

  // Solicitudes
  const [solicitudes, setSolicitudes] = useState(() => {
    try {
      const guardadas = sessionStorage.getItem(CLAVE_SOLICITUDES)
      return guardadas ? JSON.parse(guardadas) : SOLICITUDES_INICIALES
    } catch {
      return SOLICITUDES_INICIALES
    }
  })

  // Mensaje de feedback / notificación temporal (Aviso)
  const [aviso, setAviso] = useState(null)

  useEffect(() => {
    try {
      sessionStorage.setItem(CLAVE_CANDIDATOS, JSON.stringify(candidatos))
    } catch {
      // Ignorar error si no hay storage disponible
    }
  }, [candidatos])

  useEffect(() => {
    try {
      sessionStorage.setItem(CLAVE_SOLICITUDES, JSON.stringify(solicitudes))
    } catch {
      // Ignorar error si no hay storage disponible
    }
  }, [solicitudes])

  const mostrarAviso = (mensaje, tipo = 'success') => {
    setAviso({ mensaje, tipo })
    setTimeout(() => {
      setAviso(null)
    }, 4000)
  }

  const cerrarAviso = () => setAviso(null)

  const login = (u) => {
    const { clave: _clave, ...seguro } = u
    try {
      sessionStorage.setItem(CLAVE_SESION, JSON.stringify(seguro))
    } catch {
      // sin storage
    }
    setUsuario(seguro)
    mostrarAviso(`Bienvenido(a), ${seguro.nombre} (${seguro.rol})`)
  }

  const logout = () => {
    try {
      sessionStorage.removeItem(CLAVE_SESION)
    } catch {
      // sin storage
    }
    setUsuario(null)
  }

  const reiniciarDatos = () => {
    setCandidatos(CANDIDATOS_INICIALES)
    setSolicitudes(SOLICITUDES_INICIALES)
    try {
      sessionStorage.removeItem(CLAVE_CANDIDATOS)
      sessionStorage.removeItem(CLAVE_SOLICITUDES)
    } catch {
      // sin storage
    }
    mostrarAviso('Datos de demostración reiniciados correctamente.', 'info')
  }

  // Permisos según el rol del usuario autenticado
  const rol = usuario?.rol || ''
  const puedeGestionarCandidatos =
    rol === 'Analista de Reclutamiento' || rol === 'Administrador Académico'
  const puedeEvaluar =
    rol === 'Profesional Evaluador' || rol === 'Administrador Académico'

  // Funciones de dominio
  const agregarCandidato = (nuevo) => {
    const creado = {
      id: Date.now(),
      ...nuevo
    }
    setCandidatos((prev) => [creado, ...prev])
    mostrarAviso(`Candidato "${creado.nombre}" registrado exitosamente. (Datos simulados)`)
    return creado
  }

  const actualizarCandidato = (id, datos) => {
    setCandidatos((prev) =>
      prev.map((c) => (c.id === id ? { ...c, ...datos } : c))
    )
    mostrarAviso(`Candidato actualizado exitosamente. (Datos simulados)`)
  }

  const agregarSolicitud = (datos) => {
    const nuevoId =
      solicitudes.length > 0 ? Math.max(...solicitudes.map((s) => s.id)) + 1 : 101
    const nueva = {
      id: nuevoId,
      candidatoId: Number(datos.candidatoId),
      cargo: datos.cargo,
      familiaCargo: datos.familiaCargo,
      fechaSolicitud: datos.fechaSolicitud,
      estado: 'Pendiente',
      responsable: datos.responsable,
      fechaEvaluacion: '',
      resultadoEvaluacion: '',
      observaciones: datos.observaciones || ''
    }
    setSolicitudes((prev) => [nueva, ...prev])
    mostrarAviso(`Solicitud #${nueva.id} creada en estado Pendiente. (Datos simulados)`)
    return nueva
  }

  const actualizarEvaluacion = (id, datosActualizados) => {
    setSolicitudes((prev) =>
      prev.map((s) => (s.id === id ? { ...s, ...datosActualizados } : s))
    )
    mostrarAviso(`Evaluación de solicitud #${id} actualizada correctamente. (Datos simulados)`)
  }

  const obtenerCandidato = (id) =>
    candidatos.find((c) => c.id === Number(id)) || null

  const value = {
    usuario,
    login,
    logout,
    candidatos,
    solicitudes,
    puedeGestionarCandidatos,
    puedeEvaluar,
    agregarCandidato,
    actualizarCandidato,
    agregarSolicitud,
    actualizarEvaluacion,
    obtenerCandidato,
    aviso,
    mostrarAviso,
    cerrarAviso,
    reiniciarDatos
  }

  return (
    <PsicolaboralContext.Provider value={value}>
      {children}
    </PsicolaboralContext.Provider>
  )
}

export function usePsicolaboral() {
  const context = useContext(PsicolaboralContext)
  if (!context) {
    throw new Error('usePsicolaboral debe usarse dentro de un PsicolaboralProvider')
  }
  return context
}
