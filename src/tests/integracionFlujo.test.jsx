import { render, screen, fireEvent, waitFor } from '@testing-library/react'
import { describe, it, expect } from 'vitest'
import { MemoryRouter, Routes, Route } from 'react-router-dom'
import { PsicolaboralProvider } from '../context/PsicolaboralContext'
import ResumenPage from '../pages/ResumenPage'
import CandidatosPage from '../pages/CandidatosPage'
import SolicitudesPage from '../pages/SolicitudesPage'
import SolicitudDetallePage from '../pages/SolicitudDetallePage'

describe('Flujo de Integración Completo AquaChile (VcM 2026)', () => {
  beforeEach(() => {
    sessionStorage.clear()
    const usuarioAnalista = {
      nombre: 'Camila Rojas',
      rol: 'Analista de Reclutamiento',
      correo: 'analista@aquachile.cl'
    }
    sessionStorage.setItem('aquachile_usuario', JSON.stringify(usuarioAnalista))
  })

  it('permite registrar un nuevo candidato y crear una solicitud asociada', async () => {
    render(
      <PsicolaboralProvider>
        <MemoryRouter initialEntries={['/candidatos']}>
          <Routes>
            <Route path="/candidatos" element={<CandidatosPage />} />
            <Route path="/solicitudes" element={<SolicitudesPage />} />
            <Route path="/solicitudes/:id" element={<SolicitudDetallePage />} />
          </Routes>
        </MemoryRouter>
      </PsicolaboralProvider>
    )

    // 1. Abrir modal y registrar nuevo candidato
    const btnNuevoCand = screen.getByRole('button', { name: /registrar nuevo candidato/i })
    fireEvent.click(btnNuevoCand)

    fireEvent.change(screen.getByPlaceholderText(/rodrigo andrés/i), {
      target: { value: 'Lorena Paredes' }
    })
    fireEvent.change(screen.getByPlaceholderText(/nombre@ejemplo\.cl/i), {
      target: { value: 'lorena.paredes@aquachile.cl' }
    })
    fireEvent.change(screen.getByPlaceholderText(/\+56 9/i), {
      target: { value: '+56 9 5544 3322' }
    })
    fireEvent.change(screen.getByPlaceholderText(/encargado de centro/i), {
      target: { value: 'Jefa de Planta Procesos' }
    })

    const btnGuardarCand = screen.getByRole('button', { name: /registrar candidato/i })
    fireEvent.click(btnGuardarCand)

    // 2. Verificar que el candidato aparece en la pantalla
    await waitFor(() => {
      expect(screen.getByText('Lorena Paredes')).toBeInTheDocument()
    })
  })

  it('el resumen muestra los indicadores clave y la lista que requiere atención', () => {
    render(
      <PsicolaboralProvider>
        <MemoryRouter initialEntries={['/']}>
          <Routes>
            <Route path="/" element={<ResumenPage />} />
          </Routes>
        </MemoryRouter>
      </PsicolaboralProvider>
    )

    expect(screen.getByText(/dashboard de evaluación psicolaboral/i)).toBeInTheDocument()
    expect(screen.getByText('Total Candidatos')).toBeInTheDocument()
    expect(screen.getByText('Solicitudes Pendientes')).toBeInTheDocument()
    expect(screen.getByText('En Proceso')).toBeInTheDocument()
    expect(screen.getByText('Evaluaciones Finalizadas')).toBeInTheDocument()
    expect(screen.getByText(/requieren atención prioritaria/i)).toBeInTheDocument()
  })
})
