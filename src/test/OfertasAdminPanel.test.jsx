import { describe, it, expect, vi, beforeEach } from 'vitest'
import { render, screen, fireEvent, waitFor } from '@testing-library/react'
import OfertasAdminPanel from '../components/OfertasAdminPanel'
import * as api from '../services/api'

const mockOfertasAdmin = [
  {
    id: 1,
    cargo: 'Supervisor(a) de Planta',
    categoriaFamilia: 'Planta de Procesos',
    ubicacion: 'Quellón, Chiloé',
    modalidad: 'Presencial',
    cupos: 1,
    totalPostulaciones: 3,
    rangoSalarial: '$1.300.000',
    descripcion: 'Supervisar líneas de proceso.',
    estado: 'Publicada'
  }
]

describe('OfertasAdminPanel Component', () => {
  beforeEach(() => {
    vi.spyOn(api, 'obtenerOfertasApi').mockResolvedValue(mockOfertasAdmin)
    vi.spyOn(api, 'crearOfertaApi').mockResolvedValue({ id: 2, cargo: 'Nuevo Cargo' })
    vi.spyOn(api, 'cambiarEstadoOfertaApi').mockResolvedValue({ id: 1, estado: 'Despublicada' })
  })

  it('renderiza la lista de ofertas y permite abrir el formulario de nueva oferta', async () => {
    const handleAviso = vi.fn()
    render(<OfertasAdminPanel rolActual="Analista de Reclutamiento" onAviso={handleAviso} />)

    expect(screen.getByText(/Administración de Ofertas Laborales/i)).toBeInTheDocument()

    await waitFor(() => {
      expect(screen.getByText('Supervisor(a) de Planta')).toBeInTheDocument()
      expect(screen.getByText(/3 postulantes/i)).toBeInTheDocument()
    })

    const btnNueva = screen.getByRole('button', { name: /nueva oferta/i })
    fireEvent.click(btnNueva)

    expect(screen.getByText(/Crear Nueva Oferta Laboral/i)).toBeInTheDocument()

    fireEvent.change(screen.getByLabelText(/cargo laboral/i), {
      target: { value: 'Médico Veterinario de Peces' }
    })
    fireEvent.change(screen.getByLabelText(/descripción general/i), {
      target: { value: 'Diagnóstico y bioseguridad.' }
    })

    const btnSubmit = screen.getByRole('button', { name: /publicar oferta/i })
    fireEvent.click(btnSubmit)

    await waitFor(() => {
      expect(api.crearOfertaApi).toHaveBeenCalled()
      expect(handleAviso).toHaveBeenCalledWith(expect.stringContaining('creada exitosamente'))
    })
  })

  it('permite cambiar el estado de la oferta entre Publicada y Despublicada', async () => {
    const handleAviso = vi.fn()
    render(<OfertasAdminPanel rolActual="Analista de Reclutamiento" onAviso={handleAviso} />)

    await waitFor(() => {
      expect(screen.getByText('Supervisor(a) de Planta')).toBeInTheDocument()
    })

    const btnToggle = screen.getByTitle('Despublicar')
    fireEvent.click(btnToggle)

    await waitFor(() => {
      expect(api.cambiarEstadoOfertaApi).toHaveBeenCalledWith(1, 'Despublicada')
      expect(handleAviso).toHaveBeenCalledWith(expect.stringContaining('cambiada a "Despublicada"'))
    })
  })

  it('permite abrir modal de edición, modificar datos y guardar', async () => {
    const handleAviso = vi.fn()
    vi.spyOn(api, 'actualizarOfertaApi').mockResolvedValue({ id: 1, cargo: 'Supervisor Editado' })

    render(<OfertasAdminPanel rolActual="Analista de Reclutamiento" onAviso={handleAviso} />)

    await waitFor(() => {
      expect(screen.getByText('Supervisor(a) de Planta')).toBeInTheDocument()
    })

    const btnEditar = screen.getByTitle('Editar oferta')
    fireEvent.click(btnEditar)

    expect(screen.getByText(/Editar Oferta #1/i)).toBeInTheDocument()

    const inputCargo = screen.getByLabelText(/cargo laboral/i)
    fireEvent.change(inputCargo, { target: { value: 'Supervisor(a) de Planta Senior' } })

    const btnSubmit = screen.getByRole('button', { name: /publicar oferta|guardar/i })
    fireEvent.click(btnSubmit)

    await waitFor(() => {
      expect(api.actualizarOfertaApi).toHaveBeenCalledWith(1, expect.objectContaining({
        cargo: 'Supervisor(a) de Planta Senior'
      }))
      expect(handleAviso).toHaveBeenCalledWith(expect.stringContaining('actualizada con éxito'))
    })
  })

  it('permite a un Administrador Académico eliminar una oferta', async () => {
    const handleAviso = vi.fn()
    vi.spyOn(window, 'confirm').mockReturnValue(true)
    vi.spyOn(api, 'eliminarOfertaApi').mockResolvedValue({ success: true })

    render(<OfertasAdminPanel rolActual="Administrador Académico" onAviso={handleAviso} />)

    await waitFor(() => {
      expect(screen.getByText('Supervisor(a) de Planta')).toBeInTheDocument()
    })

    const btnEliminar = screen.getByTitle('Eliminar oferta')
    fireEvent.click(btnEliminar)

    await waitFor(() => {
      expect(api.eliminarOfertaApi).toHaveBeenCalledWith(1)
      expect(handleAviso).toHaveBeenCalledWith(expect.stringContaining('eliminada correctamente'))
    })
  })

  it('permite filtrar por búsqueda y filtros de categoría y estado', async () => {
    render(<OfertasAdminPanel rolActual="Analista de Reclutamiento" onAviso={vi.fn()} />)

    await waitFor(() => {
      expect(screen.getByText('Supervisor(a) de Planta')).toBeInTheDocument()
    })

    const inputBuscar = screen.getByPlaceholderText(/buscar cargo, ubicación/i)
    fireEvent.change(inputBuscar, { target: { value: 'Planta' } })
    fireEvent.keyDown(inputBuscar, { key: 'Enter', code: 'Enter' })

    const selectCategoria = screen.getByDisplayValue('Todas las Familias')
    fireEvent.change(selectCategoria, { target: { value: 'Planta de Procesos' } })

    const selectEstado = screen.getByDisplayValue('Todos los Estados')
    fireEvent.change(selectEstado, { target: { value: 'Publicada' } })

    await waitFor(() => {
      expect(api.obtenerOfertasApi).toHaveBeenCalled()
    })
  })

  it('valida campos obligatorios y permite cancelar modal', async () => {
    render(<OfertasAdminPanel rolActual="Analista de Reclutamiento" onAviso={vi.fn()} />)

    await waitFor(() => {
      expect(screen.getByText('Supervisor(a) de Planta')).toBeInTheDocument()
    })

    fireEvent.click(screen.getByRole('button', { name: /nueva oferta/i }))
    expect(screen.getByText(/Crear Nueva Oferta Laboral/i)).toBeInTheDocument()

    fireEvent.change(screen.getByLabelText(/cargo laboral/i), { target: { value: '' } })
    const form = screen.getByText(/Crear Nueva Oferta Laboral/i).closest('.modal-content').querySelector('form')
    fireEvent.submit(form)

    expect(screen.getByText(/campos obligatorios/i)).toBeInTheDocument()

    fireEvent.click(screen.getByRole('button', { name: /cancelar/i }))
    expect(screen.queryByText(/Crear Nueva Oferta Laboral/i)).not.toBeInTheDocument()
  })
})
