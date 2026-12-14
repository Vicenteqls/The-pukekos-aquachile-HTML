import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import { render, screen, fireEvent, waitFor } from '@testing-library/react'
import AgendarEntrevistaModal from '../components/AgendarEntrevistaModal'
import * as teams from '../services/teams'

vi.mock('../services/teams', async (orig) => {
  const real = await orig()
  return { ...real, crearReunionTeams: vi.fn(), getTeamsClientId: vi.fn(() => '') }
})

describe('AgendarEntrevistaModal Component (Google Calendar & Meet)', () => {
  const candidatoMock = {
    id: 1,
    nombre: 'Matías Oyarzún',
    correo: 'matias@aquachile.cl',
    cargoPostula: 'Jefe de Centro'
  }

  beforeEach(() => {
    vi.restoreAllMocks()
  })

  afterEach(() => {
    delete window.google
  })

  it('renderiza el formulario con los datos preseleccionados del candidato', () => {
    render(
      <AgendarEntrevistaModal
        mostrar={true}
        onCerrar={vi.fn()}
        candidatoInicial={candidatoMock}
        esModal={true}
      />
    )

    expect(screen.getByText(/Agendar Entrevista \(Google Meet \/ Teams\)/i)).toBeInTheDocument()
    expect(screen.getByDisplayValue('Matías Oyarzún')).toBeInTheDocument()
    expect(screen.getByDisplayValue('matias@aquachile.cl')).toBeInTheDocument()
    expect(screen.getByDisplayValue('Jefe de Centro')).toBeInTheDocument()
  })

  it('valida que la fecha seleccionada sea a futuro', () => {
    render(
      <AgendarEntrevistaModal
        mostrar={true}
        onCerrar={vi.fn()}
        candidatoInicial={candidatoMock}
      />
    )

    const inputFecha = screen.getByLabelText(/fecha y hora/i)
    fireEvent.change(inputFecha, { target: { value: '2020-01-01T10:00' } })

    const btnSubmit = screen.getByRole('button', { name: /agendar con google calendar/i })
    fireEvent.click(btnSubmit)

    expect(screen.getByText(/selecciona una fecha y hora futura/i)).toBeInTheDocument()
  })

  it('muestra aviso si la biblioteca de Google no está disponible', () => {
    render(
      <AgendarEntrevistaModal
        mostrar={true}
        onCerrar={vi.fn()}
        candidatoInicial={candidatoMock}
      />
    )

    const btnSubmit = screen.getByRole('button', { name: /agendar con google calendar/i })
    fireEvent.click(btnSubmit)

    expect(
      screen.getByText(/la biblioteca de google identity services no está disponible/i)
    ).toBeInTheDocument()
  })

  it('agenda exitosamente en Google Calendar y genera videollamada Google Meet', async () => {
    const mockRequestAccessToken = vi.fn()
    const mockInitTokenClient = vi.fn(({ callback }) => {
      return {
        requestAccessToken: () => {
          mockRequestAccessToken()
          callback({ access_token: 'fake_access_token_123' })
        }
      }
    })

    window.google = {
      accounts: {
        oauth2: {
          initTokenClient: mockInitTokenClient
        }
      }
    }

    global.fetch = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => ({
        id: 'ev-123',
        htmlLink: 'https://calendar.google.com/event?id=123',
        hangoutLink: 'https://meet.google.com/abc-defg-hij'
      })
    })

    const handleAgendadoExito = vi.fn()

    render(
      <AgendarEntrevistaModal
        mostrar={true}
        onCerrar={vi.fn()}
        candidatoInicial={candidatoMock}
        onAgendadoExito={handleAgendadoExito}
      />
    )

    const btnSubmit = screen.getByRole('button', { name: /agendar con google calendar/i })
    fireEvent.click(btnSubmit)

    await waitFor(() => {
      expect(mockInitTokenClient).toHaveBeenCalled()
      expect(mockRequestAccessToken).toHaveBeenCalled()
      expect(screen.getByText(/¡Entrevista agendada exitosamente/i)).toBeInTheDocument()
      expect(screen.getByText(/Ver evento en Google Calendar/i)).toBeInTheDocument()
      expect(screen.getByText(/Entrar a Google Meet/i)).toBeInTheDocument()
      expect(handleAgendadoExito).toHaveBeenCalled()
    })
  })

  it('maneja el aviso cuando Google OAuth devuelve error o es cancelado', async () => {
    let capturedErrorCallback
    const mockInitTokenClient = vi.fn(({ error_callback }) => {
      capturedErrorCallback = error_callback
      return {
        requestAccessToken: () => {
          capturedErrorCallback()
        }
      }
    })

    window.google = {
      accounts: {
        oauth2: {
          initTokenClient: mockInitTokenClient
        }
      }
    }

    render(
      <AgendarEntrevistaModal
        mostrar={true}
        onCerrar={vi.fn()}
        candidatoInicial={candidatoMock}
      />
    )

    const btnSubmit = screen.getByRole('button', { name: /agendar con google calendar/i })
    fireEvent.click(btnSubmit)

    await waitFor(() => {
      expect(screen.getByText(/Acceso o permisos denegados por Google/i)).toBeInTheDocument()
    })
  })

  it('maneja error cuando la API de Google Calendar responde con error', async () => {
    window.google = {
      accounts: {
        oauth2: {
          initTokenClient: ({ callback }) => ({
            requestAccessToken: () => callback({ access_token: 'fake_token' })
          })
        }
      }
    }

    global.fetch = vi.fn().mockResolvedValue({
      ok: false,
      json: async () => ({
        error: {
          message: 'Error de prueba en Calendar API'
        }
      })
    })

    render(
      <AgendarEntrevistaModal
        mostrar={true}
        onCerrar={vi.fn()}
        candidatoInicial={candidatoMock}
      />
    )

    const btnSubmit = screen.getByRole('button', { name: /agendar con google calendar/i })
    fireEvent.click(btnSubmit)

    await waitFor(() => {
      expect(screen.getByText(/Error de prueba en Calendar API/i)).toBeInTheDocument()
    })
  })

  it('permite copiar el enlace de Google Meet y renderiza en modo no modal', async () => {
    Object.assign(navigator, {
      clipboard: {
        writeText: vi.fn().mockResolvedValue(true)
      }
    })
    vi.spyOn(window, 'alert').mockImplementation(() => {})

    window.google = {
      accounts: {
        oauth2: {
          initTokenClient: ({ callback }) => ({
            requestAccessToken: () => callback({ access_token: 'fake_token' })
          })
        }
      }
    }

    global.fetch = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => ({
        id: 'ev-999',
        htmlLink: 'https://calendar.google.com/event?id=999',
        hangoutLink: 'https://meet.google.com/xyz-uvwx-rst'
      })
    })

    render(
      <AgendarEntrevistaModal
        esModal={false}
        candidatoInicial={candidatoMock}
      />
    )

    expect(screen.getByText('Agendar Entrevista Psicolaboral')).toBeInTheDocument()

    const btnSubmit = screen.getByRole('button', { name: /agendar con google calendar/i })
    fireEvent.click(btnSubmit)

    await waitFor(() => {
      expect(screen.getByRole('button', { name: /copiar enlace/i })).toBeInTheDocument()
    })

    fireEvent.click(screen.getByRole('button', { name: /copiar enlace/i }))
    expect(navigator.clipboard.writeText).toHaveBeenCalledWith('https://meet.google.com/xyz-uvwx-rst')
  })

  it('permite seleccionar candidato desde selector y valida campos obligatorios', () => {
    const listaCandidatos = [
      { id: 10, nombre: 'Javiera Cárdenas', correo: 'j.cardenas@aquachile.cl', cargoPostula: 'Supervisora' }
    ]

    render(
      <AgendarEntrevistaModal
        esModal={true}
        mostrar={true}
        onCerrar={vi.fn()}
        candidatos={listaCandidatos}
      />
    )

    const selectCandidato = screen.getByLabelText(/seleccionar candidato registrado/i)
    fireEvent.change(selectCandidato, { target: { value: '10' } })

    expect(screen.getByDisplayValue('Javiera Cárdenas')).toBeInTheDocument()
    expect(screen.getByDisplayValue('j.cardenas@aquachile.cl')).toBeInTheDocument()

    const form = screen.getByRole('button', { name: /agendar con google calendar/i }).closest('form')
    const inputNombre = screen.getByPlaceholderText(/ej: matías oyarzún/i)
    fireEvent.change(inputNombre, { target: { value: '' } })
    fireEvent.submit(form)

    expect(screen.getByText(/debe ingresar nombre y correo del candidato/i)).toBeInTheDocument()
  })

  it('permite enviar citación por correo vía Resend tras agendar la sala Meet', async () => {
    window.google = {
      accounts: {
        oauth2: {
          initTokenClient: ({ callback }) => ({
            requestAccessToken: () => callback({ access_token: 'fake_token' })
          })
        }
      }
    }

    global.fetch = vi.fn().mockImplementation((url) => {
      if (url.includes('calendar.googleapis.com')) {
        return Promise.resolve({
          ok: true,
          json: async () => ({
            id: 'ev-resend',
            htmlLink: 'https://calendar.google.com',
            hangoutLink: 'https://meet.google.com/resend-test'
          })
        })
      }
      return Promise.resolve({
        ok: true,
        json: async () => ({ mensaje: 'Notificación de entrevista procesada exitosamente.' })
      })
    })

    render(
      <AgendarEntrevistaModal
        esModal={true}
        mostrar={true}
        candidatoInicial={candidatoMock}
        onCerrar={vi.fn()}
      />
    )

    fireEvent.click(screen.getByRole('button', { name: /agendar con google calendar/i }))

    await waitFor(() => {
      expect(screen.getByRole('button', { name: /enviar citación por correo \(resend\)/i })).toBeInTheDocument()
    })

    fireEvent.click(screen.getByRole('button', { name: /enviar citación por correo \(resend\)/i }))

    await waitFor(() => {
      expect(screen.getByText(/Notificación de entrevista procesada exitosamente/i)).toBeInTheDocument()
    })
  })
  describe('Microsoft Teams', () => {
    it('muestra el botón de videollamada con Microsoft Teams', () => {
      render(<AgendarEntrevistaModal mostrar={true} onCerrar={vi.fn()} candidatoInicial={candidatoMock} />)
      expect(screen.getByRole('button', { name: /videollamada con microsoft teams/i })).toBeInTheDocument()
    })

    it('valida fecha futura antes de crear la reunión de Teams', () => {
      render(<AgendarEntrevistaModal mostrar={true} onCerrar={vi.fn()} candidatoInicial={candidatoMock} />)
      fireEvent.change(screen.getByLabelText(/fecha y hora/i), { target: { value: '2020-01-01T10:00' } })
      fireEvent.click(screen.getByRole('button', { name: /videollamada con microsoft teams/i }))
      expect(screen.getByText(/selecciona una fecha y hora futura/i)).toBeInTheDocument()
    })

    it('sin Client ID abre Teams con la reunión prellenada y muestra opciones completas', () => {
      teams.getTeamsClientId.mockReturnValue('')
      const abrir = vi.spyOn(window, 'open').mockImplementation(() => null)
      const exito = vi.fn()
      render(
        <AgendarEntrevistaModal
          mostrar={true}
          onCerrar={vi.fn()}
          candidatoInicial={candidatoMock}
          onAgendadoExito={exito}
        />
      )
      fireEvent.click(screen.getByRole('button', { name: /videollamada con microsoft teams/i }))
      expect(abrir).toHaveBeenCalledTimes(1)
      expect(abrir.mock.calls[0][0]).toMatch(/^https:\/\/teams\.microsoft\.com\/l\/meeting\/new\?/)
      expect(screen.getByText(/¡Entrevista agendada exitosamente en Outlook Calendar y Microsoft Teams!/i)).toBeInTheDocument()
      expect(screen.getByText(/Ver evento en Outlook Calendar/i)).toBeInTheDocument()
      expect(screen.getByText(/Entrar a Microsoft Teams/i)).toBeInTheDocument()
      expect(screen.getByRole('button', { name: /copiar enlace/i })).toBeInTheDocument()
      expect(screen.getByRole('button', { name: /enviar citación por correo \(resend\)/i })).toBeInTheDocument()
      expect(exito).toHaveBeenCalled()
    })

    it('con Client ID agenda vía Microsoft Graph y muestra el enlace de Teams', async () => {
      teams.getTeamsClientId.mockReturnValue('client-id-demo')
      teams.crearReunionTeams.mockResolvedValue({
        id: 'ev-teams',
        htmlLink: 'https://outlook.office.com/calendar/item/1',
        hangoutLink: 'https://teams.microsoft.com/l/meetup-join/abc'
      })
      const exito = vi.fn()
      render(
        <AgendarEntrevistaModal
          mostrar={true}
          onCerrar={vi.fn()}
          candidatoInicial={candidatoMock}
          onAgendadoExito={exito}
        />
      )
      fireEvent.click(screen.getByRole('button', { name: /videollamada con microsoft teams/i }))
      await waitFor(() => {
        expect(screen.getByText(/Entrar a Microsoft Teams/i)).toBeInTheDocument()
        expect(screen.getByText(/Ver evento en Outlook Calendar/i)).toBeInTheDocument()
        expect(exito).toHaveBeenCalled()
      })
    })

    it('muestra el error cuando Microsoft rechaza el acceso', async () => {
      teams.getTeamsClientId.mockReturnValue('client-id-demo')
      teams.crearReunionTeams.mockRejectedValue(new Error('Acceso o permisos denegados por Microsoft'))
      render(<AgendarEntrevistaModal mostrar={true} onCerrar={vi.fn()} candidatoInicial={candidatoMock} />)
      fireEvent.click(screen.getByRole('button', { name: /videollamada con microsoft teams/i }))
      await waitFor(() => {
        expect(screen.getByText(/Acceso o permisos denegados por Microsoft/i)).toBeInTheDocument()
      })
    })
  })
})
