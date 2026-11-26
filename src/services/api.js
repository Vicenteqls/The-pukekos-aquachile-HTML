const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3001/api'
const TOKEN_KEY = 'aquachile_jwt_token'

export function guardarToken(token) {
    try {
        sessionStorage.setItem(TOKEN_KEY, token)
    } catch { void 0 }
}

export function obtenerToken() {
    try {
        return sessionStorage.getItem(TOKEN_KEY)
    } catch {
        return null
    }
}

export function eliminarToken() {
    try {
        sessionStorage.removeItem(TOKEN_KEY)
    } catch { void 0 }
}

function getAuthHeaders(esJson = true) {
    const headers = {}
    if (esJson) {
        headers['Content-Type'] = 'application/json'
    }
    const token = obtenerToken()
    if (token) {
        headers['Authorization'] = `Bearer ${token}`
    }
    return headers
}

export async function loginApi(correo, clave, rol) {
    const res = await fetch(`${API_URL}/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ correo, clave, rol })
    })

    const data = await res.json()
    if (!res.ok) {
        throw new Error(data.error || 'Error al iniciar sesión')
    }

    if (data.token) {
        guardarToken(data.token)
    }
    return data
}

export async function obtenerUsuarioActualApi() {
    const res = await fetch(`${API_URL}/auth/me`, {
        headers: getAuthHeaders()
    })
    if (!res.ok) throw new Error('Sesión no válida')
    return await res.json()
}

export async function obtenerOfertasApi(filtros = {}) {
    const params = new URLSearchParams()
    if (filtros.busqueda) params.append('busqueda', filtros.busqueda)
    if (filtros.categoria && filtros.categoria !== 'Todas') params.append('categoria', filtros.categoria)
    if (filtros.modalidad && filtros.modalidad !== 'Todas') params.append('modalidad', filtros.modalidad)
    if (filtros.estado && filtros.estado !== 'Todos') params.append('estado', filtros.estado)

    const url = `${API_URL}/ofertas${params.toString() ? '?' + params.toString() : ''}`
    const res = await fetch(url, { headers: getAuthHeaders() })
    if (!res.ok) throw new Error('Error al obtener ofertas laborales')
    return await res.json()
}

export async function obtenerOfertaPorIdApi(id) {
    const res = await fetch(`${API_URL}/ofertas/${id}`, { headers: getAuthHeaders() })
    if (!res.ok) throw new Error('Oferta no encontrada')
    return await res.json()
}

export async function crearOfertaApi(oferta) {
    const res = await fetch(`${API_URL}/ofertas`, {
        method: 'POST',
        headers: getAuthHeaders(),
        body: JSON.stringify(oferta)
    })
    if (!res.ok) {
        const err = await res.json()
        throw new Error(err.error || 'Error al crear oferta laboral')
    }
    return await res.json()
}

export async function actualizarOfertaApi(id, oferta) {
    const res = await fetch(`${API_URL}/ofertas/${id}`, {
        method: 'PUT',
        headers: getAuthHeaders(),
        body: JSON.stringify(oferta)
    })
    if (!res.ok) {
        const err = await res.json()
        throw new Error(err.error || 'Error al actualizar oferta laboral')
    }
    return await res.json()
}

export async function cambiarEstadoOfertaApi(id, estado) {
    const res = await fetch(`${API_URL}/ofertas/${id}/estado`, {
        method: 'PATCH',
        headers: getAuthHeaders(),
        body: JSON.stringify({ estado })
    })
    if (!res.ok) throw new Error('Error al cambiar estado de la oferta')
    return await res.json()
}

export async function eliminarOfertaApi(id) {
    const res = await fetch(`${API_URL}/ofertas/${id}`, {
        method: 'DELETE',
        headers: getAuthHeaders()
    })
    if (!res.ok) throw new Error('Error al eliminar oferta')
    return await res.json()
}

export async function postularOfertaApi(formData) {
    const res = await fetch(`${API_URL}/postulaciones`, {
        method: 'POST',
        body: formData
    })
    const data = await res.json()
    if (!res.ok) {
        throw new Error(data.error || 'Error al enviar la postulación')
    }
    return data
}

export async function obtenerPostulacionesApi(filtros = {}) {
    const params = new URLSearchParams()
    if (filtros.ofertaId) params.append('ofertaId', filtros.ofertaId)
    if (filtros.estado) params.append('estado', filtros.estado)
    if (filtros.busqueda) params.append('busqueda', filtros.busqueda)

    const url = `${API_URL}/postulaciones${params.toString() ? '?' + params.toString() : ''}`
    const res = await fetch(url, { headers: getAuthHeaders() })
    if (!res.ok) throw new Error('Error al obtener postulaciones')
    return await res.json()
}

export async function descargarCvApi(postulacionId, nombreArchivo) {
    const token = obtenerToken()
    const url = `${API_URL}/postulaciones/${postulacionId}/cv`

    const res = await fetch(url, {
        headers: token ? { Authorization: `Bearer ${token}` } : {}
    })

    if (!res.ok) throw new Error('No se pudo descargar el CV')

    const blob = await res.blob()
    const downloadUrl = window.URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = downloadUrl
    a.download = nombreArchivo || `CV_Postulacion_${postulacionId}.pdf`
    document.body.appendChild(a)
    a.click()
    a.remove()
    window.URL.revokeObjectURL(downloadUrl)
}

export async function cambiarEstadoPostulacionApi(id, estado) {
    const res = await fetch(`${API_URL}/postulaciones/${id}/estado`, {
        method: 'PATCH',
        headers: getAuthHeaders(),
        body: JSON.stringify({ estado })
    })
    if (!res.ok) throw new Error('Error al actualizar estado de la postulación')
    return await res.json()
}

export async function analizarCvIaApi(postulacionId) {
    const res = await fetch(`${API_URL}/ia/analizar-cv`, {
        method: 'POST',
        headers: getAuthHeaders(),
        body: JSON.stringify({ postulacionId })
    })
    const data = await res.json()
    if (!res.ok) throw new Error(data.error || 'Error al procesar análisis con IA')
    return data
}

export async function generarPreguntasIaApi(cargo, familiaCargo) {
    const res = await fetch(`${API_URL}/ia/preguntas-entrevista`, {
        method: 'POST',
        headers: getAuthHeaders(),
        body: JSON.stringify({ cargo, familiaCargo })
    })
    const data = await res.json()
    if (!res.ok) throw new Error(data.error || 'Error al generar preguntas con IA')
    return data
}

export async function notificarEntrevistaApi(datosNotificacion) {
    const res = await fetch(`${API_URL}/postulaciones/notificar-entrevista`, {
        method: 'POST',
        headers: getAuthHeaders(),
        body: JSON.stringify(datosNotificacion)
    })
    const data = await res.json()
    if (!res.ok) throw new Error(data.error || 'Error al enviar notificación por correo')
    return data
}

export async function obtenerDatosIniciales(candidatosDemo, solicitudesDemo) {
    try {
        const [resCand, resSol] = await Promise.all([
            fetch(`${API_URL}/candidatos`, { headers: getAuthHeaders() }),
            fetch(`${API_URL}/solicitudes`, { headers: getAuthHeaders() })
        ])
        if (!resCand.ok || !resSol.ok) throw new Error('Backend SQLite no disponible')
        return {
            candidatos: await resCand.json(),
            solicitudes: await resSol.json(),
            conectadoBd: true
        }
    } catch {
        const candLocal = localStorage.getItem('vcm_candidatos')
        const solLocal = localStorage.getItem('vcm_solicitudes')
        return {
            candidatos: candLocal ? JSON.parse(candLocal) : candidatosDemo,
            solicitudes: solLocal ? JSON.parse(solLocal) : solicitudesDemo,
            conectadoBd: false
        }
    }
}

export async function guardarCandidatoApi(candidato, esEdicion = false) {
    try {
        const url = esEdicion ? `${API_URL}/candidatos/${candidato.id}` : `${API_URL}/candidatos`
        const res = await fetch(url, {
            method: esEdicion ? 'PUT' : 'POST',
            headers: getAuthHeaders(),
            body: JSON.stringify(candidato)
        })
        if (!res.ok) throw new Error('Error en API SQLite')
        return await res.json()
    } catch {
        return { ...candidato, id: candidato.id || Date.now() }
    }
}

export async function crearSolicitudApi(solicitud) {
    try {
        const res = await fetch(`${API_URL}/solicitudes`, {
            method: 'POST',
            headers: getAuthHeaders(),
            body: JSON.stringify(solicitud)
        })
        if (!res.ok) throw new Error('Error en API SQLite')
        return await res.json()
    } catch {
        return solicitud
    }
}

export async function actualizarEvaluacionApi(idSolicitud, datosEvaluacion) {
    try {
        const res = await fetch(`${API_URL}/solicitudes/${idSolicitud}/evaluacion`, {
            method: 'PUT',
            headers: getAuthHeaders(),
            body: JSON.stringify(datosEvaluacion)
        })
        if (!res.ok) throw new Error('Error en API SQLite')
        return await res.json()
    } catch {
        return datosEvaluacion
    }
}
