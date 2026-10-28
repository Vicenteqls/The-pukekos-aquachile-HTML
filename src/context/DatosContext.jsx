import { createContext, useCallback, useContext, useMemo, useRef, useState } from 'react'
import { CANDIDATOS_INICIALES, SOLICITUDES_INICIALES } from '../data/datosIniciales'

const DatosContext = createContext(null)

// Estado global del MVP: candidatos, solicitudes, avisos y modales de gestión
export function DatosProvider({
  children,
  candidatosIniciales = CANDIDATOS_INICIALES,
  solicitudesIniciales = SOLICITUDES_INICIALES,
}) {
  const [candidatos, setCandidatos] = useState(candidatosIniciales)
  const [solicitudes, setSolicitudes] = useState(solicitudesIniciales)
  const [aviso, setAviso] = useState('')
  const timer = useRef(null)

  // Modales: null = cerrado; { candidato } / { candidatoId } = abierto
  const [modalCandidato, setModalCandidato] = useState(null)
  const [modalSolicitud, setModalSolicitud] = useState(null)

  const mostrarAviso = useCallback((msg) => {
    setAviso(msg)
    clearTimeout(timer.current)
    timer.current = setTimeout(() => setAviso(''), 3000)
  }, [])

  // RF02 / RF03
  const guardarCandidato = (form, existente = null) => {
    if (existente) {
      setCandidatos((prev) => prev.map((c) => (c.id === existente.id ? { ...c, ...form } : c)))
      mostrarAviso('Candidato actualizado correctamente.')
    } else {
      setCandidatos((prev) => [{ id: Date.now(), ...form }, ...prev])
      mostrarAviso('Candidato registrado correctamente.')
    }
  }

  // RF04 / RF05
  const crearSolicitud = (form) => {
    const nuevaId = solicitudes.length > 0 ? Math.max(...solicitudes.map((s) => s.id)) + 1 : 101
    const nueva = {
      id: nuevaId,
      candidatoId: Number(form.candidatoId),
      cargo: form.cargo.trim(),
      familiaCargo: form.familiaCargo,
      fechaSolicitud: form.fechaSolicitud,
      estado: 'Pendiente',
      responsable: form.responsable,
      fechaEvaluacion: '',
      resultadoEvaluacion: '',
      observaciones: form.observaciones,
    }
    setSolicitudes((prev) => [nueva, ...prev])
    mostrarAviso(`Solicitud #${nueva.id} creada. Quedó en estado Pendiente.`)
    return nueva
  }

  // RF08 / RF09
  const actualizarEvaluacion = (id, datos) => {
    setSolicitudes((prev) => prev.map((s) => (s.id === id ? { ...s, ...datos } : s)))
    mostrarAviso(`Solicitud #${id} actualizada.`)
  }

  const value = useMemo(
    () => ({
      candidatos,
      solicitudes,
      aviso,
      modalCandidato,
      modalSolicitud,
      abrirModalCandidato: (candidato = null) => setModalCandidato({ candidato }),
      cerrarModalCandidato: () => setModalCandidato(null),
      abrirModalSolicitud: (candidato = null) => setModalSolicitud({ candidato }),
      cerrarModalSolicitud: () => setModalSolicitud(null),
      guardarCandidato,
      crearSolicitud,
      actualizarEvaluacion,
    }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [candidatos, solicitudes, aviso, modalCandidato, modalSolicitud],
  )

  return <DatosContext.Provider value={value}>{children}</DatosContext.Provider>
}

export function useDatos() {
  const ctx = useContext(DatosContext)
  if (!ctx) throw new Error('useDatos debe usarse dentro de <DatosProvider>')
  return ctx
}
