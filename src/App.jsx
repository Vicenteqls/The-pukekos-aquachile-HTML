import React from 'react'
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { PsicolaboralProvider } from './context/PsicolaboralContext'
import AppLayout from './components/AppLayout'
import LoginPage from './pages/LoginPage'
import ResumenPage from './pages/ResumenPage'
import CandidatosPage from './pages/CandidatosPage'
import SolicitudesPage from './pages/SolicitudesPage'
import SolicitudDetallePage from './pages/SolicitudDetallePage'
import NotFoundPage from './pages/NotFoundPage'
import './App.css'

export default function App() {
  return (
    <PsicolaboralProvider>
      <BrowserRouter>
        <Routes>
          {/* Ruta pública de Autenticación */}
          <Route path="/login" element={<LoginPage />} />

          {/* Rutas protegidas con Layout común (Navbar + Notificaciones + Footer) */}
          <Route element={<AppLayout />}>
            <Route path="/" element={<ResumenPage />} />
            <Route path="/resumen" element={<Navigate to="/" replace />} />
            <Route path="/candidatos" element={<CandidatosPage />} />
            <Route path="/solicitudes" element={<SolicitudesPage />} />
            <Route path="/solicitudes/:id" element={<SolicitudDetallePage />} />
            <Route path="*" element={<NotFoundPage />} />
          </Route>
        </Routes>
      </BrowserRouter>
    </PsicolaboralProvider>
  )
}
