import { describe, it, expect, vi } from 'vitest'
import { render, screen, fireEvent, waitFor } from '@testing-library/react'
import LoginPage from '../pages/LoginPage'

describe('LoginPage Component', () => {
  it('permite seleccionar roles y autocompletar credenciales de prueba', async () => {
    const handleLogin = vi.fn()
    render(<LoginPage onLogin={handleLogin} />)

    expect(screen.getByText('1. Elige tu rol')).toBeInTheDocument()
    expect(screen.getByText('2. Ingresa tus credenciales')).toBeInTheDocument()

    const btnEvaluador = screen.getByRole('radio', { name: /profesional evaluador/i })
    fireEvent.click(btnEvaluador)

    const btnAutocompletar = screen.getByRole('button', { name: /autocompletar/i })
    fireEvent.click(btnAutocompletar)

    const btnSubmit = screen.getByRole('button', { name: /iniciar sesión/i })
    fireEvent.click(btnSubmit)

    await waitFor(() => {
      expect(handleLogin).toHaveBeenCalledWith(
        expect.objectContaining({
          rol: 'Profesional Evaluador'
        })
      )
    })
  })

  it('muestra mensaje de error si las credenciales son incorrectas', async () => {
    render(<LoginPage onLogin={vi.fn()} />)

    const inputCorreo = screen.getByLabelText(/^correo$/i)
    const inputClave = screen.getByLabelText(/^contraseña$/i)
    const btnSubmit = screen.getByRole('button', { name: /iniciar sesión/i })

    fireEvent.change(inputCorreo, { target: { value: 'erroneo@demo.cl' } })
    fireEvent.change(inputClave, { target: { value: 'clavefalsa' } })
    fireEvent.click(btnSubmit)

    await waitFor(() => {
      expect(screen.getByText(/credenciales incorrectas/i)).toBeInTheDocument()
    })
  })

  it('permite alternar visibilidad de contraseña y autenticar exitosamente via loginApi', async () => {
    const handleLogin = vi.fn()
    const api = await import('../services/api')
    vi.spyOn(api, 'loginApi').mockResolvedValue({
      usuario: { id: 1, nombre: 'Vicente Admin', rol: 'Analista de Reclutamiento' },
      token: 'jwt_mock_token'
    })

    render(<LoginPage onLogin={handleLogin} />)

    const btnVerClave = screen.getByRole('button', { name: /mostrar contraseña/i })
    fireEvent.click(btnVerClave)
    expect(screen.getByRole('button', { name: /ocultar contraseña/i })).toBeInTheDocument()

    fireEvent.click(screen.getByRole('button', { name: /autocompletar/i }))
    fireEvent.click(screen.getByRole('button', { name: /iniciar sesión/i }))

    await waitFor(() => {
      expect(handleLogin).toHaveBeenCalledWith(expect.objectContaining({
        nombre: 'Vicente Admin',
        token: 'jwt_mock_token'
      }))
    })
  })
})
