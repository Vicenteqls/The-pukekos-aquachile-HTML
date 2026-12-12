import { describe, it, expect, vi, beforeEach } from 'vitest'
import { render, screen, fireEvent, waitFor } from '@testing-library/react'
import PostulacionesPanel from '../components/PostulacionesPanel'
import * as api from '../services/api'

const mockPostulaciones = [
  {
    id: 1,
    candidatoNombre: 'Mariana Almonacid',
    candidatoCorreo: 'mariana@demo.cl',
    candidatoTelefono: '+56 9 8765 4321',
    ofertaCargo: 'Médico Veterinario de Salud de Peces',
    ofertaCategoria: 'Mantenimiento y Salud de Peces',
    cvOriginalName: 'CV_Mariana_Almonacid.pdf',
    estado: 'Recibida'
  }
]

describe('PostulacionesPanel Component y Asistente IA', () => {
  beforeEach(() => {
    vi.spyOn(api, 'obtenerPostulacionesApi').mockResolvedValue(mockPostulaciones)
    vi.spyOn(api, 'descargarCvApi').mockResolvedValue(true)
    vi.spyOn(api, 'cambiarEstadoPostulacionApi').mockResolvedValue({ id: 1, estado: 'En evaluación' })
    vi.spyOn(api, 'analizarCvIaApi').mockResolvedValue({
      puntajeAdecuacion: 88,
      interpretacion: 'Alta compatibilidad de antecedentes',
      candidato: 'Mariana Almonacid',
      cargo: 'Médico Veterinario de Salud de Peces',
      criteriosUsados: ['Formación afín en acuicultura', 'Experiencia en patología de salmones'],
      preguntasSugeridas: [
        '¿Cómo detecta signos clínicos de patologías?',
        'Describa su experiencia en normativas Sernapesca.'
      ],
      advertenciaEtica: 'Aviso Ético: La IA NO toma decisiones automatizadas de contratación o descarte. La revisión humana es estrictamente obligatoria.'
    })
  })

  it('renderiza la lista de postulaciones y permite descargar el CV', async () => {
    const handleAviso = vi.fn()
    render(<PostulacionesPanel rolActual="Analista de Reclutamiento" onAviso={handleAviso} />)

    expect(screen.getByText(/Postulaciones y Almacenamiento de CVs/i)).toBeInTheDocument()

    await waitFor(() => {
      expect(screen.getByText('Mariana Almonacid')).toBeInTheDocument()
      expect(screen.getByText('CV_Mariana_Almonacid.pdf')).toBeInTheDocument()
    })

    const btnDescargar = screen.getByRole('button', { name: /descargar archivo/i })
    fireEvent.click(btnDescargar)

    await waitFor(() => {
      expect(api.descargarCvApi).toHaveBeenCalledWith(1, 'CV_Mariana_Almonacid.pdf')
      expect(handleAviso).toHaveBeenCalledWith(expect.stringContaining('Descarga iniciada'))
    })
  })

  it('ejecuta el Asistente IA, despliega puntaje de adecuación, preguntas y aviso ético', async () => {
    render(<PostulacionesPanel rolActual="Analista de Reclutamiento" onAviso={vi.fn()} />)

    await waitFor(() => {
      expect(screen.getByText('Mariana Almonacid')).toBeInTheDocument()
    })

    const btnIa = screen.getByRole('button', { name: /asistente ia/i })
    fireEvent.click(btnIa)

    await waitFor(() => {
      expect(api.analizarCvIaApi).toHaveBeenCalledWith(1)
      expect(screen.getByText('88%')).toBeInTheDocument()
      expect(screen.getByText(/Alta compatibilidad de antecedentes/i)).toBeInTheDocument()
      expect(screen.getByText(/Aviso Ético: La IA NO toma decisiones automatizadas/i)).toBeInTheDocument()
      expect(screen.getByText(/¿Cómo detecta signos clínicos de patologías\?/i)).toBeInTheDocument()
    })

    fireEvent.click(screen.getByRole('button', { name: /cerrar asistente/i }))
    expect(screen.queryByText(/Aviso Ético/i)).not.toBeInTheDocument()

    fireEvent.click(screen.getByRole('button', { name: /asistente ia/i }))
    await waitFor(() => {
      expect(screen.getByText('88%')).toBeInTheDocument()
    })
    const modalIa = screen.getByText(/Asistente de Selección con IA/i).closest('.modal-content')
    fireEvent.click(modalIa.querySelector('.btn-close'))
    expect(screen.queryByText(/Aviso Ético/i)).not.toBeInTheDocument()
  })

  it('permite cambiar el estado de una postulación desde el selector', async () => {
    const handleAviso = vi.fn()
    render(<PostulacionesPanel rolActual="Analista de Reclutamiento" onAviso={handleAviso} />)

    await waitFor(() => {
      expect(screen.getByText('Mariana Almonacid')).toBeInTheDocument()
    })

    const btnOpcion = screen.getByRole('button', { name: 'En evaluación' })
    fireEvent.click(btnOpcion)

    await waitFor(() => {
      expect(api.cambiarEstadoPostulacionApi).toHaveBeenCalledWith(1, 'En evaluación')
      expect(handleAviso).toHaveBeenCalledWith(expect.stringContaining('actualizada a "En evaluación"'))
    })
  })

  it('permite buscar por texto, filtrar por estado y agendar entrevista', async () => {
    const handleAgendar = vi.fn()
    render(
      <PostulacionesPanel
        rolActual="Analista de Reclutamiento"
        onAviso={vi.fn()}
        onAgendarEntrevista={handleAgendar}
      />
    )

    await waitFor(() => {
      expect(screen.getByText('Mariana Almonacid')).toBeInTheDocument()
    })

    const selectFiltro = screen.getByDisplayValue('Todos los Estados')
    fireEvent.change(selectFiltro, { target: { value: 'Recibida' } })

    const inputBuscar = screen.getByLabelText(/buscar postulaciones/i)
    fireEvent.change(inputBuscar, { target: { value: 'Mariana' } })
    fireEvent.keyDown(inputBuscar, { key: 'Enter', code: 'Enter' })

    await waitFor(() => {
      expect(screen.getByText('Mariana Almonacid')).toBeInTheDocument()
    })

    const btnAgendar = screen.getByRole('button', { name: /agendar/i })
    fireEvent.click(btnAgendar)
    expect(handleAgendar).toHaveBeenCalledWith(expect.objectContaining({
      nombre: 'Mariana Almonacid'
    }))
  })

  it('renderiza resultadoMarkdown con ReactMarkdown cuando el backend responde con formato Groq', async () => {
    vi.spyOn(api, 'analizarCvIaApi').mockResolvedValueOnce({
      puntajeAdecuacion: 91,
      interpretacion: 'Alta compatibilidad de antecedentes',
      candidato: 'Mariana Almonacid',
      cargo: 'Médico Veterinario de Salud de Peces',
      fuenteIa: 'groq',
      resultadoMarkdown: `## Puntaje
**91/100**

Excelente ajuste al perfil sanitario.

- \`cumple\` **Título Veterinario:** Titulada con experiencia en salmones.

## Resumen
### Formación
- Médico Veterinario, UACh.

## Preguntas
1. **¿Cómo aborda brotes sanitarios?**
   _Objetivo: Evaluar criterio técnico_`,
      advertenciaEtica: 'Aviso Ético: La IA NO toma decisiones automatizadas de contratación o descarte. La revisión humana es estrictamente obligatoria.'
    })

    render(<PostulacionesPanel rolActual="Analista de Reclutamiento" onAviso={vi.fn()} />)
    await waitFor(() => {
      expect(screen.getByText('Mariana Almonacid')).toBeInTheDocument()
    })

    fireEvent.click(screen.getByRole('button', { name: /asistente ia/i }))

    await waitFor(() => {
      expect(screen.getByText('91/100')).toBeInTheDocument()
      expect(screen.getByText(/Groq IA/i)).toBeInTheDocument()
      expect(screen.getByText(/Médico Veterinario, UACh/i)).toBeInTheDocument()
      expect(screen.getByText(/¿Cómo aborda brotes sanitarios\?/i)).toBeInTheDocument()
    })
  })
})
