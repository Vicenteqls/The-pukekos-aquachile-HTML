import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'

vi.mock('@azure/msal-browser', () => ({
  PublicClientApplication: class {
    async initialize() {}
    async loginPopup() {
      if (globalThis.__teamsLoginReject) {
        throw new Error('Usuario canceló')
      }
      return {
        account: { homeAccountId: 'test-account' },
        accessToken: 'graph-test-token'
      }
    }
    setActiveAccount() {}
  }
}))

import {
  getTeamsClientId,
  urlNuevaReunionTeams,
  crearReunionTeams
} from '../services/teams'

describe('Servicio Microsoft Teams', () => {
  beforeEach(() => {
    vi.restoreAllMocks()
  })

  afterEach(() => {
    delete global.fetch
  })

  it('genera una URL de reunión prellenada sin secretos', () => {
    const inicio = new Date('2026-12-20T10:00:00Z')
    const fin = new Date('2026-12-20T10:30:00Z')
    const url = urlNuevaReunionTeams({
      nombre: 'Mariana Almonacid',
      correo: 'mariana@demo.cl',
      cargo: 'Supervisor(a) de Calidad',
      inicio,
      fin
    })

    expect(url).toContain('https://teams.microsoft.com/l/meeting/new')
    expect(url).toContain('mariana%40demo.cl')
  })

  it('rechaza creación real si falta el Client ID', async () => {
    await expect(crearReunionTeams({
      nombre: 'Mariana',
      correo: 'mariana@demo.cl',
      cargo: 'Calidad',
      inicio: new Date(),
      fin: new Date()
    })).rejects.toThrow(/Falta VITE_MS_CLIENT_ID/)
  })

  it('getTeamsClientId devuelve un valor vacío por defecto', () => {
    expect(getTeamsClientId()).toBe('')
  })

  it('crea una reserva real mediante Microsoft Graph cuando hay Client ID', async () => {
    vi.stubEnv('VITE_MS_CLIENT_ID', 'client-test')
    global.fetch = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => ({
        id: 'graph-event-1',
        webLink: 'https://outlook.office.com/event/1',
        onlineMeeting: { joinUrl: 'https://teams.microsoft.com/l/meetup/test' }
      })
    })

    const evento = await crearReunionTeams({
      nombre: 'Mariana',
      correo: 'mariana@demo.cl',
      cargo: 'Calidad',
      inicio: new Date('2026-12-20T10:00:00Z'),
      fin: new Date('2026-12-20T10:30:00Z')
    })

    expect(evento.id).toBe('graph-event-1')
    expect(evento.hangoutLink).toContain('teams.microsoft.com')
  })

  it('gestiona errores de Microsoft Graph', async () => {
    vi.stubEnv('VITE_MS_CLIENT_ID', 'client-test')
    global.fetch = vi.fn().mockResolvedValue({
      ok: false,
      json: async () => ({ error: { message: 'Permiso insuficiente' } })
    })

    await expect(crearReunionTeams({
      nombre: 'Mariana',
      correo: 'mariana@demo.cl',
      cargo: 'Calidad',
      inicio: new Date(),
      fin: new Date()
    })).rejects.toThrow(/Permiso insuficiente/)
  })

  it('gestiona autorización OAuth denegada por Microsoft', async () => {
    vi.stubEnv('VITE_MS_CLIENT_ID', 'client-test')
    globalThis.__teamsLoginReject = true

    await expect(crearReunionTeams({
      nombre: 'Mariana',
      correo: 'mariana@demo.cl',
      cargo: 'Calidad',
      inicio: new Date(),
      fin: new Date()
    })).rejects.toThrow(/Acceso o permisos denegados por Microsoft/)

    globalThis.__teamsLoginReject = false
  })
})
