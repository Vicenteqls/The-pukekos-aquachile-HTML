import { describe, it, expect, vi, beforeEach } from 'vitest'
import { render, screen, fireEvent, waitFor } from '@testing-library/react'
import PortalEmpleosPage from '../pages/PortalEmpleosPage'
import * as api from '../services/api'

const mockOfertas = [
  {
    id: 1,
    cargo: 'Jefe de Centro de Cultivo Agua Mar',
    categoriaFamilia: 'Operaciones Centros de Cultivo',
    ubicacion: 'Calbuco, Región de Los Lagos',
    modalidad: 'Presencial',
    fechaPublicacion: '2026-10-01',
    cupos: 2,
    descripcion: 'Buscamos profesional para liderar las operaciones productivas.',
    funcionesPrincipales: 'Supervisar alimentación y bioseguridad.',
    requisitos: 'Ingeniería en Acuicultura.',
    beneficios: 'Buses y seguro.',
    rangoSalarial: '$1.800.000 - $2.200.000 líquidos',
    estado: 'Publicada'
  }
]

describe('PortalEmpleosPage Component', () => {
  beforeEach(() => {
    vi.spyOn(api, 'obtenerOfertasApi').mockResolvedValue(mockOfertas)
  })

  it('renderiza el portal público de empleos y lista las ofertas vigentes', async () => {
    const handleIrLogin = vi.fn()
    render(<PortalEmpleosPage onIrLogin={handleIrLogin} />)

    expect(screen.getByText(/Desarrolla tu carrera en AquaChile/i)).toBeInTheDocument()

    await waitFor(() => {
      expect(screen.getByText('Jefe de Centro de Cultivo Agua Mar')).toBeInTheDocument()
      expect(screen.getByText(/Calbuco, Región de Los Lagos/i)).toBeInTheDocument()
    })

    const btnIntranet = screen.getByRole('button', { name: /acceso a rol e inicio de sesión/i })
    fireEvent.click(btnIntranet)
    expect(handleIrLogin).toHaveBeenCalled()
  })

  it('permite abrir el detalle de la oferta laboral', async () => {
    render(<PortalEmpleosPage onIrLogin={vi.fn()} />)

    await waitFor(() => {
      expect(screen.getByText('Jefe de Centro de Cultivo Agua Mar')).toBeInTheDocument()
    })

    const btnDetalle = screen.getByRole('button', { name: /ver detalle/i })
    fireEvent.click(btnDetalle)

    expect(screen.getByText(/Descripción del Cargo/i)).toBeInTheDocument()
    expect(screen.getByText(/Supervisar alimentación y bioseguridad/i)).toBeInTheDocument()
  })

  it('permite postular adjuntando CV de prueba con validaciones', async () => {
    const spyPostular = vi.spyOn(api, 'postularOfertaApi').mockResolvedValue({
      mensaje: 'Postulación registrada exitosamente',
      postulacion: { id: 101, ofertaCargo: 'Jefe de Centro de Cultivo Agua Mar' }
    })

    render(<PortalEmpleosPage onIrLogin={vi.fn()} />)

    await waitFor(() => {
      expect(screen.getByText('Jefe de Centro de Cultivo Agua Mar')).toBeInTheDocument()
    })

    const btnPostular = screen.getByRole('button', { name: /^postular$/i })
    fireEvent.click(btnPostular)

    expect(screen.getByText(/Formulario de Postulación/i)).toBeInTheDocument()

    const btnConfirmar = screen.getByRole('button', { name: /confirmar postulación/i })
    fireEvent.click(btnConfirmar)
    expect(screen.getByText(/Todos los campos son obligatorios/i)).toBeInTheDocument()

    fireEvent.change(screen.getByLabelText(/nombre completo/i), {
      target: { value: 'Mariana Almonacid' }
    })
    fireEvent.change(screen.getByLabelText(/correo electrónico/i), {
      target: { value: 'mariana@demo.cl' }
    })
    fireEvent.change(screen.getByLabelText(/teléfono de contacto/i), {
      target: { value: '+56 9 8765 4321' }
    })

    const fileInput = screen.getByLabelText(/currículum vitae/i)
    const badFile = new File(['bad'], 'curriculum.exe', { type: 'application/x-msdownload' })
    fireEvent.change(fileInput, { target: { files: [badFile] } })
    expect(screen.getAllByText(/Tipo de archivo no permitido/i).length).toBeGreaterThan(0)

    const goodFile = new File(['cv mock'], 'CV_Mariana.pdf', { type: 'application/pdf' })
    fireEvent.change(fileInput, { target: { files: [goodFile] } })

    fireEvent.click(btnConfirmar)

    await waitFor(() => {
      expect(spyPostular).toHaveBeenCalled()
      expect(screen.getByText(/¡Postulación Enviada con Éxito!/i)).toBeInTheDocument()
    })

    fireEvent.click(screen.getByRole('button', { name: /aceptar y volver al portal/i }))
    expect(screen.queryByText(/¡Postulación Enviada con Éxito!/i)).not.toBeInTheDocument()
  })

  it('muestra un error de conexión honesto y permite reintentar la carga', async () => {
    const spyObtenerOfertas = vi.spyOn(api, 'obtenerOfertasApi')
    spyObtenerOfertas.mockRejectedValueOnce(new Error('Servidor no disponible'))

    render(<PortalEmpleosPage onIrLogin={vi.fn()} />)

    expect(await screen.findByText(/no fue posible conectar con el servidor/i)).toBeInTheDocument()
    expect(screen.queryByText(/mostrando catálogo local/i)).not.toBeInTheDocument()
    expect(screen.queryByText(/no se encontraron ofertas/i)).not.toBeInTheDocument()

    fireEvent.click(screen.getByRole('button', { name: /reintentar/i }))

    await waitFor(() => {
      expect(spyObtenerOfertas).toHaveBeenCalledTimes(2)
      expect(screen.getByText('Jefe de Centro de Cultivo Agua Mar')).toBeInTheDocument()
    })
  })

  it('permite abrir detalle, cerrarlo y postular desde el modal de detalle', async () => {
    render(<PortalEmpleosPage onIrLogin={vi.fn()} />)

    await waitFor(() => {
      expect(screen.getByText('Jefe de Centro de Cultivo Agua Mar')).toBeInTheDocument()
    })

    fireEvent.click(screen.getByRole('button', { name: /ver detalle/i }))
    expect(screen.getByText(/Descripción del Cargo/i)).toBeInTheDocument()

    const btnPostularDesdeDetalle = screen.getByRole('button', { name: /postular a este cargo/i })
    fireEvent.click(btnPostularDesdeDetalle)

    expect(screen.getByText(/Formulario de Postulación/i)).toBeInTheDocument()

    fireEvent.click(screen.getByRole('button', { name: /cancelar/i }))
    expect(screen.queryByText(/Formulario de Postulación/i)).not.toBeInTheDocument()
  })

  it('permite filtrar por búsqueda, categoría y modalidad en el portal', async () => {
    render(<PortalEmpleosPage onIrLogin={vi.fn()} />)

    await waitFor(() => {
      expect(screen.getByText('Jefe de Centro de Cultivo Agua Mar')).toBeInTheDocument()
    })

    const inputBuscar = screen.getByPlaceholderText(/buscar por cargo, palabra clave/i)
    fireEvent.change(inputBuscar, { target: { value: 'Centro' } })

    const selectCategoria = screen.getByDisplayValue('Todas las Categorías')
    fireEvent.change(selectCategoria, { target: { value: 'Operaciones Centros de Cultivo' } })

    await waitFor(() => {
      expect(api.obtenerOfertasApi).toHaveBeenCalled()
      expect(screen.getByText('Jefe de Centro de Cultivo Agua Mar')).toBeInTheDocument()
    })
  })
})
