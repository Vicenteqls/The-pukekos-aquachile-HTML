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

async function requestJson(path, options = {}, defaultError = 'Error de comunicación con el servidor') {
    const res = await fetch(`${API_URL}${path}`, options)
    const data = await res.json().catch(() => ({}))
    if (!res.ok) {
        throw new Error(data.error || defaultError)
    }
    return data
}

function construirQuery(campos = []) {
    const params = new URLSearchParams()
    for (const { key, value, ignorar } of campos) {
        if (value && value !== ignorar) {
            params.append(key, value)
        }
    }
    const qs = params.toString()
    return qs ? `?${qs}` : ''
}

export async function loginApi(correo, clave, rol) {
    const data = await requestJson(
        '/auth/login',
        {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ correo, clave, rol })
        },
        'Error al iniciar sesión'
    )

    if (data.token) {
        guardarToken(data.token)
    }
    return data
}

export async function loginEntraSimuladoApi(correo, rol) {
    const data = await requestJson(
        '/auth/entra-simulado',
        {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ correo, rol })
        },
        'Error al autenticar con Microsoft Entra ID'
    )

    if (data.token) {
        guardarToken(data.token)
    }
    return data
}

export function obtenerUsuarioActualApi() {
    return requestJson('/auth/me', { headers: getAuthHeaders() }, 'Sesión no válida')
}

export function obtenerOfertasApi(filtros = {}) {
    const qs = construirQuery([
        { key: 'busqueda', value: filtros.busqueda },
        { key: 'categoria', value: filtros.categoria, ignorar: 'Todas' },
        { key: 'modalidad', value: filtros.modalidad, ignorar: 'Todas' },
        { key: 'estado', value: filtros.estado, ignorar: 'Todos' }
    ])
    return requestJson(`/ofertas${qs}`, { headers: getAuthHeaders() }, 'Error al obtener ofertas laborales')
}

export function obtenerOfertaPorIdApi(id) {
    return requestJson(`/ofertas/${id}`, { headers: getAuthHeaders() }, 'Oferta no encontrada')
}

export function crearOfertaApi(oferta) {
    return requestJson(
        '/ofertas',
        { method: 'POST', headers: getAuthHeaders(), body: JSON.stringify(oferta) },
        'Error al crear oferta laboral'
    )
}

export function actualizarOfertaApi(id, oferta) {
    return requestJson(
        `/ofertas/${id}`,
        { method: 'PUT', headers: getAuthHeaders(), body: JSON.stringify(oferta) },
        'Error al actualizar oferta laboral'
    )
}

export function cambiarEstadoOfertaApi(id, estado) {
    return requestJson(
        `/ofertas/${id}/estado`,
        { method: 'PATCH', headers: getAuthHeaders(), body: JSON.stringify({ estado }) },
        'Error al cambiar estado de la oferta'
    )
}

export function eliminarOfertaApi(id) {
    return requestJson(`/ofertas/${id}`, { method: 'DELETE', headers: getAuthHeaders() }, 'Error al eliminar oferta')
}

export function postularOfertaApi(formData) {
    return requestJson('/postulaciones', { method: 'POST', body: formData }, 'Error al enviar la postulación')
}

export function obtenerPostulacionesApi(filtros = {}) {
    const qs = construirQuery([
        { key: 'ofertaId', value: filtros.ofertaId },
        { key: 'estado', value: filtros.estado },
        { key: 'busqueda', value: filtros.busqueda }
    ])
    return requestJson(`/postulaciones${qs}`, { headers: getAuthHeaders() }, 'Error al obtener postulaciones')
}

