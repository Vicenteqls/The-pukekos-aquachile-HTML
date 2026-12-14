import { describe, it, expect, vi, beforeEach } from 'vitest'
import {
  guardarToken,
  obtenerToken,
  eliminarToken,
  loginApi,
  obtenerUsuarioActualApi,
  obtenerOfertasApi,
  obtenerOfertaPorIdApi,
  crearOfertaApi,
  actualizarOfertaApi,
  cambiarEstadoOfertaApi,
  eliminarOfertaApi,
  postularOfertaApi,
  obtenerPostulacionesApi,
  descargarCvApi,
  cambiarEstadoPostulacionApi,
  analizarCvIaApi,
  analizarPdfDirectoIaApi,
  generarPreguntasIaApi,
  obtenerDatosIniciales,
  guardarCandidatoApi,
  crearSolicitudApi,
  actualizarEvaluacionApi,
  notificarEntrevistaApi,
  loginEntraSimuladoApi,
  actualizarSolicitudPatchApi,
  obtenerBitacoraSolicitudApi,
  agregarNotaBitacoraApi,
  obtenerDashboardResumenApi,
  obtenerEntrevistasApi,
  crearEntrevistaApi,
  reprogramarEntrevistaApi,
  cambiarEstadoEntrevistaApi,
  obtenerArchivosCarpetaApi,
  subirArchivoCarpetaApi,
  descargarArchivoCarpetaApi,
  obtenerHistorialNotificacionesApi
} from '../services/api'

