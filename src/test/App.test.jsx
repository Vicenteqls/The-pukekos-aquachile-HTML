import { describe, it, expect, vi, beforeEach } from 'vitest'
import { render, screen, fireEvent, waitFor } from '@testing-library/react'
import App from '../App'
import * as api from '../services/api'

describe('App Top-Level Integration', () => {
  beforeEach(() => {
    sessionStorage.clear()
    vi.spyOn(api, 'obtenerOfertasApi').mockResolvedValue([])
    vi.spyOn(api, 'obtenerDatosIniciales').mockResolvedValue({
      candidatos: [],
      solicitudes: [],
      conectadoBd: true
    })
  })

  it('muestra el Portal de Empleos por defecto para usuarios anónimos sin login', async () => {
    render(<App />)

    expect(screen.getByText(/Desarrolla tu carrera en AquaChile/i)).toBeInTheDocument()
    expect(screen.getByRole('button', { name: /acceso a rol e inicio de sesión/i })).toBeInTheDocument()
    await waitFor(() => {
      expect(api.obtenerOfertasApi).toHaveBeenCalled()
    })
  })

  it('permite alternar entre el portal público y la pantalla de login de la intranet', async () => {
    render(<App />)

    const btnIntranet = screen.getByRole('button', { name: /acceso a rol e inicio de sesión/i })
    fireEvent.click(btnIntranet)

    expect(screen.getByText('1. Elige tu rol')).toBeInTheDocument()

    const btnVolver = screen.getByRole('button', { name: /volver al portal de empleos/i })
    fireEvent.click(btnVolver)

    expect(screen.getByText(/Desarrolla tu carrera en AquaChile/i)).toBeInTheDocument()
    await waitFor(() => {
      expect(api.obtenerOfertasApi).toHaveBeenCalled()
    })
  })

  it('inicia sesión y permite cerrar sesión para volver al portal', async () => {
    render(<App />)

    fireEvent.click(screen.getByRole('button', { name: /acceso a rol e inicio de sesión/i }))

    fireEvent.click(screen.getByRole('button', { name: /autocompletar/i }))

    fireEvent.click(screen.getByRole('button', { name: /iniciar sesión/i }))

    await waitFor(() => {
      expect(screen.getByText(/Dashboard de Evaluación Psicolaboral/i)).toBeInTheDocument()
    })

    const btnLogout = screen.getByRole('button', { name: /cerrar sesión/i })
    fireEvent.click(btnLogout)

    await waitFor(() => {
      expect(screen.getByText(/Desarrolla tu carrera en AquaChile/i)).toBeInTheDocument()
    })
    await waitFor(() => {
      expect(api.obtenerOfertasApi).toHaveBeenCalled()
    })
  })

  it('usa la etiqueta de acceso acordada al volver desde la vista previa del portal', async () => {
    render(<App />)

    fireEvent.click(screen.getByRole('button', { name: /acceso a rol e inicio de sesión/i }))
    fireEvent.click(screen.getByRole('button', { name: /autocompletar/i }))
    fireEvent.click(screen.getByRole('button', { name: /iniciar sesión/i }))
    await screen.findByText(/Dashboard de Evaluación Psicolaboral/i)

    fireEvent.click(screen.getByRole('button', { name: /portal de empleos/i }))

    const botonesAcceso = screen.getAllByRole('button', {
      name: /acceso a rol e inicio de sesión/i
    })
    expect(botonesAcceso).toHaveLength(1)
    fireEvent.click(botonesAcceso[0])

    expect(await screen.findByText(/Dashboard de Evaluación Psicolaboral/i)).toBeInTheDocument()
  })

  it('maneja JSON inválido en sessionStorage al leer la sesión', async () => {
    sessionStorage.setItem('vcm_usuario_activo', '{invalido')
    render(<App />)
    expect(screen.getByText(/Desarrolla tu carrera en AquaChile/i)).toBeInTheDocument()
    await waitFor(() => {
      expect(api.obtenerOfertasApi).toHaveBeenCalled()
    })
  })
})
