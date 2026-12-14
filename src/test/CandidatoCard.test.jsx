import { describe, it, expect, vi } from 'vitest'
import { render, screen, fireEvent } from '@testing-library/react'
import CandidatoCard from '../components/CandidatoCard'

const CANDIDATO_MOCK = {
  id: 1,
  nombre: 'Matías Alejandro Oyarzún Soto',
  correo: 'm.oyarzun.ficticio@correo-demo.cl',
  telefono: '+56 9 8412 3301',
  cargoPostula: 'Jefe de Centro de Cultivo Agua Mar',
  familiaCargo: 'Operaciones Centros de Cultivo'
}

describe('CandidatoCard Component', () => {
  it('muestra el nombre, cargo, familia, correo, teléfono y cantidad de solicitudes', () => {
    render(
      <CandidatoCard
        candidato={CANDIDATO_MOCK}
        solicitudesCount={2}
        puedeGestionarCandidatos={true}
        onEditar={vi.fn()}
        onCrearSolicitud={vi.fn()}
      />
    )

    expect(screen.getByText('Matías Alejandro Oyarzún Soto')).toBeInTheDocument()
    expect(screen.getByText('Jefe de Centro de Cultivo Agua Mar')).toBeInTheDocument()
    expect(screen.getByText('Operaciones Centros de Cultivo')).toBeInTheDocument()
    expect(screen.getByText('m.oyarzun.ficticio@correo-demo.cl')).toBeInTheDocument()
    expect(screen.getByText('+56 9 8412 3301')).toBeInTheDocument()
    expect(screen.getByText('2 solicitudes')).toBeInTheDocument()
  })

  it('permite accionar los botones de Editar y Nueva Solicitud cuando tiene permisos', () => {
    const handleEditar = vi.fn()
    const handleCrear = vi.fn()

    render(
      <CandidatoCard
        candidato={CANDIDATO_MOCK}
        solicitudesCount={1}
        puedeGestionarCandidatos={true}
        onEditar={handleEditar}
        onCrearSolicitud={handleCrear}
      />
    )

    const btnEditar = screen.getByRole('button', { name: /editar/i })
    const btnNueva = screen.getByRole('button', { name: /nueva solicitud/i })

    expect(btnEditar).toHaveClass('btn-nowrap')
    expect(btnNueva).toHaveClass('btn-nowrap')

    fireEvent.click(btnEditar)
    expect(handleEditar).toHaveBeenCalledWith(CANDIDATO_MOCK)

    fireEvent.click(btnNueva)
    expect(handleCrear).toHaveBeenCalledWith(CANDIDATO_MOCK)
  })

  it('oculta los botones de gestión cuando puedeGestionarCandidatos es false', () => {
    render(
      <CandidatoCard
        candidato={CANDIDATO_MOCK}
        solicitudesCount={1}
        puedeGestionarCandidatos={false}
        onEditar={vi.fn()}
        onCrearSolicitud={vi.fn()}
      />
    )

    expect(screen.queryByRole('button', { name: /editar/i })).not.toBeInTheDocument()
    expect(screen.queryByRole('button', { name: /nueva solicitud/i })).not.toBeInTheDocument()
  })

  it('permite accionar el botón de Agendar Entrevista Meet si se provee la función', () => {
    const handleAgendar = vi.fn()
    render(
      <CandidatoCard
        candidato={CANDIDATO_MOCK}
        solicitudesCount={1}
        puedeGestionarCandidatos={true}
        onEditar={vi.fn()}
        onCrearSolicitud={vi.fn()}
        onAgendarEntrevista={handleAgendar}
      />
    )
    const btnAgendar = screen.getByRole('button', { name: /agendar entrevista meet/i })
    fireEvent.click(btnAgendar)
    expect(handleAgendar).toHaveBeenCalledWith(CANDIDATO_MOCK)
  })
})
