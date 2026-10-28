import { describe, expect, it, vi } from 'vitest'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import IndicadorCard from '../components/IndicadorCard'
import CandidatoCard from '../components/CandidatoCard'
import SolicitudesPanel from '../components/SolicitudesPanel'
import CandidatoFormModal from '../components/CandidatoFormModal'
import EvaluacionModal from '../components/EvaluacionModal'
import { CANDIDATOS_INICIALES, SOLICITUDES_INICIALES } from '../data/datosIniciales'

describe('IndicadorCard (props y click)', () => {
  it('muestra título, valor y subtítulo', () => {
    render(<IndicadorCard titulo="En Proceso" valor={7} subtitulo="En curso" icono="bi-x" />)
    expect(screen.getByText('En Proceso')).toBeInTheDocument()
    expect(screen.getByText('7')).toBeInTheDocument()
    expect(screen.getByText('En curso')).toBeInTheDocument()
  })
  it('no es botón si no recibe onClick', () => {
    render(<IndicadorCard titulo="A" valor={1} icono="bi-x" />)
    expect(screen.queryByRole('button')).toBeNull()
  })
  it('ejecuta onClick con click y con Enter', async () => {
    const onClick = vi.fn()
    render(<IndicadorCard titulo="A" valor={1} icono="bi-x" onClick={onClick} />)
    const card = screen.getByRole('button')
    await userEvent.click(card)
    card.focus()
    await userEvent.keyboard('{Enter}')
    expect(onClick).toHaveBeenCalledTimes(2)
  })
})

describe('CandidatoCard (renderizado condicional)', () => {
  const cand = CANDIDATOS_INICIALES[0]
  it('muestra los datos y el singular/plural de solicitudes', () => {
    const { rerender } = render(<CandidatoCard candidato={cand} solicitudesCount={1} />)
    expect(screen.getByText(cand.nombre)).toBeInTheDocument()
    expect(screen.getByText('1 solicitud')).toBeInTheDocument()
    rerender(<CandidatoCard candidato={cand} solicitudesCount={3} />)
    expect(screen.getByText('3 solicitudes')).toBeInTheDocument()
  })
  it('oculta las acciones si el rol no gestiona candidatos', () => {
    render(<CandidatoCard candidato={cand} solicitudesCount={0} puedeGestionarCandidatos={false} />)
    expect(screen.queryByText('Editar')).toBeNull()
  })
  it('llama a los callbacks con el candidato', async () => {
    const onEditar = vi.fn()
    const onCrear = vi.fn()
    render(<CandidatoCard candidato={cand} solicitudesCount={0} puedeGestionarCandidatos onEditar={onEditar} onCrearSolicitud={onCrear} />)
    await userEvent.click(screen.getByText('Editar'))
    await userEvent.click(screen.getByText('Nueva Solicitud'))
    expect(onEditar).toHaveBeenCalledWith(cand)
    expect(onCrear).toHaveBeenCalledWith(cand)
  })
})

describe('SolicitudesPanel (arrays, map y filtros)', () => {
  const setup = (extra = {}) => {
    const props = { solicitudes: SOLICITUDES_INICIALES, candidatos: CANDIDATOS_INICIALES, puedeEvaluar: true, filtroEstado: 'Todos', onFiltroEstado: vi.fn(), onAbrir: vi.fn(), ...extra }
    render(<SolicitudesPanel {...props} />)
    return props
  }
  it('renderiza una fila por solicitud', () => {
    setup()
    expect(screen.getAllByRole('row')).toHaveLength(SOLICITUDES_INICIALES.length + 1)
  })
  it('filtra por estado recibido por props', () => {
    setup({ filtroEstado: 'Pendiente' })
    expect(screen.getAllByRole('row')).toHaveLength(2)
    expect(screen.getByText('#103')).toBeInTheDocument()
  })
  it('filtra por texto de búsqueda', async () => {
    setup()
    await userEvent.type(screen.getByLabelText('Buscar solicitudes'), 'Javiera')
    expect(screen.getAllByRole('row')).toHaveLength(2)
    expect(screen.getByText('#102')).toBeInTheDocument()
  })
  it('muestra estado vacío y permite limpiar filtros', async () => {
    const p = setup()
    await userEvent.type(screen.getByLabelText('Buscar solicitudes'), 'zzzz')
    expect(screen.getByText(/No hay solicitudes con estos filtros/)).toBeInTheDocument()
    await userEvent.click(screen.getByText('Limpiar filtros'))
    expect(p.onFiltroEstado).toHaveBeenCalledWith('Todos')
    expect(screen.getAllByRole('row')).toHaveLength(SOLICITUDES_INICIALES.length + 1)
  })
  it('los botones de estado notifican el filtro elegido', async () => {
    const p = setup()
    await userEvent.click(screen.getByRole('button', { name: /En proceso/ }))
    expect(p.onFiltroEstado).toHaveBeenCalledWith('En proceso')
  })
  it('cambia el texto del botón según el rol', () => {
    setup({ puedeEvaluar: false })
    expect(screen.getAllByText('Ver Detalle')).toHaveLength(SOLICITUDES_INICIALES.length)
  })
  it('abre la solicitud al presionar el botón', async () => {
    const p = setup()
    await userEvent.click(screen.getAllByText('Gestionar / Evaluar')[0])
    expect(p.onAbrir).toHaveBeenCalledWith(SOLICITUDES_INICIALES[0])
  })
})

