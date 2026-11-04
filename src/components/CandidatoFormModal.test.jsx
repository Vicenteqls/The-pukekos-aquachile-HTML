import { render, screen, fireEvent } from '@testing-library/react'
import { describe, it, expect, vi } from 'vitest'
import CandidatoFormModal from './CandidatoFormModal'

describe('Componente CandidatoFormModal (Validación de Formularios RF02/RF03)', () => {
  it('no renderiza el modal cuando mostrar es false', () => {
    const { container } = render(
      <CandidatoFormModal
        mostrar={false}
        onCerrar={vi.fn()}
        onGuardar={vi.fn()}
      />
    )
    expect(container).toBeEmptyDOMElement()
  })

  it('exige todos los campos obligatorios y muestra error si están vacíos', () => {
    const onGuardar = vi.fn()
    render(
      <CandidatoFormModal
        mostrar={true}
        onCerrar={vi.fn()}
        onGuardar={onGuardar}
      />
    )

    const btnSubmit = screen.getByRole('button', { name: /registrar candidato/i })
    fireEvent.click(btnSubmit)

    expect(
      screen.getByText(/todos los campos son obligatorios para registrar al candidato/i)
    ).toBeInTheDocument()
    expect(onGuardar).not.toHaveBeenCalled()
  })

  it('valida el formato de correo electrónico', () => {
    const onGuardar = vi.fn()
    render(
      <CandidatoFormModal
        mostrar={true}
        onCerrar={vi.fn()}
        onGuardar={onGuardar}
      />
    )

    fireEvent.change(screen.getByPlaceholderText(/rodrigo andrés/i), {
      target: { value: 'Juan Pérez' }
    })
    fireEvent.change(screen.getByPlaceholderText(/nombre@ejemplo\.cl/i), {
      target: { value: 'correoinvalido' }
    })
    fireEvent.change(screen.getByPlaceholderText(/\+56 9/i), {
      target: { value: '+56 9 1122 3344' }
    })
    fireEvent.change(screen.getByPlaceholderText(/encargado de centro/i), {
      target: { value: 'Biólogo Marino' }
    })

    const btnSubmit = screen.getByRole('button', { name: /registrar candidato/i })
    fireEvent.click(btnSubmit)

    expect(screen.getByText(/ingrese un correo electrónico válido/i)).toBeInTheDocument()
    expect(onGuardar).not.toHaveBeenCalled()
  })

  it('guarda correctamente cuando los datos son válidos', () => {
    const onGuardar = vi.fn()
    const onCerrar = vi.fn()
    render(
      <CandidatoFormModal
        mostrar={true}
        onCerrar={onCerrar}
        onGuardar={onGuardar}
      />
    )

    fireEvent.change(screen.getByPlaceholderText(/rodrigo andrés/i), {
      target: { value: 'Gonzalo Silva' }
    })
    fireEvent.change(screen.getByPlaceholderText(/nombre@ejemplo\.cl/i), {
      target: { value: 'gonzalo@aquachile.cl' }
    })
    fireEvent.change(screen.getByPlaceholderText(/\+56 9/i), {
      target: { value: '+56 9 9988 7766' }
    })
    fireEvent.change(screen.getByPlaceholderText(/encargado de centro/i), {
      target: { value: 'Patólogo de Peces' }
    })

    const btnSubmit = screen.getByRole('button', { name: /registrar candidato/i })
    fireEvent.click(btnSubmit)

    expect(onGuardar).toHaveBeenCalledWith(
      expect.objectContaining({
        nombre: 'Gonzalo Silva',
        correo: 'gonzalo@aquachile.cl',
        telefono: '+56 9 9988 7766',
        cargoPostula: 'Patólogo de Peces'
      })
    )
    expect(onCerrar).toHaveBeenCalledTimes(1)
  })
})
