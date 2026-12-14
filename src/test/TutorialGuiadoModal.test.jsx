import { describe, it, expect, vi } from 'vitest'
import { render, screen, fireEvent } from '@testing-library/react'
import TutorialGuiadoModal from '../components/TutorialGuiadoModal'

describe('TutorialGuiadoModal', () => {
  it('recorre los pasos, permite navegar y omitir', () => {
    const onCerrar = vi.fn()
    render(
      <TutorialGuiadoModal
        mostrar={true}
        onCerrar={onCerrar}
        rolActual="Analista de Reclutamiento"
      />
    )

    expect(screen.getByText(/Tutorial Guiado/i)).toBeInTheDocument()
    expect(screen.getByText(/Paso 1 de 5/i)).toBeInTheDocument()
    expect(screen.getAllByText(/Analista de Reclutamiento/i).length).toBeGreaterThan(0)

    fireEvent.click(screen.getByRole('button', { name: /siguiente/i }))
    expect(screen.getByText(/Paso 2 de 5/i)).toBeInTheDocument()

    fireEvent.click(screen.getByRole('button', { name: /ir al paso 5/i }))
    expect(screen.getByText(/Paso 5 de 5/i)).toBeInTheDocument()

    fireEvent.click(screen.getByRole('button', { name: /anterior/i }))
    expect(screen.getByText(/Paso 4 de 5/i)).toBeInTheDocument()

    fireEvent.click(screen.getByRole('button', { name: /siguiente/i }))
    expect(screen.getByText(/Paso 5 de 5/i)).toBeInTheDocument()
    fireEvent.click(screen.getByRole('button', { name: /finalizar tutorial/i }))
    expect(onCerrar).toHaveBeenCalledTimes(1)
  })

  it('omite el tutorial y reinicia el flujo', () => {
    const onCerrar = vi.fn()
    render(<TutorialGuiadoModal mostrar={true} onCerrar={onCerrar} rolActual="Jefatura / Contraparte" />)

    fireEvent.click(screen.getByRole('button', { name: /omitir/i }))
    expect(onCerrar).toHaveBeenCalledTimes(1)
  })
})
