import React from 'react'
import { Outlet, Navigate } from 'react-router-dom'
import AppNavbar from './AppNavbar'
import { usePsicolaboral } from '../context/PsicolaboralContext'

export default function AppLayout() {
  const { usuario, aviso, cerrarAviso, reiniciarDatos } = usePsicolaboral()

  if (!usuario) {
    return <Navigate to="/login" replace />
  }

  return (
    <div className="min-vh-100 d-flex flex-column bg-light">
      <AppNavbar />

      {/* Notificación global / Toast de aviso */}
      {aviso && (
        <div
          className="container pt-3"
          role="status"
          aria-live="polite"
        >
          <div
            className={`alert alert-${aviso.tipo || 'success'} alert-dismissible fade show shadow-sm d-flex align-items-center justify-content-between mb-0`}
            role="alert"
          >
            <div className="d-flex align-items-center gap-2">
              <i
                className={`bi ${
                  aviso.tipo === 'info'
                    ? 'bi-info-circle-fill'
                    : aviso.tipo === 'warning'
                    ? 'bi-exclamation-triangle-fill'
                    : 'bi-check-circle-fill'
                } fs-5`}
              ></i>
              <span>{aviso.mensaje}</span>
            </div>
            <button
              type="button"
              className="btn-close"
              aria-label="Cerrar notificación"
              onClick={cerrarAviso}
            ></button>
          </div>
        </div>
      )}

      <main className="flex-grow-1 py-4">
        <Outlet />
      </main>

      <footer className="bg-white border-top py-3 mt-auto">
        <div className="container d-flex flex-column flex-md-row justify-content-between align-items-center text-muted small gap-2">
          <div>
            <strong>AquaChile</strong> · MVP Académico de Gestión Psicolaboral
            <span className="badge bg-success bg-opacity-10 text-success border border-success ms-2">
              <i className="bi bi-database-check me-1"></i>Base de Datos IndexedDB Activa
            </span>
          </div>
          <div className="d-flex align-items-center gap-3">
            <span>DSY1104 Full Stack II · Duoc UC Sede Puerto Montt (VCM 2026)</span>
            <button
              type="button"
              className="btn btn-outline-secondary btn-sm"
              onClick={reiniciarDatos}
              title="Restablece la base de datos a los valores originales de prueba"
            >
              <i className="bi bi-arrow-counterclockwise me-1"></i>
              Reset BD
            </button>
          </div>
        </div>
      </footer>
    </div>
  )
}
