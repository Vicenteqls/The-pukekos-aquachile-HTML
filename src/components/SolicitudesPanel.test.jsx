import { render, screen, fireEvent } from '@testing-library/react'
import { describe, it, expect, vi } from 'vitest'
import { MemoryRouter } from 'react-router-dom'
import SolicitudesPanel from './SolicitudesPanel'

describe('Componente SolicitudesPanel (RF06, RF07, RF08, RF09)', () => {
  const candidatosMock = [
    {
      id: 1,
      nombre: 'Matías Oyarzún',
      correo: 'm.oyarzun@aquachile.cl',
      cargoPostula: 'Jefe de Centro',
      familiaCargo: 'Operaciones Centros de Cultivo'
    },
    {
      id: 2,
      nombre: 'Javiera Cárdenas',
      correo: 'j.cardenas@aquachile.cl',
      cargoPostula: 'Supervisora Calidad',
      familiaCargo: 'Planta de Procesos'
    }
  ]

  const solicitudesMock = [
    {
      id: 101,
      candidatoId: 1,
      cargo: 'Jefe de Centro de Cultivo',
      familiaCargo: 'Operaciones Centros de Cultivo',
      fechaSolicitud: '2026-10-05',
      estado: 'Finalizada',
      responsable: 'Ps. Camila Vargas',
      fechaEvaluacion: '2026-10-09',
      resultadoEvaluacion: 'Recomendable',
      observaciones: 'Perfil idóneo para faenas en fiordos.'
    },
    {
      id: 102,
      candidatoId: 2,
      cargo: 'Supervisora Calidad',
      familiaCargo: 'Planta de Procesos',
      fechaSolicitud: '2026-10-12',
      estado: 'Pendiente',
      responsable: 'Ps. Andrés Muñoz',
      fechaEvaluacion: '',
      resultadoEvaluacion: '',
      observaciones: 'Por agendar entrevista.'
    }
  ]

  const renderPanel = (props = {}) => {
    return render(
      <MemoryRouter>
        <SolicitudesPanel
          solicitudes={solicitudesMock}
          candidatos={candidatosMock}
          puedeEvaluar={true}
          filtroEstado="Todos"
          onFiltroEstado={vi.fn()}
          onActualizarEvaluacion={vi.fn()}
          {...props}
        />
      </MemoryRouter>
    )
  }

  it('renderiza la lista de solicitudes con datos de candidatos mediante .map()', () => {
    renderPanel()

    expect(screen.getByText('#101')).toBeInTheDocument()
    expect(screen.getByText('Matías Oyarzún')).toBeInTheDocument()
    expect(screen.getByText('#102')).toBeInTheDocument()
    expect(screen.getByText('Javiera Cárdenas')).toBeInTheDocument()
  })

  it('permite filtrar por término de búsqueda en tiempo real', () => {
    renderPanel()

    const inputBusqueda = screen.getByPlaceholderText(/buscar candidato/i)
    fireEvent.change(inputBusqueda, { target: { value: 'Javiera' } })

    expect(screen.getByText('Javiera Cárdenas')).toBeInTheDocument()
    expect(screen.queryByText('Matías Oyarzún')).not.toBeInTheDocument()
  })

  it('muestra estado vacío y opción de limpiar filtros cuando no hay coincidencias', () => {
    renderPanel()

    const inputBusqueda = screen.getByPlaceholderText(/buscar candidato/i)
    fireEvent.change(inputBusqueda, { target: { value: 'Inexistente' } })

    expect(screen.getByText(/no hay solicitudes con estos filtros/i)).toBeInTheDocument()

    const btnLimpiar = screen.getByRole('button', { name: /limpiar filtros/i })
    fireEvent.click(btnLimpiar)

    expect(inputBusqueda.value).toBe('')
  })

  it('valida que no se pueda marcar como Finalizada sin fecha ni resultado', () => {
    const onActualizarEvaluacion = vi.fn()
    renderPanel({ onActualizarEvaluacion })

    // Abrir modal de la solicitud pendiente (#102)
    const botonesEvaluar = screen.getAllByRole('button', { name: /gestionar \/ evaluar/i })
    fireEvent.click(botonesEvaluar[1])

    expect(screen.getByText(/evaluación psicolaboral/i)).toBeInTheDocument()

    // Cambiar estado a Finalizada sin completar fecha ni resultado
    const selectEstado = screen.getByLabelText(/estado de la solicitud/i)
    fireEvent.change(selectEstado, { target: { value: 'Finalizada' } })

    const btnGuardar = screen.getByRole('button', { name: /guardar evaluación/i })
    fireEvent.click(btnGuardar)

    expect(
      screen.getByText(/debe ingresar la fecha de evaluación y el resultado general/i)
    ).toBeInTheDocument()
    expect(onActualizarEvaluacion).not.toHaveBeenCalled()
  })

  it('permite guardar la evaluación cuando los datos requeridos están completos', () => {
    const onActualizarEvaluacion = vi.fn()
    renderPanel({ onActualizarEvaluacion })

    const botonesEvaluar = screen.getAllByRole('button', { name: /gestionar \/ evaluar/i })
    fireEvent.click(botonesEvaluar[1])

    const selectEstado = screen.getByLabelText(/estado de la solicitud/i)
    fireEvent.change(selectEstado, { target: { value: 'Finalizada' } })

    const inputFecha = screen.getByLabelText(/fecha de evaluación/i)
    fireEvent.change(inputFecha, { target: { value: '2026-10-20' } })

    const selectResultado = screen.getByLabelText(/resultado general de evaluación/i)
    fireEvent.change(selectResultado, { target: { value: 'Recomendable' } })

    const btnGuardar = screen.getByRole('button', { name: /guardar evaluación/i })
    fireEvent.click(btnGuardar)

    expect(onActualizarEvaluacion).toHaveBeenCalledWith(102, {
      estado: 'Finalizada',
      fechaEvaluacion: '2026-10-20',
      resultadoEvaluacion: 'Recomendable',
      observaciones: 'Por agendar entrevista.'
    })
  })
})
