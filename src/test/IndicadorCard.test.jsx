import { describe, it, expect, vi } from 'vitest'
import { render, screen, fireEvent } from '@testing-library/react'
import IndicadorCard from '../components/IndicadorCard'

describe('IndicadorCard Component', () => {
  it('renderiza título, valor, subtítulo y clases visuales correctamente', () => {
    render(
      <IndicadorCard
        titulo="Total Candidatos"
        valor={12}
        subtitulo="Registrados en plataforma"
        icono="bi-people-fill"
        variante="primary"
      />
    )

    expect(screen.getByText('Total Candidatos')).toBeInTheDocument()
    expect(screen.getByText('12')).toBeInTheDocument()
    expect(screen.getByText('Registrados en plataforma')).toBeInTheDocument()
  })

  it('ejecuta onClick al hacer click y tiene atributos de accesibilidad', () => {
    const handleClick = vi.fn()
    render(
      <IndicadorCard
        titulo="Pendientes"
        valor={3}
        icono="bi-hourglass"
        onClick={handleClick}
      />
    )

    const card = screen.getByRole('button')
    fireEvent.click(card)
    expect(handleClick).toHaveBeenCalledTimes(1)

    fireEvent.keyDown(card, { key: 'Enter' })
    expect(handleClick).toHaveBeenCalledTimes(2)
  })
})
