import { PublicClientApplication } from '@azure/msal-browser'

const GRAPH_EVENTS_URL = 'https://graph.microsoft.com/v1.0/me/events'
const SCOPES = ['Calendars.ReadWrite']

let msalInstance = null

export const getTeamsClientId = () => import.meta.env.VITE_MS_CLIENT_ID || ''

async function getMsal(clientId) {
  if (!msalInstance) {
    msalInstance = new PublicClientApplication({
      auth: {
        clientId,
        authority: 'https://login.microsoftonline.com/common',
        redirectUri: window.location.origin
      },
      cache: { cacheLocation: 'sessionStorage' }
    })
    await msalInstance.initialize()
  }
  return msalInstance
}

/**
 * Crea un evento en Outlook Calendar con reunión de Microsoft Teams
 * (Microsoft Graph). Devuelve un objeto normalizado:
 * { id, htmlLink, hangoutLink } donde hangoutLink es el joinUrl de Teams.
 */
export async function crearReunionTeams({ nombre, correo, cargo, inicio, fin }) {
  const clientId = getTeamsClientId()
  if (!clientId) throw new Error('Falta VITE_MS_CLIENT_ID para conectar con Microsoft.')

  const msal = await getMsal(clientId)
  let token
  try {
    const auth = await msal.loginPopup({ scopes: SCOPES, prompt: 'select_account' })
    msal.setActiveAccount(auth.account)
    token = auth.accessToken
  } catch (err) {
    const e = new Error(
      'Acceso o permisos denegados por Microsoft (ventana cerrada o autorización rechazada).'
    )
    e.cause = err
    e.tipo = 'oauth'
    throw e
  }

  const datos = {
    subject: `Entrevista Psicolaboral - ${nombre}`,
    body: {
      contentType: 'text',
      content: `Entrevista técnica y de evaluación psicolaboral para AquaChile.\nCargo: ${cargo || 'Proceso de Selección'}\nPostulante: ${nombre}\nCorreo: ${correo}`
    },
    start: { dateTime: inicio.toISOString(), timeZone: 'UTC' },
    end: { dateTime: fin.toISOString(), timeZone: 'UTC' },
    attendees: [{ emailAddress: { address: correo, name: nombre }, type: 'required' }],
    isOnlineMeeting: true,
    onlineMeetingProvider: 'teamsForBusiness'
  }

  const r = await fetch(GRAPH_EVENTS_URL, {
    method: 'POST',
    headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
    body: JSON.stringify(datos)
  })
  const evento = await r.json()
  if (!r.ok) {
    throw new Error(evento.error?.message || 'Error al agendar en Microsoft Teams.')
  }

  return {
    id: evento.id,
    htmlLink: evento.webLink,
    hangoutLink: evento.onlineMeeting?.joinUrl || ''
  }
}

/**
 * Respaldo sin configuración: abre el formulario "Nueva reunión" de Teams
 * con los datos prellenados (el usuario solo debe pulsar Guardar).
 */
export function urlNuevaReunionTeams({ nombre, correo, cargo, inicio, fin }) {
  const params = new URLSearchParams({
    subject: `Entrevista Psicolaboral - ${nombre}`,
    startTime: inicio.toISOString(),
    endTime: fin.toISOString(),
    attendees: correo,
    content: `Entrevista psicolaboral para AquaChile. Cargo: ${cargo || 'Proceso de Selección'}`
  })
  return `https://teams.microsoft.com/l/meeting/new?${params.toString().replace(/\+/g, '%20')}`
}
