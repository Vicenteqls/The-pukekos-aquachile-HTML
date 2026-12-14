import { useState, useEffect } from 'react'
import { crearEntrevistaApi, notificarEntrevistaApi } from '../services/api'
import { crearReunionTeams, getTeamsClientId, urlNuevaReunionTeams } from '../services/teams'

export default function AgendarEntrevistaModal({
  mostrar,
  onCerrar,
  candidatoInicial = null,
  solicitudInicial = null,
  candidatos = [],
  onAgendadoExito,
  esModal = true
}) {
  const [nombre, setNombre] = useState('')
  const [correo, setCorreo] = useState('')
  const [cargo, setCargo] = useState('')
  const [fechaHora, setFechaHora] = useState('')
  const [resultado, setResultado] = useState(null)
  const [procesando, setProcesando] = useState(false)
  const [procesandoTeams, setProcesandoTeams] = useState(false)
  const [enviandoEmail, setEnviandoEmail] = useState(false)
  const [emailEnviadoInfo, setEmailEnviadoInfo] = useState(null)

  useEffect(() => {
    if (candidatoInicial) {
      setNombre(candidatoInicial.nombre || '')
      setCorreo(candidatoInicial.correo || '')
      setCargo(candidatoInicial.cargoPostula || candidatoInicial.cargo || '')
    } else {
      setNombre('')
      setCorreo('')
      setCargo('')
    }

    if (solicitudInicial && !candidatoInicial) {
      setCargo(solicitudInicial.cargo || '')
    }

    const manana = new Date()
    manana.setDate(manana.getDate() + 1)
    manana.setHours(10, 0, 0, 0)
    const localIso = new Date(manana.getTime() - manana.getTimezoneOffset() * 60000)
      .toISOString()
      .slice(0, 16)
    setFechaHora(localIso)
    setResultado(null)
    setEmailEnviadoInfo(null)
  }, [candidatoInicial, solicitudInicial, mostrar])

  const handleEnviarEmailResend = async () => {
    if (!nombre.trim() || !correo.trim() || !fechaHora) return
    setEnviandoEmail(true)
    try {
      const data = await notificarEntrevistaApi({
        nombre: nombre.trim(),
        correo: correo.trim(),
        cargo: cargo.trim() || 'Evaluación Psicolaboral',
        fechaHora,
        enlaceMeet: resultado?.evento?.hangoutLink || '',
        plataforma: resultado?.proveedor === 'teams' ? 'Microsoft Teams' : 'Google Meet',
        evaluador: 'Psicólogo Laboral AquaChile'
      })
      setEmailEnviadoInfo(data.mensaje || '¡Notificación enviada vía Resend!')
    } catch (err) {
      setEmailEnviadoInfo(`Aviso: ${err.message}`)
    } finally {
      setEnviandoEmail(false)
    }
  }

  const handleSeleccionarCandidato = (e) => {
    const id = e.target.value
    if (!id) return
    const cand = candidatos.find((c) => c.id === Number(id))
    if (cand) {
      setNombre(cand.nombre)
      setCorreo(cand.correo)
      setCargo(cand.cargoPostula || '')
    }
  }

  const validarFormulario = () => {
    const inicio = new Date(fechaHora)
    if (isNaN(inicio.getTime()) || inicio <= new Date()) {
      setResultado({ mensaje: 'Selecciona una fecha y hora futura.', exito: false, tipo: 'validacion' })
      return null
    }
    if (!nombre.trim() || !correo.trim()) {
      setResultado({ mensaje: 'Debe ingresar nombre y correo del candidato.', exito: false, tipo: 'validacion' })
      return null
    }
    return inicio
  }

  const agendar = (e) => {
    e.preventDefault()
    setResultado(null)

    const inicio = validarFormulario()
    if (!inicio) return

    if (!window.google?.accounts?.oauth2) {
      setResultado({
        mensaje: 'La biblioteca de Google Identity Services no está disponible. Verifique su conexión a internet.',
        exito: false,
        tipo: 'biblioteca'
      })
      return
    }

    setProcesando(true)

    const clientId =
      import.meta.env.VITE_GOOGLE_CLIENT_ID ||
      '814083770408-48pcn5fov61djocug8el0ac0vhl7kjqb.apps.googleusercontent.com'

    window.google.accounts.oauth2
      .initTokenClient({
        client_id: clientId,
        scope: 'https://www.googleapis.com/auth/calendar.events',

        callback: async ({ access_token }) => {
          if (!access_token) {
            setProcesando(false)
            setResultado({ mensaje: 'Acceso o permisos denegados por el usuario.', exito: false })
            return
          }

          const fin = new Date(inicio.getTime() + 30 * 60 * 1000)
          const datos = {
            summary: `Entrevista Psicolaboral - ${nombre.trim()}`,
            description: `Entrevista técnica y de evaluación psicolaboral para AquaChile.\nCargo: ${cargo || 'Proceso de Selección'}\nPostulante: ${nombre.trim()}\nCorreo: ${correo.trim()}`,
            start: { dateTime: inicio.toISOString() },
            end: { dateTime: fin.toISOString() },
            attendees: [{ email: correo.trim() }],
            conferenceData: {
              createRequest: {
                requestId: crypto.randomUUID ? crypto.randomUUID() : `meet-${Date.now()}`,
                conferenceSolutionKey: { type: 'hangoutsMeet' }
              }
            }
          }

          try {
            const r = await fetch(
              'https://www.googleapis.com/calendar/v3/calendars/primary/events?conferenceDataVersion=1&sendUpdates=all',
              {
                method: 'POST',
                headers: {
                  Authorization: `Bearer ${access_token}`,
                  'Content-Type': 'application/json'
                },
                body: JSON.stringify(datos)
              }
            )

            const evento = await r.json()
            if (!r.ok) {
              throw new Error(evento.error?.message || 'Error al agendar en Google Calendar.')
            }

            let persistenciaMensaje = ''
            try {
              await crearEntrevistaApi({
                solicitudId: solicitudInicial?.id || null,
                postulacionId: candidatoInicial?.postulacionId || null,
                candidatoNombre: nombre.trim(),
                candidatoCorreo: correo.trim(),
                evaluadorNombre: 'Psicólogo Laboral AquaChile',
                evaluadorCorreo: 'evaluador@aquachile.cl',
                cargo: cargo.trim() || 'Evaluación Psicolaboral',
                fechaHora: inicio.toISOString(),
                duracionMinutos: 30,
                proveedor: 'google_calendar',
                eventoExternoId: evento.id || '',
                htmlLink: evento.htmlLink || '',
                meetUrl: evento.hangoutLink || '',
                participantes: [correo.trim(), 'evaluador@aquachile.cl'],
                enviarCorreo: false
              })
            } catch (error) {
              persistenciaMensaje = ` La reserva externa se creó, pero no pudo persistirse en el sistema: ${error.message}`
            }

            setResultado({
              mensaje: `¡Entrevista agendada exitosamente en Google Calendar y Google Meet!${persistenciaMensaje}`,
              evento,
              exito: true
            })

            if (onAgendadoExito) {
              onAgendadoExito({
                fecha: inicio.toISOString().split('T')[0],
                fechaHoraIso: inicio.toISOString(),
                nombre,
                correo,
                cargo,
                evento
              })
            }
          } catch (error) {
            setResultado({
              mensaje: error.message || 'Error de comunicación con Google Calendar.',
              exito: false
            })
          } finally {
            setProcesando(false)
          }
        },
        error_callback: () => {
          setProcesando(false)
          setResultado({
            mensaje: 'Acceso o permisos denegados por Google (ventana cerrada o autorización rechazada).',
            exito: false
          })
        }
      })
      .requestAccessToken()
  }

  const completarAgendadoTeams = (inicio, evento) => {
    setResultado({
      mensaje: '¡Entrevista agendada exitosamente en Outlook Calendar y Microsoft Teams!',
      evento,
      exito: true,
      proveedor: 'teams'
    })

    void crearEntrevistaApi({
      solicitudId: solicitudInicial?.id || null,
      postulacionId: candidatoInicial?.postulacionId || null,
      candidatoNombre: nombre.trim(),
      candidatoCorreo: correo.trim(),
      evaluadorNombre: 'Psicólogo Laboral AquaChile',
      evaluadorCorreo: 'evaluador@aquachile.cl',
      cargo: cargo.trim() || 'Evaluación Psicolaboral',
      fechaHora: inicio.toISOString(),
      duracionMinutos: 30,
      proveedor: 'teams',
      eventoExternoId: evento.id || '',
      htmlLink: evento.htmlLink || '',
      meetUrl: evento.hangoutLink || '',
      participantes: [correo.trim(), 'evaluador@aquachile.cl'],
      enviarCorreo: false
    }).catch((error) => {
      setResultado({
        mensaje: `La reserva externa se creó, pero no pudo persistirse en el sistema: ${error.message}`,
        evento,
        exito: false,
        proveedor: 'teams'
      })
    })

    if (onAgendadoExito) {
      onAgendadoExito({
        fecha: inicio.toISOString().split('T')[0],
        fechaHoraIso: inicio.toISOString(),
        nombre,
        correo,
        cargo,
        evento
      })
    }
  }

  const agendarTeams = async () => {
    setResultado(null)
    setEmailEnviadoInfo(null)
    const inicio = validarFormulario()
    if (!inicio) return

    const fin = new Date(inicio.getTime() + 30 * 60 * 1000)
    const datos = { nombre: nombre.trim(), correo: correo.trim(), cargo: cargo.trim(), inicio, fin }

    // Sin Client ID de Azure: abre Teams prellenado y habilita el panel completo con enlace, copia y correo
    if (!getTeamsClientId()) {
      const enlaceTeams = urlNuevaReunionTeams(datos)
      window.open(enlaceTeams, '_blank', 'noopener,noreferrer')
      const evento = {
        id: `teams-${Date.now()}`,
        htmlLink: 'https://outlook.live.com/calendar/0/deeplink/compose?subject=' + encodeURIComponent(`Entrevista Psicolaboral - ${datos.nombre}`),
        hangoutLink: enlaceTeams
      }
      completarAgendadoTeams(inicio, evento)
      return
    }

    setProcesandoTeams(true)
    try {
      const evento = await crearReunionTeams(datos)
      completarAgendadoTeams(inicio, evento)
    } catch (error) {
      setResultado({
        mensaje: error.message || 'Error de comunicación con Microsoft Teams.',
        exito: false
      })
    } finally {
      setProcesandoTeams(false)
    }
  }

  const esTeams = resultado?.proveedor === 'teams'

  const contenido = (
    <div>
      <div className="alert alert-info py-2 px-3 small d-flex align-items-center gap-2 mb-3">
        <i className="bi bi-google text-primary fs-5"></i>
        <span>
          Crea automáticamente el evento en <strong>Google Calendar</strong> y genera una videollamada segura en <strong>Google Meet</strong> (30 min), o agenda con <strong>Microsoft Teams</strong>.
        </span>
      </div>

      <form onSubmit={agendar}>
        {candidatos.length > 0 && !candidatoInicial && (
          <div className="mb-3">
            <label htmlFor="selectorCandidatoCal" className="form-label small fw-semibold">
              Seleccionar Candidato Registrado (Opcional)
            </label>
            <select
              id="selectorCandidatoCal"
              className="form-select form-select-sm"
              onChange={handleSeleccionarCandidato}
              defaultValue=""
            >
              <option value="">-- Ingresar manualmente o elegir de la lista --</option>
              {candidatos.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.nombre} ({c.cargoPostula})
                </option>
              ))}
            </select>
          </div>
        )}

        <div className="mb-3">
          <label htmlFor="nombreEntrevista" className="form-label small fw-semibold">
            Nombre del Candidato / Postulante *
          </label>
          <input
            id="nombreEntrevista"
            name="nombre"
            className="form-control"
            placeholder="Ej: Matías Oyarzún"
            value={nombre}
            onChange={(e) => setNombre(e.target.value)}
            required
          />
        </div>

        <div className="mb-3">
          <label htmlFor="correoEntrevista" className="form-label small fw-semibold">
            Correo Electrónico del Candidato *
          </label>
          <input
            id="correoEntrevista"
            name="correo"
            type="email"
            className="form-control"
            placeholder="ejemplo@correo.cl"
            value={correo}
            onChange={(e) => setCorreo(e.target.value)}
            required
          />
          <div className="form-text small">
            Se enviará una invitación por correo con el enlace de la videollamada (Google Meet o Microsoft Teams).
          </div>
        </div>

        <div className="mb-3">
          <label htmlFor="cargoEntrevista" className="form-label small fw-semibold">
            Cargo a Evaluar
          </label>
          <input
            id="cargoEntrevista"
            name="cargo"
            className="form-control"
            placeholder="Ej: Jefe de Centro de Cultivo"
            value={cargo}
            onChange={(e) => setCargo(e.target.value)}
          />
        </div>

        <div className="mb-4">
          <label htmlFor="fechaEntrevista" className="form-label small fw-semibold">
            Fecha y Hora de la Entrevista *
          </label>
          <input
            id="fechaEntrevista"
            name="fecha"
            type="datetime-local"
            className="form-control"
            value={fechaHora}
            onChange={(e) => setFechaHora(e.target.value)}
            required
          />
        </div>

        <div className="d-flex flex-column gap-2">
          <button
            type="submit"
            className="btn btn-primary w-100 fw-semibold d-flex align-items-center justify-content-center gap-2 shadow-sm"
            disabled={procesando || procesandoTeams}
          >
            {procesando ? (
              <>
                <span className="spinner-border spinner-border-sm" role="status"></span>
                <span>Conectando con Google Calendar...</span>
              </>
            ) : (
              <>
                <i className="bi bi-calendar-plus-fill"></i>
                <span>Agendar con Google Calendar</span>
              </>
            )}
          </button>

          <div className="d-flex align-items-center gap-2 text-muted small">
            <hr className="flex-grow-1 my-1" />
            <span>o</span>
            <hr className="flex-grow-1 my-1" />
          </div>

          <button
            type="button"
            className="btn w-100 fw-semibold d-flex align-items-center justify-content-center gap-2 shadow-sm text-white"
            style={{ backgroundColor: '#5b5fc7', borderColor: '#5b5fc7' }}
            onClick={agendarTeams}
            disabled={procesando || procesandoTeams}
          >
            {procesandoTeams ? (
              <>
                <span className="spinner-border spinner-border-sm" role="status"></span>
                <span>Conectando con Microsoft Teams...</span>
              </>
            ) : (
              <>
                <i className="bi bi-camera-video-fill"></i>
                <span>Videollamada con Microsoft Teams</span>
              </>
            )}
          </button>
        </div>
      </form>

      {resultado && (
        <div
          className={`alert ${
            resultado.exito ? 'alert-success' : 'alert-warning'
          } mt-4 mb-0 small`}
          role="status"
        >
          <div className="d-flex align-items-center gap-2 fw-semibold mb-1">
            <i
              className={`bi ${
                resultado.exito ? 'bi-check-circle-fill text-success' : 'bi-exclamation-triangle-fill text-warning'
              }`}
            ></i>
            <span>{resultado.mensaje}</span>
          </div>

          {resultado.evento && (
            <div className="mt-3 pt-2 border-top d-flex flex-column gap-2">
              <a
                href={resultado.evento.htmlLink}
                target="_blank"
                rel="noreferrer"
                className="btn btn-sm btn-outline-primary d-inline-flex align-items-center gap-1.5"
              >
                <i className="bi bi-calendar-event"></i>
                <span>{esTeams ? 'Ver evento en Outlook Calendar' : 'Ver evento en Google Calendar'}</span>
              </a>

              {resultado.evento.hangoutLink && (
                <div className="d-flex align-items-center gap-2 flex-wrap">
                  <a
                    href={resultado.evento.hangoutLink}
                    target="_blank"
                    rel="noreferrer"
                    className="btn btn-sm btn-success d-inline-flex align-items-center gap-1.5 text-white fw-semibold"
                  >
                    <i className="bi bi-camera-video-fill"></i>
                    <span>{esTeams ? 'Entrar a Microsoft Teams' : 'Entrar a Google Meet'}</span>
                  </a>
                  <button
                    type="button"
                    className="btn btn-sm btn-light border"
                    onClick={() => {
                      navigator.clipboard.writeText(resultado.evento.hangoutLink)
                      alert(`Enlace de ${esTeams ? 'Microsoft Teams' : 'Google Meet'} copiado al portapapeles`)
                    }}
                  >
                    <i className="bi bi-clipboard me-1"></i>Copiar enlace
                  </button>
                </div>
              )}

              <div className="pt-2 border-top d-flex align-items-center flex-wrap gap-2">
                <button
                  type="button"
                  className="btn btn-sm btn-outline-dark d-inline-flex align-items-center gap-1.5"
                  onClick={handleEnviarEmailResend}
                  disabled={enviandoEmail}
                >
                  <i className="bi bi-envelope-at-fill text-primary"></i>
                  <span>{enviandoEmail ? 'Enviando con Resend...' : 'Enviar citación por correo (Resend)'}</span>
                </button>
                {emailEnviadoInfo && (
                  <span className="text-success small fw-semibold">
                    <i className="bi bi-check-circle me-1"></i>
                    {emailEnviadoInfo}
                  </span>
                )}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  )

  if (!esModal) {
    return (
      <div className="card border-0 shadow-sm mx-auto agenda-entrevista-card" style={{ maxWidth: 560 }}>
        <div className="card-header bg-dark text-white p-3 d-flex align-items-center gap-2">
          <i className="bi bi-calendar2-week-fill text-info fs-5"></i>
          <h5 className="card-title fw-bold mb-0 text-white">Agendar Entrevista Psicolaboral</h5>
        </div>
        <div className="card-body p-4">{contenido}</div>
      </div>
    )
  }

  if (!mostrar) return null

  return (
    <div className="modal show d-block" tabIndex="-1" style={{ backgroundColor: 'rgba(0,0,0,0.5)' }}>
      <div className="modal-dialog modal-dialog-centered modal-dialog-scrollable">
        <div className="modal-content border-0 shadow">
          <div className="modal-header bg-dark text-white">
            <div className="d-flex align-items-center gap-2">
              <i className="bi bi-calendar2-week-fill text-info fs-5"></i>
              <h5 className="modal-title fw-bold text-white mb-0">Agendar Entrevista (Google Meet / Teams)</h5>
            </div>
            <button
              type="button"
              className="btn-close btn-close-white"
              aria-label="Cerrar"
              onClick={onCerrar}
            ></button>
          </div>
          <div className="modal-body p-4">{contenido}</div>
          <div className="modal-footer bg-light">
            <button type="button" className="btn btn-secondary btn-sm" onClick={onCerrar}>
              Cerrar
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}