describe('Servicios HTTP de API (api.js)', () => {
  beforeEach(() => {
    sessionStorage.clear()
    vi.restoreAllMocks()
  })

  it('gestiona almacenamiento de token en sessionStorage', () => {
    guardarToken('jwt_test_123')
    expect(obtenerToken()).toBe('jwt_test_123')
    eliminarToken()
    expect(obtenerToken()).toBeNull()
  })

  it('loginApi realiza solicitud POST y guarda token en éxito', async () => {
    global.fetch = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => ({
        token: 'token_valido',
        usuario: { id: 1, nombre: 'Camila Rojas', rol: 'Analista de Reclutamiento' }
      })
    })

    const res = await loginApi('analista@aquachile.cl', 'analista123', 'Analista de Reclutamiento')
    expect(res.token).toBe('token_valido')
    expect(obtenerToken()).toBe('token_valido')
  })

  it('loginApi lanza error si respuesta no es ok', async () => {
    global.fetch = vi.fn().mockResolvedValue({
      ok: false,
      json: async () => ({ error: 'Credenciales inválidas' })
    })

    await expect(loginApi('a@b.cl', '123')).rejects.toThrow('Credenciales inválidas')
  })

  it('obtenerUsuarioActualApi envía Bearer token', async () => {
    guardarToken('token_test')
    global.fetch = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => ({ usuario: { id: 1, correo: 'test@aquachile.cl' } })
    })

    const data = await obtenerUsuarioActualApi()
    expect(data.usuario.correo).toBe('test@aquachile.cl')
    expect(global.fetch).toHaveBeenCalledWith(
      expect.stringContaining('/auth/me'),
      expect.objectContaining({
        headers: expect.objectContaining({ Authorization: 'Bearer token_test' })
      })
    )
  })

  it('obtenerOfertasApi maneja filtros de consulta', async () => {
    global.fetch = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => [{ id: 1, cargo: 'Jefe de Centro' }]
    })

    const ofertas = await obtenerOfertasApi({
      busqueda: 'Centro',
      categoria: 'Operaciones Centros de Cultivo',
      modalidad: 'Presencial',
      estado: 'Publicada'
    })

    expect(ofertas.length).toBe(1)
    expect(global.fetch).toHaveBeenCalledWith(
      expect.stringContaining('busqueda=Centro'),
      expect.anything()
    )
  })

  it('obtenerOfertaPorIdApi obtiene detalle de una oferta', async () => {
    global.fetch = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => ({ id: 5, cargo: 'Biólogo Marino' })
    })

    const oferta = await obtenerOfertaPorIdApi(5)
    expect(oferta.cargo).toBe('Biólogo Marino')
  })

  it('crearOfertaApi, actualizarOfertaApi, cambiarEstadoOfertaApi y eliminarOfertaApi', async () => {
    global.fetch = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => ({ id: 10, cargo: 'Nuevo Cargo' })
    })

    await crearOfertaApi({ cargo: 'Nuevo Cargo' })
    await actualizarOfertaApi(10, { cargo: 'Actualizado' })
    await cambiarEstadoOfertaApi(10, 'Despublicada')
    await eliminarOfertaApi(10)

    expect(global.fetch).toHaveBeenCalledTimes(4)
  })

  it('postularOfertaApi envía FormData multipart', async () => {
    global.fetch = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => ({ mensaje: 'Postulación registrada' })
    })

    const fd = new FormData()
    fd.append('nombre', 'Test')
    const res = await postularOfertaApi(fd)
    expect(res.mensaje).toBe('Postulación registrada')
  })

  it('obtenerPostulacionesApi y cambiarEstadoPostulacionApi', async () => {
    global.fetch = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => [{ id: 1, candidatoNombre: 'Postulante' }]
    })

    await obtenerPostulacionesApi({ ofertaId: 1, estado: 'Recibida', busqueda: 'Test' })
    await cambiarEstadoPostulacionApi(1, 'En evaluación')

    expect(global.fetch).toHaveBeenCalledTimes(2)
  })

  it('descargarCvApi descarga archivo blob', async () => {
    guardarToken('jwt_download')
    const blobMock = new Blob(['cv data'], { type: 'application/pdf' })
    global.fetch = vi.fn().mockResolvedValue({
      ok: true,
      blob: async () => blobMock
    })

    global.URL.createObjectURL = vi.fn().mockReturnValue('blob:mock')
    global.URL.revokeObjectURL = vi.fn()

    await descargarCvApi(1, 'CV.pdf')
    expect(global.URL.createObjectURL).toHaveBeenCalled()
    expect(global.URL.revokeObjectURL).toHaveBeenCalled()
  })

  it('analizarCvIaApi y generarPreguntasIaApi', async () => {
    global.fetch = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => ({ puntajeAdecuacion: 85, preguntas: ['P1', 'P2'] })
    })

    const ia = await analizarCvIaApi(1)
    expect(ia.puntajeAdecuacion).toBe(85)

    const directo = await analizarPdfDirectoIaApi('Jefe de Centro', 'JVBERi0x')
    expect(directo.puntajeAdecuacion).toBe(85)

    const preg = await generarPreguntasIaApi('Cargo', 'Familia')
    expect(preg.preguntas.length).toBe(2)
  })

  it('obtenerDatosIniciales, guardarCandidatoApi, crearSolicitudApi y actualizarEvaluacionApi', async () => {
    global.fetch = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => [{ id: 1, nombre: 'Candidato' }]
    })

    const datos = await obtenerDatosIniciales([], [])
    expect(datos.conectadoBd).toBe(true)

    await guardarCandidatoApi({ id: 1, nombre: 'Cand' }, true)
    await crearSolicitudApi({ id: 101, cargo: 'Cargo' })
    await actualizarEvaluacionApi(101, { estado: 'Finalizada' })

    expect(global.fetch).toHaveBeenCalled()
  })

  it('maneja fallos y aplica fallback en obtenerDatosIniciales, guardarCandidatoApi, crearSolicitudApi y actualizarEvaluacionApi', async () => {
    localStorage.setItem('vcm_candidatos', JSON.stringify([{ id: 99, nombre: 'Local' }]))
    localStorage.setItem('vcm_solicitudes', JSON.stringify([{ id: 999, cargo: 'Local' }]))
    global.fetch = vi.fn().mockRejectedValue(new Error('Network error'))

    const datos = await obtenerDatosIniciales([], [])
    expect(datos.conectadoBd).toBe(false)
    expect(datos.candidatos[0].nombre).toBe('Local')

    const candGuardado = await guardarCandidatoApi({ nombre: 'Nuevo Local' })
    expect(candGuardado.id).toBeDefined()

    const solCreada = await crearSolicitudApi({ cargo: 'Nuevo Sol' })
    expect(solCreada.cargo).toBe('Nuevo Sol')

    const evalActualizada = await actualizarEvaluacionApi(101, { estado: 'Pendiente' })
    expect(evalActualizada.estado).toBe('Pendiente')
  })

  it('notificarEntrevistaApi envía notificación por correo correctamente y maneja error', async () => {
    global.fetch = vi.fn().mockResolvedValueOnce({
      ok: true,
      json: async () => ({ mensaje: 'Notificación procesada vía Resend' })
    })

    const res = await notificarEntrevistaApi({
      nombre: 'Valeria',
      correo: 'valeria@demo.cl',
      cargo: 'Bióloga',
      fechaHora: '2026-11-28 10:00'
    })
    expect(res.mensaje).toBe('Notificación procesada vía Resend')

    global.fetch = vi.fn().mockResolvedValueOnce({
      ok: false,
      json: async () => ({ error: 'Error al enviar correo' })
    })

    await expect(notificarEntrevistaApi({})).rejects.toThrow('Error al enviar correo')
  })

  it('cubre autenticación Entra, solicitudes, entrevistas y carpetas privadas', async () => {
    global.fetch = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => ({ id: 1, token: 'entra-token', usuario: { rol: 'Analista de Reclutamiento' } })
    })

    await loginEntraSimuladoApi('analista@aquachile.cl', 'Analista de Reclutamiento')
    await actualizarSolicitudPatchApi(101, { estado: 'En proceso' })
    await obtenerBitacoraSolicitudApi(101)
    await agregarNotaBitacoraApi(101, 'Entrevista realizada', 'Observación')
    await obtenerDashboardResumenApi('Ps. Camila Vargas')
    await obtenerEntrevistasApi({ estado: 'Agendada', evaluador: 'Camila' })
    await crearEntrevistaApi({ candidatoNombre: 'Postulante', fechaHora: '2026-12-20T10:00:00Z' })
    await reprogramarEntrevistaApi(1, { fechaHora: '2026-12-21T10:00:00Z' })
    await cambiarEstadoEntrevistaApi(1, 'Completada')
    await obtenerArchivosCarpetaApi(1)
    await obtenerHistorialNotificacionesApi()

    const formData = new FormData()
    formData.append('tipo', 'anotaciones')
    formData.append('contenidoTexto', 'Notas de prueba')
    await subirArchivoCarpetaApi(1, formData)

    expect(global.fetch).toHaveBeenCalled()
  })

  it('descarga un informe privado desde la carpeta de postulación', async () => {
    guardarToken('jwt-carpeta')
    global.fetch = vi.fn().mockResolvedValue({
      ok: true,
      blob: async () => new Blob(['Informe ficticio'], { type: 'application/pdf' })
    })
    global.URL.createObjectURL = vi.fn().mockReturnValue('blob:informe')
    global.URL.revokeObjectURL = vi.fn()

    await descargarArchivoCarpetaApi(1, 7, 'Informe_Psicolaboral.pdf')

    expect(global.URL.createObjectURL).toHaveBeenCalled()
    expect(global.URL.revokeObjectURL).toHaveBeenCalled()
  })
})
