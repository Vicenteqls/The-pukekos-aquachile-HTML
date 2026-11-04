import { render, screen, fireEvent } from '@testing-library/react'
import { describe, it, expect, vi } from 'vitest'
import IndicadorCard from './IndicadorCard'

describe('Componente IndicadorCard (RF10 - Métricas de Proceso)', () => {
  it('renderiza correctamente el título, valor numérico y subtítulo', () => {
    render(
      <IndicadorCard
        titulo="Solicitudes Pendientes"
        valor={5}
        subtitulo="Por iniciar evaluación"
        icono="bi-hourglass-split"
        variante="warning"
      />
    )

    expect(screen.getByText('Solicitudes Pendientes')).toBeInTheDocument()
    expect(screen.getByText('5')).toBeInTheDocument()
    expect(screen.getByText('Por iniciar evaluación')).toBeInTheDocument()
  })

  it('aplica la variante de color correspondiente', () => {
    const { container } = render(
      <IndicadorCard
        titulo="En Proceso"
        valor={3}
        icono="bi-arrow-repeat"
        variante="info"
      />
    )

    const valorElement = screen.getByText('3')
    expect(valorElement).toHaveClass('text-info')

    const iconWrapper = container.querySelector('.bg-info')
    expect(iconWrapper).toBeInTheDocument()
  })

  it('ejecuta onClick al hacer click cuando es interactivo', () => {
    const handleClick = vi.fn()
    render(
      <IndicadorCard
        titulo="Total Candidatos"
        valor={10}
        icono="bi-people-fill"
        onClick={handleClick}
      />
    )

    const card = screen.getByRole('button')
    fireEvent.click(card)
    expect(handleClick).toHaveBeenCalledTimes(1)
  })

  it('permite accesibilidad por teclado activándose con tecla Enter y Espacio', () => {
    const handleClick = vi.fn()
    render(
      <IndicadorCard
        titulo="Total Candidatos"
        valor={10}
        icono="bi-people-fill"
        onClick={handleClick}
      />
    )

    const card = screen.getByRole('button')
    fireEvent.keyDown(card, { key: 'Enter' })
    expect(handleClick).toHaveBeenCalledTimes(1)

    fireEvent.keyDown(card, { key: ' ' })
    expect(handleClick).toHaveBeenCalledTimes(2)
  })

  it('no expone rol de botón si no se provee función onClick', () => {
    render(
      <IndicadorCard
        titulo="Solo Informativo"
        valor={2}
        icono="bi-info-circle"
      />
    )

    expect(screen.queryByRole('button')).not.toBeInTheDocument()
  })
})
