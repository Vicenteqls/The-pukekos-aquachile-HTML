import { render, screen, fireEvent } from '@testing-library/react'
import { describe, it, expect, vi } from 'vitest'
import { MemoryRouter } from 'react-router-dom'
import AppNavbar from './AppNavbar'
import * as PsicolaboralContext from '../context/PsicolaboralContext'

describe('Componente AppNavbar (Navegación React Router y Sesión)', () => {
  const mockUsuario = {
    nombre: 'Camila Rojas',
    rol: 'Analista de Reclutamiento',
    correo: 'analista@aquachile.cl'
  }

  const mockSolicitudes = [
    { id: 101, estado: 'Pendiente' },
    { id: 102, estado: 'Finalizada' }
  ]

  const renderNavbar = (usuario = mockUsuario, logoutMock = vi.fn()) => {
    vi.spyOn(PsicolaboralContext, 'usePsicolaboral').mockReturnValue({
      usuario,
      logout: logoutMock,
      solicitudes: mockSolicitudes
    })

    return render(
      <MemoryRouter>
        <AppNavbar />
      </MemoryRouter>
    )
  }

  it('no renderiza nada si no hay usuario autenticado', () => {
    const { container } = renderNavbar(null)
    expect(container).toBeEmptyDOMElement()
  })

  it('muestra la marca AquaChile y los enlaces de navegación', () => {
    renderNavbar()

    expect(screen.getByText('AquaChile')).toBeInTheDocument()
    expect(screen.getByRole('link', { name: /resumen/i })).toBeInTheDocument()
    expect(screen.getByRole('link', { name: /candidatos/i })).toBeInTheDocument()
    expect(screen.getByRole('link', { name: /solicitudes/i })).toBeInTheDocument()
  })

  it('muestra el nombre y rol del usuario conectado', () => {
    renderNavbar()

    expect(screen.getByText('Camila Rojas')).toBeInTheDocument()
    expect(screen.getByText('Analista de Reclutamiento')).toBeInTheDocument()
  })

  it('muestra el contador de solicitudes pendientes en el enlace de Solicitudes', () => {
    renderNavbar()

    expect(screen.getByTitle(/1 solicitudes pendientes/i)).toBeInTheDocument()
  })

  it('llama a la función logout al presionar "Cerrar sesión"', () => {
    const logoutMock = vi.fn()
    renderNavbar(mockUsuario, logoutMock)

    const btnLogout = screen.getByRole('button', { name: /cerrar sesión/i })
    fireEvent.click(btnLogout)

    expect(logoutMock).toHaveBeenCalledTimes(1)
  })
})
