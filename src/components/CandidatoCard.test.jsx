import { render, screen, fireEvent } from '@testing-library/react'
import { describe, it, expect, vi } from 'vitest'
import CandidatoCard from './CandidatoCard'

describe('Componente CandidatoCard (RF02 / RF03)', () => {
  const candidatoMock = {
    id: 1,
    nombre: 'Matías Oyarzún',
    correo: 'matias@correo.cl',
    telefono: '+56 9 8412 3301',
    cargoPostula: 'Jefe de Centro de Cultivo',
    familiaCargo: 'Operaciones Centros de Cultivo'
  }

  it('muestra la información completa del postulante', () => {
    render(
      <CandidatoCard
        candidato={candidatoMock}
        solicitudesCount={1}
        puedeGestionarCandidatos={true}
      />
    )

    expect(screen.getByText('Matías Oyarzún')).toBeInTheDocument()
    expect(screen.getByText('Jefe de Centro de Cultivo')).toBeInTheDocument()
    expect(screen.getByText('Operaciones Centros de Cultivo')).toBeInTheDocument()
    expect(screen.getByText('matias@correo.cl')).toBeInTheDocument()
    expect(screen.getByText('+56 9 8412 3301')).toBeInTheDocument()
  })

  it('pluraliza adecuadamente "1 solicitud" vs "solicitudes"', () => {
    const { rerender } = render(
      <CandidatoCard
        candidato={candidatoMock}
        solicitudesCount={1}
        puedeGestionarCandidatos={true}
      />
    )
    expect(screen.getByText('1 solicitud')).toBeInTheDocument()

    rerender(
      <CandidatoCard
        candidato={candidatoMock}
        solicitudesCount={3}
        puedeGestionarCandidatos={true}
      />
    )
    expect(screen.getByText('3 solicitudes')).toBeInTheDocument()
  })

  it('muestra botones de acción si el usuario tiene permiso (Analista o Admin)', () => {
    const onEditar = vi.fn()
    const onCrearSolicitud = vi.fn()

    render(
      <CandidatoCard
        candidato={candidatoMock}
        solicitudesCount={0}
        onEditar={onEditar}
        onCrearSolicitud={onCrearSolicitud}
        puedeGestionarCandidatos={true}
      />
    )

    const btnEditar = screen.getByRole('button', { name: /editar/i })
    const btnSolicitud = screen.getByRole('button', { name: /nueva solicitud/i })

    expect(btnEditar).toBeInTheDocument()
    expect(btnSolicitud).toBeInTheDocument()

    fireEvent.click(btnEditar)
    expect(onEditar).toHaveBeenCalledWith(candidatoMock)

    fireEvent.click(btnSolicitud)
    expect(onCrearSolicitud).toHaveBeenCalledWith(candidatoMock)
  })

  it('oculta botones de gestión para roles sin permiso (Evaluador o Jefatura)', () => {
    render(
      <CandidatoCard
        candidato={candidatoMock}
        solicitudesCount={0}
        puedeGestionarCandidatos={false}
      />
    )

    expect(screen.queryByRole('button', { name: /editar/i })).not.toBeInTheDocument()
    expect(screen.queryByRole('button', { name: /nueva solicitud/i })).not.toBeInTheDocument()
  })
})
