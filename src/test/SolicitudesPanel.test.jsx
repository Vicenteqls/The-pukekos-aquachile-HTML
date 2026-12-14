import { describe, it, expect, vi } from 'vitest'
import { render, screen, fireEvent, within } from '@testing-library/react'
import SolicitudesPanel from '../components/SolicitudesPanel'

const CANDIDATOS_MOCK = [
  {
    id: 1,
    nombre: 'Matías Alejandro Oyarzún Soto',
    correo: 'm.oyarzun.ficticio@correo-demo.cl',
    telefono: '+56 9 8412 3301',
    cargoPostula: 'Jefe de Centro de Cultivo Agua Mar',
    familiaCargo: 'Operaciones Centros de Cultivo'
  },
  {
    id: 2,
    nombre: 'Javiera Paz Cárdenas Mansilla',
    correo: 'j.cardenas.ficticio@correo-demo.cl',
    telefono: '+56 9 7654 1190',
    cargoPostula: 'Supervisor(a) de Aseguramiento de Calidad',
    familiaCargo: 'Planta de Procesos'
  }
]

const SOLICITUDES_MOCK = [
  {
    id: 101,
    candidatoId: 1,
    cargo: 'Jefe de Centro de Cultivo Agua Mar',
    familiaCargo: 'Operaciones Centros de Cultivo',
    fechaSolicitud: '2026-10-05',
    estado: 'Finalizada',
    responsable: 'Ps. Camila Vargas (Evaluadora Senior)',
    fechaEvaluacion: '2026-10-09',
    resultadoEvaluacion: 'Recomendable',
    observaciones: 'Liderazgo comprobado en cultivo de salmón.'
  },
  {
    id: 102,
    candidatoId: 2,
    cargo: 'Supervisor(a) de Aseguramiento de Calidad',
    familiaCargo: 'Planta de Procesos',
    fechaSolicitud: '2026-10-12',
    estado: 'Pendiente',
    responsable: 'Ps. Rodrigo Muñoz (Evaluador Externo)',
    fechaEvaluacion: '2026-10-14',
    resultadoEvaluacion: 'Recomendable con observaciones',
    observaciones: 'Evaluación inicial programada.'
  },
  {
    id: 103,
    candidatoId: 1,
    cargo: 'Operario de Bioseguridad',
    familiaCargo: 'Operaciones Centros de Cultivo',
    fechaSolicitud: '2026-10-15',
    estado: 'Finalizada',
    responsable: 'Ps. Valentina Soto',
    fechaEvaluacion: '2026-10-17',
    resultadoEvaluacion: 'No recomendable',
    observaciones: 'No cumple perfil.'
  }
]

