import { render, screen, fireEvent } from '@testing-library/react'
import { describe, it, expect, vi } from 'vitest'
import { MemoryRouter, Routes, Route } from 'react-router-dom'
import SolicitudDetallePage from './SolicitudDetallePage'
import * as PsicolaboralContext from '../context/PsicolaboralContext'

describe('Página SolicitudDetallePage (Ruta /solicitudes/:id y Trazabilidad)', () => {
  const mockSolicitudes = [
    {
      id: 101,
      candidatoId: 1,
      cargo: 'Jefe de Centro de Mar',
      familiaCargo: 'Operaciones Centros de Cultivo',
      fechaSolicitud: '2026-10-05',
      estado: 'Finalizada',
      responsable: 'Ps. Camila Vargas',
      fechaEvaluacion: '2026-10-09',
      resultadoEvaluacion: 'Recomendable',
      observaciones: 'Liderazgo sólido y alta resiliencia.'
    }
  ]

  const mockCandidato = {
    id: 1,
    nombre: 'Matías Oyarzún',
    correo: 'matias@aquachile.cl',
    telefono: '+56 9 8412 3301',
    cargoPostula: 'Jefe de Centro de Mar',
    familiaCargo: 'Operaciones Centros de Cultivo'
  }

  const renderPagina = (initialPath = '/solicitudes/101', puedeEvaluar = true) => {
    const actualizarEvaluacionMock = vi.fn()
    vi.spyOn(PsicolaboralContext, 'usePsicolaboral').mockReturnValue({
      solicitudes: mockSolicitudes,
      obtenerCandidato: () => mockCandidato,
      puedeEvaluar,
      actualizarEvaluacion: actualizarEvaluacionMock
    })

    return {
      ...render(
        <MemoryRouter initialEntries={[initialPath]}>
          <Routes>
            <Route path="/solicitudes/:id" element={<SolicitudDetallePage />} />
          </Routes>
        </MemoryRouter>
      ),
      actualizarEvaluacionMock
    }
  }

  it('muestra la trazabilidad completa y ficha del candidato para una solicitud existente', () => {
    renderPagina('/solicitudes/101')

    expect(screen.getByRole('heading', { level: 2, name: /solicitud #101/i })).toBeInTheDocument()
    expect(screen.getByText('Matías Oyarzún')).toBeInTheDocument()
    expect(screen.getByText('matias@aquachile.cl')).toBeInTheDocument()
    expect(screen.getByText('Ps. Camila Vargas')).toBeInTheDocument()
    expect(screen.getByText('Recomendable')).toBeInTheDocument()
    expect(screen.getByText(/liderazgo sólido y alta resiliencia/i)).toBeInTheDocument()
  })

  it('muestra mensaje informativo cuando la solicitud no existe', () => {
    renderPagina('/solicitudes/999')

    expect(screen.getByText(/solicitud no encontrada/i)).toBeInTheDocument()
    expect(screen.getByRole('link', { name: /volver al listado/i })).toBeInTheDocument()
  })

  it('permite al evaluador gestionar y actualizar la evaluación', () => {
    const { actualizarEvaluacionMock } = renderPagina('/solicitudes/101', true)

    const btnGestionar = screen.getByRole('button', { name: /gestionar evaluación/i })
    fireEvent.click(btnGestionar)

    const textareaObs = screen.getByLabelText(/informe \/ observaciones psicológicas/i)
    fireEvent.change(textareaObs, {
      target: { value: 'Completó test de liderazgo con excelencia.' }
    })

    const btnGuardar = screen.getByRole('button', { name: /guardar cambios/i })
    fireEvent.click(btnGuardar)

    expect(actualizarEvaluacionMock).toHaveBeenCalledWith(
      101,
      expect.objectContaining({
        observaciones: 'Completó test de liderazgo con excelencia.'
      })
    )
  })
})