export async function descargarCvApi(postulacionId, nombreArchivo) {
    const token = obtenerToken()
    const res = await fetch(`${API_URL}/postulaciones/${postulacionId}/cv`, {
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

export function cambiarEstadoPostulacionApi(id, estado) {
    return requestJson(
        `/postulaciones/${id}/estado`,
        { method: 'PATCH', headers: getAuthHeaders(), body: JSON.stringify({ estado }) },
        'Error al actualizar estado de la postulación'
    )
}

export function analizarCvIaApi(postulacionId) {
    return requestJson(
        '/ia/analizar-cv',
        { method: 'POST', headers: getAuthHeaders(), body: JSON.stringify({ postulacionId }) },
        'Error al procesar análisis con IA'
    )
}

export function analizarPdfDirectoIaApi(cargo, pdfBase64) {
    return requestJson(
        '/ia/analizar',
        { method: 'POST', headers: getAuthHeaders(), body: JSON.stringify({ cargo, pdf: pdfBase64 }) },
        'Error al analizar el PDF con IA'
    )
}

export function generarPreguntasIaApi(cargo, familiaCargo) {
    return requestJson(
        '/ia/preguntas-entrevista',
        { method: 'POST', headers: getAuthHeaders(), body: JSON.stringify({ cargo, familiaCargo }) },
        'Error al generar preguntas con IA'
    )
}

export function notificarEntrevistaApi(datosNotificacion) {
    return requestJson(
        '/postulaciones/notificar-entrevista',
        { method: 'POST', headers: getAuthHeaders(), body: JSON.stringify(datosNotificacion) },
        'Error al enviar notificación por correo'
    )
}

export async function obtenerDatosIniciales(candidatosDemo, solicitudesDemo) {
    try {
        const headers = getAuthHeaders()
        const [resCand, resSol] = await Promise.all([
            fetch(`${API_URL}/candidatos`, { headers }),
            fetch(`${API_URL}/solicitudes`, { headers })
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
        const url = esEdicion ? `/candidatos/${candidato.id}` : '/candidatos'
        return await requestJson(
            url,
            { method: esEdicion ? 'PUT' : 'POST', headers: getAuthHeaders(), body: JSON.stringify(candidato) },
            'Error en API SQLite'
        )
    } catch {
        return { ...candidato, id: candidato.id || Date.now() }
    }
}

export async function crearSolicitudApi(solicitud) {
    try {
        return await requestJson(
            '/solicitudes',
            { method: 'POST', headers: getAuthHeaders(), body: JSON.stringify(solicitud) },
            'Error en API SQLite'
        )
    } catch {
        return solicitud
    }
}

export async function actualizarEvaluacionApi(idSolicitud, datosEvaluacion) {
    try {
        return await requestJson(
            `/solicitudes/${idSolicitud}/evaluacion`,
            { method: 'PUT', headers: getAuthHeaders(), body: JSON.stringify(datosEvaluacion) },
            'Error en API SQLite'
        )
    } catch {
        return datosEvaluacion
    }
}

export function actualizarSolicitudPatchApi(idSolicitud, datos) {
    return requestJson(
        `/solicitudes/${idSolicitud}`,
        { method: 'PATCH', headers: getAuthHeaders(), body: JSON.stringify(datos) },
        'Error al actualizar solicitud'
    )
}

export function obtenerBitacoraSolicitudApi(idSolicitud) {
    return requestJson(
        `/solicitudes/${idSolicitud}/bitacora`,
        { headers: getAuthHeaders() },
        'Error al obtener bitácora'
    )
}

export function agregarNotaBitacoraApi(idSolicitud, detalle, accion = 'Nota') {
    return requestJson(
        `/solicitudes/${idSolicitud}/bitacora`,
        { method: 'POST', headers: getAuthHeaders(), body: JSON.stringify({ detalle, accion }) },
        'Error al registrar nota en bitácora'
    )
}

export function obtenerDashboardResumenApi(responsable = 'Todos') {
    const qs = construirQuery([{ key: 'responsable', value: responsable, ignorar: 'Todos' }])
    return requestJson(`/dashboard${qs}`, { headers: getAuthHeaders() }, 'Error al obtener indicadores de gestión')
}

export function obtenerEntrevistasApi(filtros = {}) {
    const qs = construirQuery([
        { key: 'solicitudId', value: filtros.solicitudId },
        { key: 'estado', value: filtros.estado, ignorar: 'Todos' },
        { key: 'evaluador', value: filtros.evaluador, ignorar: 'Todos' },
        { key: 'busqueda', value: filtros.busqueda }
    ])
    return requestJson(`/entrevistas${qs}`, { headers: getAuthHeaders() }, 'Error al consultar reservas de entrevista')
}

export function crearEntrevistaApi(datos) {
    return requestJson(
        '/entrevistas',
        { method: 'POST', headers: getAuthHeaders(), body: JSON.stringify(datos) },
        'Error al registrar reserva de entrevista'
    )
}

export function reprogramarEntrevistaApi(id, datos) {
    return requestJson(
        `/entrevistas/${id}/reprogramar`,
        { method: 'PATCH', headers: getAuthHeaders(), body: JSON.stringify(datos) },
        'Error al reprogramar la entrevista'
    )
}

export function cambiarEstadoEntrevistaApi(id, estado) {
    return requestJson(
        `/entrevistas/${id}/estado`,
        { method: 'PATCH', headers: getAuthHeaders(), body: JSON.stringify({ estado }) },
        'Error al actualizar estado de entrevista'
    )
}

export function obtenerArchivosCarpetaApi(postulacionId) {
    return requestJson(
        `/postulaciones/${postulacionId}/archivos`,
        { headers: getAuthHeaders() },
        'Error al consultar la carpeta privada'
    )
}

export async function subirArchivoCarpetaApi(postulacionId, payload) {
    const headers = getAuthHeaders(false)
    let body
    if (payload instanceof FormData) {
        body = payload
    } else {
        headers['Content-Type'] = 'application/json'
        body = JSON.stringify(payload)
    }
    return requestJson(
        `/postulaciones/${postulacionId}/archivos`,
        { method: 'POST', headers, body },
        'Error al guardar documento en carpeta privada'
    )
}

export async function descargarArchivoCarpetaApi(postulacionId, archivoId, nombreArchivo) {
    const token = obtenerToken()
    const res = await fetch(`${API_URL}/postulaciones/${postulacionId}/archivos/${archivoId}/descargar`, {
        headers: token ? { Authorization: `Bearer ${token}` } : {}
    })
    if (!res.ok) throw new Error('No se pudo descargar el documento')
    const blob = await res.blob()
    const downloadUrl = window.URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = downloadUrl
    a.download = nombreArchivo || `Documento_${archivoId}.txt`
    document.body.appendChild(a)
    a.click()
    a.remove()
    window.URL.revokeObjectURL(downloadUrl)
}

export function obtenerHistorialNotificacionesApi() {
    return requestJson(
        '/postulaciones/notificaciones/historial',
        { headers: getAuthHeaders() },
        'Error al cargar historial de notificaciones'
    )
}