describe('SolicitudesPanel Component', () => {
  it('muestra la tabla optimizada y el nombre esencial del responsable (Req 6 y 7)', () => {
    render(
      <SolicitudesPanel
        solicitudes={SOLICITUDES_MOCK}
        candidatos={CANDIDATOS_MOCK}
        filtroEstado="Todos"
        onFiltroEstado={vi.fn()}
        puedeEvaluar={false}
        onActualizarEvaluacion={vi.fn()}
      />
    )

    expect(screen.getByText('#101')).toBeInTheDocument()
    expect(screen.getByText('#102')).toBeInTheDocument()

    expect(screen.getAllByText('Matías Alejandro Oyarzún Soto').length).toBeGreaterThanOrEqual(1)

    expect(screen.getByText('Ps. Camila Vargas')).toBeInTheDocument()
    expect(screen.getByText('Ps. Rodrigo Muñoz')).toBeInTheDocument()
  })

  it('filtra por texto de búsqueda', () => {
    render(
      <SolicitudesPanel
        solicitudes={SOLICITUDES_MOCK}
        candidatos={CANDIDATOS_MOCK}
        filtroEstado="Todos"
        onFiltroEstado={vi.fn()}
        puedeEvaluar={false}
        onActualizarEvaluacion={vi.fn()}
      />
    )

    const inputBusqueda = screen.getByPlaceholderText(/buscar candidato/i)
    fireEvent.change(inputBusqueda, { target: { value: 'Javiera' } })

    expect(screen.getByText('Javiera Paz Cárdenas Mansilla')).toBeInTheDocument()
    expect(screen.queryByText('Matías Alejandro Oyarzún Soto')).not.toBeInTheDocument()
  })

  it('permite cambiar el filtro de estado mediante los botones pills', () => {
    const handleFiltroEstado = vi.fn()
    render(
      <SolicitudesPanel
        solicitudes={SOLICITUDES_MOCK}
        candidatos={CANDIDATOS_MOCK}
        filtroEstado="Todos"
        onFiltroEstado={handleFiltroEstado}
        puedeEvaluar={false}
        onActualizarEvaluacion={vi.fn()}
      />
    )

    const btnPendiente = screen.getByRole('button', { name: /pendiente/i })
    fireEvent.click(btnPendiente)
    expect(handleFiltroEstado).toHaveBeenCalledWith('Pendiente')
  })

  it('en modo lectura (Ver Detalle), muestra la información como contenido de lectura y NO como inputs desactivados (Req 4)', () => {
    render(
      <SolicitudesPanel
        solicitudes={SOLICITUDES_MOCK}
        candidatos={CANDIDATOS_MOCK}
        filtroEstado="Todos"
        onFiltroEstado={vi.fn()}
        puedeEvaluar={false}
        onActualizarEvaluacion={vi.fn()}
      />
    )

    const botonesVerDetalle = screen.getAllByRole('button', { name: /ver detalle/i })
    fireEvent.click(botonesVerDetalle[0])

    expect(screen.getByText(/solicitud #101 · detalle de postulación/i)).toBeInTheDocument()

    expect(screen.queryByLabelText(/estado de la solicitud/i)).not.toBeInTheDocument()
    expect(screen.queryByLabelText(/fecha de evaluación/i)).not.toBeInTheDocument()
    expect(screen.queryByLabelText(/resultado general de evaluación/i)).not.toBeInTheDocument()

    expect(screen.getByText('Liderazgo comprobado en cultivo de salmón.')).toBeInTheDocument()
    expect(screen.getAllByText('Ps. Camila Vargas').length).toBeGreaterThanOrEqual(1)
    expect(screen.getByText('Evaluadora Senior')).toBeInTheDocument()
  })

  it('permite a un evaluador ingresar al modo edición y guardar una evaluación', () => {
    const handleGuardar = vi.fn()
    render(
      <SolicitudesPanel
        solicitudes={SOLICITUDES_MOCK}
        candidatos={CANDIDATOS_MOCK}
        filtroEstado="Todos"
        onFiltroEstado={vi.fn()}
        puedeEvaluar={true}
        onActualizarEvaluacion={handleGuardar}
      />
    )

    const botonesGestionar = screen.getAllByRole('button', { name: /gestionar \/ evaluar/i })
    fireEvent.click(botonesGestionar[0])

    const selectEstado = screen.getByLabelText(/estado de la solicitud/i)
    fireEvent.change(selectEstado, { target: { value: 'Finalizada' } })

    const inputFecha = screen.getByLabelText(/fecha de evaluación/i)
    fireEvent.change(inputFecha, { target: { value: '2026-10-18' } })

    const selectResultado = screen.getByLabelText(/resultado general de evaluación/i)
    fireEvent.change(selectResultado, { target: { value: 'Recomendable' } })

    const btnGuardar = screen.getByRole('button', { name: /guardar evaluación/i })
    fireEvent.click(btnGuardar)

    expect(handleGuardar).toHaveBeenCalledWith(
      101,
      expect.objectContaining({
        estado: 'Finalizada',
        fechaEvaluacion: '2026-10-18',
        resultadoEvaluacion: 'Recomendable'
      })
    )
  })

  it('permite alternar modo edición, editar observaciones, agendar y cerrar modal', () => {
    const handleAgendar = vi.fn()
    render(
      <SolicitudesPanel
        solicitudes={SOLICITUDES_MOCK}
        candidatos={CANDIDATOS_MOCK}
        filtroEstado="Todos"
        onFiltroEstado={vi.fn()}
        puedeEvaluar={true}
        onActualizarEvaluacion={vi.fn()}
        onAgendarEntrevista={handleAgendar}
      />
    )

    const botonesGestionar = screen.getAllByRole('button', { name: /gestionar \/ evaluar/i })
    fireEvent.click(botonesGestionar[0])

    const inputObs = screen.getByPlaceholderText(/ingrese síntesis de competencias/i)
    fireEvent.change(inputObs, { target: { value: 'Comentarios adicionales' } })

    fireEvent.click(screen.getByRole('button', { name: /cancelar edición/i }))

    const btnEditarEvaluar = screen.getByRole('button', { name: /editar \/ evaluar/i })
    fireEvent.click(btnEditarEvaluar)

    const btnAgendarMeet = screen.getByRole('button', { name: /agendar en google meet/i })
    fireEvent.click(btnAgendarMeet)
    expect(handleAgendar).toHaveBeenCalledWith(expect.objectContaining({
      nombre: 'Matías Alejandro Oyarzún Soto'
    }))

    const btnsCerrar = screen.getAllByRole('button', { name: /cerrar/i })
    fireEvent.click(btnsCerrar[0])
    expect(screen.queryByText(/detalle de postulación/i)).not.toBeInTheDocument()
  })

  it('permite mover solicitudes en el tablero Kanban y valida el cierre', () => {
    const handleActualizar = vi.fn()
    render(
      <SolicitudesPanel
        solicitudes={SOLICITUDES_MOCK}
        candidatos={CANDIDATOS_MOCK}
        filtroEstado="Todos"
        onFiltroEstado={vi.fn()}
        puedeEvaluar={true}
        onActualizarEvaluacion={handleActualizar}
      />
    )

    fireEvent.click(screen.getByRole('button', { name: /tablero kanban/i }))
    expect(screen.getAllByText('Pendiente').length).toBeGreaterThan(0)

    const moveButtons = screen.getAllByTitle(/mover a en proceso/i)
    fireEvent.click(moveButtons[0])

    expect(handleActualizar).toHaveBeenCalledWith(
      expect.any(Number),
      expect.objectContaining({ estado: 'En proceso' })
    )
  })

  it('impide finalizar desde Kanban sin fecha ni dictamen', () => {
    render(
      <SolicitudesPanel
        solicitudes={[{
          ...SOLICITUDES_MOCK[1],
          estado: 'Pendiente',
          fechaEvaluacion: '',
          resultadoEvaluacion: ''
        }]}
        candidatos={CANDIDATOS_MOCK}
        filtroEstado="Todos"
        onFiltroEstado={vi.fn()}
        puedeEvaluar={true}
        onActualizarEvaluacion={vi.fn()}
      />
    )

    fireEvent.click(screen.getByRole('button', { name: /tablero kanban/i }))
    fireEvent.click(screen.getByTitle('Mover a Finalizada'))

    expect(screen.getByText(/completar fecha de evaluación y dictamen/i)).toBeInTheDocument()
  })

  it('permite consultar el detalle en el perfil de jefatura sin controles de evaluación', () => {
    render(
      <SolicitudesPanel
        solicitudes={SOLICITUDES_MOCK}
        candidatos={CANDIDATOS_MOCK}
        filtroEstado="Todos"
        onFiltroEstado={vi.fn()}
        puedeEvaluar={false}
        onActualizarEvaluacion={vi.fn()}
        rolActual="Jefatura / Contraparte"
      />
    )

    fireEvent.click(screen.getAllByRole('button', { name: /ver detalle/i })[0])
    expect(screen.getByText(/detalle de postulación/i)).toBeInTheDocument()
    expect(screen.queryByRole('button', { name: /guardar evaluación/i })).not.toBeInTheDocument()
  })

  it('permite limpiar filtros cuando no hay solicitudes coincidentes y cerrar modal con X', () => {
    const handleFiltroEstado = vi.fn()
    render(
      <SolicitudesPanel
        solicitudes={SOLICITUDES_MOCK}
        candidatos={CANDIDATOS_MOCK}
        filtroEstado="Pendiente"
        onFiltroEstado={handleFiltroEstado}
        puedeEvaluar={false}
        onActualizarEvaluacion={vi.fn()}
      />
    )

    const inputBusqueda = screen.getByPlaceholderText(/buscar candidato/i)
    fireEvent.change(inputBusqueda, { target: { value: 'TextoQueNoExiste' } })

    const selectFam = screen.getByDisplayValue('Familia: Todas')
    fireEvent.change(selectFam, { target: { value: 'Planta de Procesos' } })

    expect(screen.getByText(/no hay solicitudes con estos filtros/i)).toBeInTheDocument()

    const btnLimpiar = screen.getByRole('button', { name: /limpiar filtros/i })
    fireEvent.click(btnLimpiar)
    expect(handleFiltroEstado).toHaveBeenCalledWith('Todos')

    fireEvent.change(inputBusqueda, { target: { value: '' } })
    const botonesVerDetalle = screen.getAllByRole('button', { name: /ver detalle/i })
    fireEvent.click(botonesVerDetalle[0])

    const btnX = screen.getAllByRole('button', { name: /cerrar/i })[0]
    fireEvent.click(btnX)
    expect(screen.queryByText(/solicitud #101/i)).not.toBeInTheDocument()
  })
})
