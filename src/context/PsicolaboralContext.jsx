import React, { createContext, useContext, useState, useEffect } from 'react'
import {
  db,
  inicializarDB,
  restablecerDB,
  CANDIDATOS_SEMILLA,
  SOLICITUDES_SEMILLA
} from '../database/db'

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

export const CANDIDATOS_INICIALES = CANDIDATOS_SEMILLA
export const SOLICITUDES_INICIALES = SOLICITUDES_SEMILLA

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

  // Cargar e inicializar datos desde la Base de Datos IndexedDB
  useEffect(() => {
    let montado = true

    async function cargarDesdeDB() {
      try {
        await inicializarDB()
        const candsDB = await db.candidatos.toArray()
        const solsDB = await db.solicitudes.toArray()

        if (montado && candsDB && candsDB.length > 0) {
          setCandidatos(candsDB)
        }
        if (montado && solsDB && solsDB.length > 0) {
          setSolicitudes(solsDB)
        }
      } catch (err) {
        console.warn('Fallback de base de datos a memoria:', err)
      }
    }

    cargarDesdeDB()

    return () => {
      montado = false
    }
  }, [])

  // Sincronizar en sessionStorage como respaldo
  useEffect(() => {
    try {
      sessionStorage.setItem(CLAVE_CANDIDATOS, JSON.stringify(candidatos))
    } catch {
      // Ignorar
    }
  }, [candidatos])

  useEffect(() => {
    try {
      sessionStorage.setItem(CLAVE_SOLICITUDES, JSON.stringify(solicitudes))
    } catch {
      // Ignorar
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
    const seguro = { ...u }
    delete seguro.clave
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

  const reiniciarDatos = async () => {
    try {
      await restablecerDB()
    } catch (e) {
      console.warn('Error reiniciando IndexedDB:', e)
    }
    setCandidatos(CANDIDATOS_INICIALES)
    setSolicitudes(SOLICITUDES_INICIALES)
    try {
      sessionStorage.removeItem(CLAVE_CANDIDATOS)
      sessionStorage.removeItem(CLAVE_SOLICITUDES)
    } catch {
      // sin storage
    }
    mostrarAviso('Base de datos restablecida a los valores iniciales.', 'info')
  }

  // Permisos según el rol del usuario autenticado
  const rol = usuario?.rol || ''
  const puedeGestionarCandidatos =
    rol === 'Analista de Reclutamiento' || rol === 'Administrador Académico'
  const puedeEvaluar =
    rol === 'Profesional Evaluador' || rol === 'Administrador Académico'

  // Funciones de dominio conectadas a IndexedDB
  const agregarCandidato = (nuevo) => {
    const creado = {
      id: Date.now(),
      ...nuevo
    }
    // Guardar en IndexedDB
    try {
      db.candidatos.put(creado).catch((err) => console.warn('Error db.put candidato:', err))
    } catch {
      // fallback
    }
    setCandidatos((prev) => [creado, ...prev])
    mostrarAviso(`Candidato "${creado.nombre}" guardado en la Base de Datos.`)
    return creado
  }

  const actualizarCandidato = (id, datos) => {
    try {
      db.candidatos.update(id, datos).catch((err) => console.warn('Error db.update candidato:', err))
    } catch {
      // fallback
    }
    setCandidatos((prev) =>
      prev.map((c) => (c.id === id ? { ...c, ...datos } : c))
    )
    mostrarAviso(`Candidato actualizado en la Base de Datos.`)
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
    try {
      db.solicitudes.put(nueva).catch((err) => console.warn('Error db.put solicitud:', err))
    } catch {
      // fallback
    }
    setSolicitudes((prev) => [nueva, ...prev])
    mostrarAviso(`Solicitud #${nueva.id} guardada en la Base de Datos en estado Pendiente.`)
    return nueva
  }

  const actualizarEvaluacion = (id, datosActualizados) => {
    try {
      db.solicitudes.update(id, datosActualizados).catch((err) => console.warn('Error db.update solicitud:', err))
    } catch {
      // fallback
    }
    setSolicitudes((prev) =>
      prev.map((s) => (s.id === id ? { ...s, ...datosActualizados } : s))
    )
    mostrarAviso(`Evaluación de solicitud #${id} guardada en la Base de Datos.`)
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
