import { describe, it, expect, vi } from 'vitest'
import { render, screen, fireEvent, waitFor, within } from '@testing-library/react'
import DashboardPage from '../pages/DashboardPage'
import * as api from '../services/api'

describe('DashboardPage Component', () => {
  beforeEach(() => {
    vi.spyOn(api, 'obtenerDatosIniciales').mockResolvedValue({
      candidatos: [],
      solicitudes: [],
      conectadoBd: true
    })
  })

  it('renderiza la navegación por pestañas diferenciada (Req 5) y los indicadores de resumen', () => {
    render(<DashboardPage rolActual="Analista de Reclutamiento" />)

    expect(screen.getByRole('tab', { name: /resumen/i })).toBeInTheDocument()
    expect(screen.getByRole('tab', { name: /candidatos/i })).toBeInTheDocument()
    expect(screen.getByRole('tab', { name: /solicitudes/i })).toBeInTheDocument()
    expect(screen.getByRole('tab', { name: /ofertas laborales/i })).toBeInTheDocument()
    expect(screen.getByRole('tab', { name: /postulaciones/i })).toBeInTheDocument()

    expect(screen.getByText('Total Candidatos')).toBeInTheDocument()
    expect(screen.getByText('Solicitudes Pendientes')).toBeInTheDocument()
    expect(screen.getByText('En Proceso')).toBeInTheDocument()
    expect(screen.getByText('Evaluaciones Finalizadas')).toBeInTheDocument()
  })

  it('cambia a la pestaña de Candidatos y aplica distribución de 3 columnas (Req 2)', () => {
    const { container } = render(<DashboardPage rolActual="Analista de Reclutamiento" />)

    const tabCandidatos = screen.getByRole('tab', { name: /candidatos/i })
    fireEvent.click(tabCandidatos)

    expect(screen.getByText('Matías Alejandro Oyarzún Soto')).toBeInTheDocument()

    const columnasCandidatos = container.querySelectorAll('.col-12.col-md-6.col-lg-4')
    expect(columnasCandidatos.length).toBeGreaterThan(0)
  })

  it('muestra la sección "Requieren atención" con botones sin quiebre de línea (Req 8)', () => {
    render(<DashboardPage rolActual="Analista de Reclutamiento" />)

    expect(screen.getByText(/requieren atención/i)).toBeInTheDocument()

    const botonesDetalle = screen.getAllByRole('button', { name: /ver detalle/i })
    botonesDetalle.forEach((btn) => {
      expect(btn).toHaveClass('btn-nowrap')
    })
  })

  it('permite abrir modal y registrar un nuevo candidato', async () => {
    render(<DashboardPage rolActual="Analista de Reclutamiento" />)

    const btnRegistrar = screen.getByRole('button', { name: /registrar candidato/i })
    fireEvent.click(btnRegistrar)

    expect(screen.getByText('Registrar Nuevo Candidato')).toBeInTheDocument()

    fireEvent.change(screen.getByPlaceholderText(/ej: pedro pablo pérez/i), {
      target: { value: 'Jorge Almonacid' }
    })
    fireEvent.change(screen.getByPlaceholderText(/ejemplo@demo\.cl/i), {
      target: { value: 'jorge@aquachile.cl' }
    })
    fireEvent.change(screen.getByPlaceholderText(/\+56 9 1234 5678/i), {
      target: { value: '+56 9 5555 6666' }
    })
    fireEvent.change(screen.getByPlaceholderText(/ej: operador de alimentación/i), {
      target: { value: 'Técnico de Alimentación' }
    })

    const btnSubmit = screen.getByRole('button', { name: /guardar candidato/i })
    fireEvent.click(btnSubmit)

    await waitFor(() => {
      expect(screen.getByText(/candidato registrado correctamente/i)).toBeInTheDocument()
    })
  })

  it('permite abrir modal y crear una nueva solicitud', async () => {
    render(<DashboardPage rolActual="Analista de Reclutamiento" />)

    const btnCrearSol = screen.getAllByRole('button', { name: /crear solicitud/i })[0]
    fireEvent.click(btnCrearSol)

    expect(screen.getByText('Nueva Solicitud de Evaluación Psicolaboral')).toBeInTheDocument()

    const btnSubmitSol = screen.getAllByRole('button', { name: /crear solicitud/i })[1]
    fireEvent.click(btnSubmitSol)

    await waitFor(() => {
      expect(screen.getByText(/quedó en estado pendiente/i)).toBeInTheDocument()
    })
  })

  it('permite navegar a pestañas Ofertas Laborales y Postulaciones & IA', () => {
    render(<DashboardPage rolActual="Analista de Reclutamiento" />)

    const tabOfertas = screen.getByRole('tab', { name: /ofertas laborales/i })
    fireEvent.click(tabOfertas)
    expect(screen.getByText(/Administración de Ofertas Laborales/i)).toBeInTheDocument()

    const tabPostulaciones = screen.getByRole('tab', { name: /postulaciones & ia/i })
    fireEvent.click(tabPostulaciones)
    expect(screen.getByText(/Postulaciones y Almacenamiento de CVs/i)).toBeInTheDocument()
  })

  it('permite cambiar de sección usando el botón selector para móvil', () => {
    render(<DashboardPage rolActual="Analista de Reclutamiento" />)

    const btnSelector = screen.getByRole('button', { name: /seleccionar sección a mostrar/i })
    expect(btnSelector).toBeInTheDocument()

    fireEvent.click(btnSelector)
    expect(screen.getByText('Seleccionar lo que se muestra')).toBeInTheDocument()

    const itemsMenu = screen.getAllByRole('button', { name: /candidatos/i })
    const itemCandidatos = itemsMenu.find((btn) => btn.classList.contains('dropdown-item'))
    fireEvent.click(itemCandidatos)

    expect(screen.getByText('Matías Alejandro Oyarzún Soto')).toBeInTheDocument()
  })

  it('navega desde la barra inferior móvil y agrupa el resto de secciones en Más', () => {
    render(<DashboardPage rolActual="Analista de Reclutamiento" />)

    const navegacion = screen.getByRole('navigation', { name: /navegación principal móvil/i })
    fireEvent.click(within(navegacion).getByRole('button', { name: /solicitudes/i }))
    expect(screen.getByText(/solicitudes y evaluaciones/i)).toBeInTheDocument()

    fireEvent.click(within(navegacion).getByRole('button', { name: /más secciones/i }))
    const menuMas = screen.getByRole('menu', { name: /más secciones/i })
    fireEvent.click(within(menuMas).getByRole('menuitem', { name: /ofertas laborales/i }))
    expect(screen.getByText(/administración de ofertas laborales/i)).toBeInTheDocument()
  })

  it('muestra acciones rápidas móviles solo a quienes pueden gestionar candidatos', () => {
    const { rerender } = render(<DashboardPage rolActual="Profesional Evaluador" />)
    expect(screen.queryByRole('button', { name: /abrir acciones rápidas/i })).not.toBeInTheDocument()

    rerender(<DashboardPage rolActual="Analista de Reclutamiento" />)
    fireEvent.click(screen.getByRole('button', { name: /abrir acciones rápidas/i }))
    const accionesRapidas = screen.getByRole('group', { name: /acciones rápidas/i })
    expect(within(accionesRapidas).getByRole('button', { name: /registrar candidato/i })).toBeInTheDocument()
    expect(within(accionesRapidas).getByRole('button', { name: /crear solicitud/i })).toBeInTheDocument()
  })

  it('permite abrir modal de edición de candidato y cancelar modales', async () => {
    render(<DashboardPage rolActual="Analista de Reclutamiento" />)

    fireEvent.click(screen.getByRole('tab', { name: /candidatos/i }))

    const btnsEditar = screen.getAllByRole('button', { name: /editar/i })
    fireEvent.click(btnsEditar[0])

    expect(screen.getByText('Editar Candidato')).toBeInTheDocument()

    fireEvent.change(screen.getByDisplayValue('Matías Alejandro Oyarzún Soto'), {
      target: { value: 'Matías Oyarzún Modificado' }
    })

    fireEvent.click(screen.getByRole('button', { name: /guardar candidato/i }))

    await waitFor(() => {
      expect(screen.getByText(/candidato actualizado correctamente/i)).toBeInTheDocument()
    })
  })

  it('permite abrir modal agendar entrevista desde candidato y cerrarlo', () => {
    render(<DashboardPage rolActual="Analista de Reclutamiento" />)

    fireEvent.click(screen.getByRole('tab', { name: /candidatos/i }))

    const btnsAgendar = screen.getAllByRole('button', { name: /agendar entrevista meet/i })
    fireEvent.click(btnsAgendar[0])

    expect(screen.getByText(/Agendar Entrevista \(Google Meet \/ Teams\)/i)).toBeInTheDocument()

    const btnsCerrar = screen.getAllByRole('button', { name: /cancelar|cerrar/i })
    fireEvent.click(btnsCerrar[btnsCerrar.length - 1])
  })

  it('permite navegar a la pestaña Entrevistas & Meet y filtrar candidatos', () => {
    render(<DashboardPage rolActual="Analista de Reclutamiento" />)

    fireEvent.click(screen.getByRole('tab', { name: /entrevistas & meet/i }))
    expect(screen.getByText('Agendar Entrevista Psicolaboral')).toBeInTheDocument()

    fireEvent.click(screen.getByRole('tab', { name: /candidatos/i }))
    const inputBuscar = screen.getByPlaceholderText(/buscar por nombre, cargo o familia/i)
    fireEvent.change(inputBuscar, { target: { value: 'Matías' } })
    expect(screen.getByText('Matías Alejandro Oyarzún Soto')).toBeInTheDocument()
  })

  it('permite hacer clic en indicadores de resumen y cancelar modal de solicitud', () => {
    render(<DashboardPage rolActual="Analista de Reclutamiento" />)

    const cardCandidatos = screen.getByText('Total Candidatos')
    fireEvent.click(cardCandidatos)
    expect(screen.getByPlaceholderText(/buscar por nombre, cargo o familia/i)).toBeInTheDocument()

    fireEvent.click(screen.getAllByRole('button', { name: /crear solicitud/i })[0])
    expect(screen.getByText('Nueva Solicitud de Evaluación Psicolaboral')).toBeInTheDocument()

    const modalSol = screen.getByText('Nueva Solicitud de Evaluación Psicolaboral').closest('.modal-content')
    const selects = modalSol.querySelectorAll('select')
    const inputs = modalSol.querySelectorAll('input')
    const textareas = modalSol.querySelectorAll('textarea')

    if (selects[0]) fireEvent.change(selects[0], { target: { value: '2' } })
    if (inputs[0]) fireEvent.change(inputs[0], { target: { value: 'Nuevo Cargo' } })
    if (selects[1]) fireEvent.change(selects[1], { target: { value: 'Planta de Procesos' } })
    if (inputs[1]) fireEvent.change(inputs[1], { target: { value: '2026-11-20' } })
    if (selects[2]) fireEvent.change(selects[2], { target: { value: 'Ps. Valentina Soto' } })
    if (textareas[0]) fireEvent.change(textareas[0], { target: { value: 'Notas iniciales' } })

    fireEvent.click(screen.getByRole('button', { name: /cancelar/i }))
    expect(screen.queryByText('Nueva Solicitud de Evaluación Psicolaboral')).not.toBeInTheDocument()
  })

  it('valida el registro de candidato antes de enviarlo', async () => {
    render(<DashboardPage rolActual="Analista de Reclutamiento" />)

    fireEvent.click(screen.getByRole('button', { name: /registrar candidato/i }))
    expect(screen.getByText(/Registrar Nuevo Candidato/i)).toBeInTheDocument()

    fireEvent.click(screen.getByRole('button', { name: /guardar candidato/i }))

    await waitFor(() => {
      expect(screen.getByText(/todos los campos del candidato son obligatorios/i)).toBeInTheDocument()
    })
  })

  it('jefatura tiene acceso de consulta sin acciones de gestión de candidatos', () => {
    render(<DashboardPage rolActual="Jefatura / Contraparte" />)

    expect(screen.getByText(/Jefatura \/ Contraparte/i)).toBeInTheDocument()
    expect(screen.queryByRole('button', { name: /registrar candidato/i })).not.toBeInTheDocument()
    expect(screen.queryByRole('button', { name: /crear solicitud/i })).not.toBeInTheDocument()
  })

  it('valida campos obligatorios al registrar candidato y permite cerrar con X', () => {
    render(<DashboardPage rolActual="Analista de Reclutamiento" />)

    fireEvent.click(screen.getByRole('button', { name: /registrar candidato/i }))
    expect(screen.getByText('Registrar Nuevo Candidato')).toBeInTheDocument()

    const modal = screen.getByText('Registrar Nuevo Candidato').closest('.modal-content')
    fireEvent.submit(modal.querySelector('form'))

    expect(screen.getByText(/todos los campos del candidato son obligatorios/i)).toBeInTheDocument()

    fireEvent.click(within(modal).getByRole('button', { name: /cerrar/i }))
    expect(screen.queryByText('Registrar Nuevo Candidato')).not.toBeInTheDocument()
  })
})
