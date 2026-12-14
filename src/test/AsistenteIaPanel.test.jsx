import { describe, it, expect, vi, beforeEach } from 'vitest'
import { render, screen, fireEvent, waitFor } from '@testing-library/react'
import AsistenteIaPanel from '../components/AsistenteIaPanel'
import * as api from '../services/api'

const mockMarkdown = `## Puntaje
**86/100**

Candidato con sólida trayectoria en centros de cultivo de salmónidos.

- \`cumple\` **Título en acuicultura:** Ingeniero en Acuicultura.
- \`parcial\` **Excel avanzado:** Solo indica nivel intermedio.
- \`no\` **Licencia clase B:** No se menciona en el CV.

## Resumen
### Formación
- Ingeniero en Acuicultura, Universidad Austral, 2017.
### Experiencia
- **Asistente de Centro** — Salmones Sur (2018-2025): Supervisión de alimentación.
### Habilidades
- Bioseguridad y SERNAPESCA
### Datos pendientes
- Confirmar disponibilidad inmediata para turnos 14x14.

## Preguntas
1. **¿Cómo ha manejado contingencias sanitarias en pontón?**
   _Objetivo: Evaluar toma de decisiones bajo presión_`

describe('AsistenteIaPanel Component (aqua-ia)', () => {
  beforeEach(() => {
    vi.spyOn(api, 'obtenerOfertasApi').mockResolvedValue([
      {
        id: 1,
        cargo: 'Jefe de Centro de Cultivo Agua Mar',
        ubicacion: 'Calbuco',
        modalidad: 'Presencial',
        requisitos: '- Título en Acuicultura',
        funcionesPrincipales: '- Supervisar alimentación'
      }
    ])
    vi.spyOn(api, 'analizarPdfDirectoIaApi').mockResolvedValue({
      resultado: mockMarkdown,
      puntajeAdecuacion: 86,
      fuenteIa: 'groq',
      advertenciaEtica: 'Generado por IA como apoyo orientativo.'
    })
  })

  it('permite cargar ejemplo, subir un PDF y renderiza el análisis Markdown de Groq', async () => {
    const onAviso = vi.fn()
    render(<AsistenteIaPanel onAviso={onAviso} />)

    fireEvent.click(screen.getByRole('button', { name: /pegarlo en el formulario/i }))
    const textarea = screen.getByLabelText(/cargo y requisitos/i)
    expect(textarea.value).toContain('Jefe de Centro de Cultivo de Salmónidos')

    const fileInput = screen.getByLabelText(/cv del candidato/i)
    const pdfFile = new File(['%PDF-1.4 demo'], 'cv-test.pdf', { type: 'application/pdf' })
    pdfFile.arrayBuffer = async () => new TextEncoder().encode('%PDF-1.4 demo').buffer
    Object.defineProperty(fileInput, 'files', { value: [pdfFile], configurable: true })
    fireEvent.change(fileInput)

    fireEvent.submit(fileInput.closest('form'))

    await waitFor(() => {
      expect(api.analizarPdfDirectoIaApi).toHaveBeenCalled()
      expect(screen.getByText('86/100')).toBeInTheDocument()
      expect(screen.getByText(/Ingeniero en Acuicultura, Universidad Austral/i)).toBeInTheDocument()
      expect(screen.getByText(/¿Cómo ha manejado contingencias sanitarias en pontón\?/i)).toBeInTheDocument()
      expect(onAviso).toHaveBeenCalled()
    })
  })
})