describe('CandidatoFormModal (formulario con validaciones)', () => {
  it('muestra errores por campo y no guarda si es inválido', async () => {
    const onSave = vi.fn()
    render(<CandidatoFormModal onClose={() => {}} onSave={onSave} />)
    await userEvent.click(screen.getByText('Guardar Candidato'))
    expect(screen.getAllByRole('alert')).toHaveLength(4)
    expect(onSave).not.toHaveBeenCalled()
  })
  it('guarda con datos válidos', async () => {
    const onSave = vi.fn()
    render(<CandidatoFormModal onClose={() => {}} onSave={onSave} />)
    await userEvent.type(screen.getByLabelText(/Nombre Completo/), 'Ana Torres')
    await userEvent.type(screen.getByLabelText('Correo Electrónico'), 'ana@demo.cl')
    await userEvent.type(screen.getByLabelText('Teléfono'), '+56 9 1111 2222')
    await userEvent.type(screen.getByLabelText('Cargo al que Postula'), 'Operadora')
    await userEvent.click(screen.getByText('Guardar Candidato'))
    expect(onSave).toHaveBeenCalledWith(expect.objectContaining({ nombre: 'Ana Torres', correo: 'ana@demo.cl' }))
  })
  it('precarga los datos al editar y se cierra con Escape', async () => {
    const onClose = vi.fn()
    render(<CandidatoFormModal candidato={CANDIDATOS_INICIALES[1]} onClose={onClose} onSave={() => {}} />)
    expect(screen.getByText('Editar Candidato')).toBeInTheDocument()
    expect(screen.getByLabelText(/Nombre Completo/)).toHaveValue(CANDIDATOS_INICIALES[1].nombre)
    await userEvent.keyboard('{Escape}')
    expect(onClose).toHaveBeenCalled()
  })
})

describe('EvaluacionModal (RF08 y RF09)', () => {
  const sol = SOLICITUDES_INICIALES[1]
  const cand = CANDIDATOS_INICIALES[1]
  it('no permite finalizar sin fecha y resultado', async () => {
    const onSave = vi.fn()
    render(<EvaluacionModal solicitud={sol} candidato={cand} puedeEvaluar onClose={() => {}} onSave={onSave} />)
    await userEvent.selectOptions(screen.getByLabelText(/Estado de la Solicitud/), 'Finalizada')
    await userEvent.click(screen.getByText('Guardar Evaluación'))
    expect(screen.getAllByRole('alert')).toHaveLength(1)
    expect(onSave).not.toHaveBeenCalled()
  })
  it('guarda al completar los datos de finalización', async () => {
    const onSave = vi.fn()
    render(<EvaluacionModal solicitud={sol} candidato={cand} puedeEvaluar onClose={() => {}} onSave={onSave} />)
    await userEvent.selectOptions(screen.getByLabelText(/Estado de la Solicitud/), 'Finalizada')
    await userEvent.selectOptions(screen.getByLabelText(/Resultado General/), 'Recomendable')
    await userEvent.click(screen.getByText('Guardar Evaluación'))
    expect(onSave).toHaveBeenCalledWith(sol.id, expect.objectContaining({ estado: 'Finalizada', resultadoEvaluacion: 'Recomendable' }))
  })
  it('en modo solo lectura deshabilita los campos y oculta Guardar', () => {
    render(<EvaluacionModal solicitud={sol} candidato={cand} puedeEvaluar={false} onClose={() => {}} onSave={() => {}} />)
    expect(screen.getByLabelText(/Estado de la Solicitud/)).toBeDisabled()
    expect(screen.queryByText('Guardar Evaluación')).toBeNull()
  })
})
