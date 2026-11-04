import { render, screen, fireEvent } from '@testing-library/react'
import { describe, it, expect, vi } from 'vitest'
import SolicitudFormModal from './SolicitudFormModal'

describe('Componente SolicitudFormModal (RF04 / RF05 Creación de Solicitudes)', () => {
  const candidatosMock = [
    {
      id: 1,
      nombre: 'Matías Oyarzún',
      cargoPostula: 'Jefe de Centro de Mar',
      familiaCargo: 'Operaciones Centros de Cultivo'
    },
    {
      id: 2,
      nombre: 'Javiera Cárdenas',
      cargoPostula: 'Supervisora de Calidad',
      familiaCargo: 'Planta de Procesos'
    }
  ]

  it('no muestra el modal si mostrar es false', () => {
    const { container } = render(
      <SolicitudFormModal
        mostrar={false}
        candidatos={candidatosMock}
        onCerrar={vi.fn()}
        onGuardar={vi.fn()}
      />
    )
    expect(container).toBeEmptyDOMElement()
  })

  it('autocompleta cargo y familia al seleccionar un candidato', () => {
    render(
      <SolicitudFormModal
        mostrar={true}
        candidatos={candidatosMock}
        candidatoPreseleccionado={null}
        onCerrar={vi.fn()}
        onGuardar={vi.fn()}
      />
    )

    const selectCandidato = screen.getByLabelText(/candidato postulante/i)
    fireEvent.change(selectCandidato, { target: { value: '2' } })

    const inputCargo = screen.getByLabelText(/cargo a evaluar/i)
    expect(inputCargo.value).toBe('Supervisora de Calidad')

    const selectFamilia = screen.getByLabelText(/familia de cargo/i)
    expect(selectFamilia.value).toBe('Planta de Procesos')
  })

  it('guarda exitosamente una nueva solicitud en estado inicial Pendiente', () => {
    const onGuardar = vi.fn()
    const onCerrar = vi.fn()

    render(
      <SolicitudFormModal
        mostrar={true}
        candidatos={candidatosMock}
        candidatoPreseleccionado={candidatosMock[0]}
        onCerrar={onCerrar}
        onGuardar={onGuardar}
      />
    )

    const btnSubmit = screen.getByRole('button', { name: /crear solicitud/i })
    fireEvent.click(btnSubmit)

    expect(onGuardar).toHaveBeenCalledWith(
      expect.objectContaining({
        candidatoId: 1,
        cargo: 'Jefe de Centro de Mar',
        familiaCargo: 'Operaciones Centros de Cultivo'
      })
    )
    expect(onCerrar).toHaveBeenCalledTimes(1)
  })
})
