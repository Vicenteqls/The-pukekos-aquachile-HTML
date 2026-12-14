import { describe, it, expect, vi } from 'vitest'
import { render, screen, fireEvent } from '@testing-library/react'
import AppNavbar from '../components/AppNavbar'

describe('AppNavbar Component', () => {
  const USUARIO_MOCK = {
    nombre: 'Valeria Morales',
    rol: 'Analista de Reclutamiento',
    correo: 'valeria.morales@aquachile.cl'
  }

  it('muestra el nombre y rol del usuario logueado', () => {
    render(<AppNavbar usuario={USUARIO_MOCK} onLogout={vi.fn()} />)

    expect(screen.getByText('AquaChile')).toBeInTheDocument()
    expect(screen.getByText('Valeria Morales')).toBeInTheDocument()
    expect(screen.getByText('Analista de Reclutamiento')).toBeInTheDocument()
  })

  it('permite accionar el botón de cerrar sesión', () => {
    const handleLogout = vi.fn()
    render(<AppNavbar usuario={USUARIO_MOCK} onLogout={handleLogout} />)

    const btnLogout = screen.getByRole('button', { name: /cerrar sesión/i })
    expect(btnLogout).toHaveClass('btn-nowrap')

    fireEvent.click(btnLogout)
    expect(handleLogout).toHaveBeenCalledTimes(1)
  })
})
