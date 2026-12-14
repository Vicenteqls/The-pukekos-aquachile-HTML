import { useState } from 'react'

const PASOS_TUTORIAL = [
  {
    titulo: '1. Bienvenida y Roles del Sistema',
    icono: 'bi-shield-check',
    descripcion:
      'La plataforma centraliza el reclutamiento y evaluación psicolaboral de AquaChile con 4 perfiles diferenciados: Postulante (Portal Público sin login), Analista de Reclutamiento, Profesional Evaluador y Jefatura / Contraparte (solo lectura y supervisión).',
    accion: 'Verifica tu rol activo en la barra superior y en el encabezado del Dashboard.'
  },
  {
    titulo: '2. Portal Público y Gestión de Ofertas',
    icono: 'bi-briefcase-fill',
    descripcion:
      'En la pestaña "Ofertas Laborales", los analistas crean, editan, publican, mantienen en borrador, despublican o cierran vacantes por cupos o decisión administrativa. Solo las ofertas en estado Publicada aparecen en el Portal Público.',
    accion: 'Usa el botón "Portal de Empleos" en la barra superior para previsualizar el portal sin cerrar tu sesión.'
  },
  {
    titulo: '3. Postulaciones, Carpeta Privada e IA Responsable',
    icono: 'bi-folder-lock',
    descripcion:
      'Cada postulación crea automáticamente una carpeta privada con identificador único que resguarda el CV, el informe psicolaboral y anotaciones/transcripción autorizada. El Asistente IA entrega puntajes orientativos y preguntas sugeridas, siempre bajo revisión humana obligatoria.',
    accion: 'Abre "Postulaciones & IA" para inspeccionar carpetas privadas, descargar documentos o consultar notificaciones Resend.'
  },
  {
    titulo: '4. Flujo Kanban, Bitácora y Entrevistas Google Meet',
    icono: 'bi-kanban',
    descripcion:
      'En "Solicitudes", gestiona el tablero Kanban (Pendiente → En proceso → Finalizada) con trazabilidad de responsables, fechas y bitácora. En "Entrevistas & Meet", agenda o reprograma sesiones en Google Calendar con enlace Meet e invitaciones persistidas en base de datos.',
    accion: 'Para finalizar una solicitud es obligatorio ingresar la fecha de evaluación y el dictamen.'
  },
  {
    titulo: '5. Panel de Jefatura e Indicadores Reales',
    icono: 'bi-bar-chart-line',
    descripcion:
      'El perfil de Jefatura consulta métricas en tiempo real desde SQLite: filtros por evaluador, carga de trabajo, plazos, casos atrasados y distribución por familia de cargo, sin permisos para alterar evaluaciones.',
    accion: '¡Listo! Puedes volver a abrir este tutorial guiado en cualquier momento desde la barra superior.'
  }
]

export default function TutorialGuiadoModal({ mostrar, onCerrar, rolActual }) {
  const [pasoIdx, setPasoIdx] = useState(0)

  if (!mostrar) return null

  const paso = PASOS_TUTORIAL[pasoIdx]
  const esPrimero = pasoIdx === 0
  const esUltimo = pasoIdx === PASOS_TUTORIAL.length - 1

  const cerrarYReiniciar = () => {
    setPasoIdx(0)
    onCerrar?.()
  }

  return (
    <div
      className="modal show d-block"
      tabIndex="-1"
      role="dialog"
      aria-modal="true"
      aria-labelledby="tutorial-guiado-titulo"
      style={{ backgroundColor: 'rgba(0,0,0,0.55)' }}
    >
      <div className="modal-dialog modal-dialog-centered modal-lg">
        <div className="modal-content border-0 shadow-lg">
          <div className="modal-header bg-aqua text-white">
            <div className="d-flex align-items-center gap-2">
              <i className="bi bi-compass-fill fs-5 text-info"></i>
              <h5 id="tutorial-guiado-titulo" className="modal-title fw-bold mb-0">
                Tutorial Guiado · Plataforma AquaChile
              </h5>
            </div>
            <button
              type="button"
              className="btn-close btn-close-white"
              aria-label="Cerrar tutorial"
              onClick={cerrarYReiniciar}
            ></button>
          </div>

          <div className="modal-body p-4">
            <div className="d-flex justify-content-between align-items-center mb-3">
              <span className="badge bg-primary bg-opacity-10 text-primary border border-primary border-opacity-25 px-3 py-1">
                Paso {pasoIdx + 1} de {PASOS_TUTORIAL.length}
              </span>
              {rolActual && (
                <span className="small text-muted">
                  Perfil actual: <strong>{rolActual}</strong>
                </span>
              )}
            </div>

            <div className="progress mb-4" style={{ height: '6px' }}>
              <div
                className="progress-bar bg-primary"
                role="progressbar"
                style={{ width: `${((pasoIdx + 1) / PASOS_TUTORIAL.length) * 100}%` }}
                aria-valuenow={pasoIdx + 1}
                aria-valuemin="1"
                aria-valuemax={PASOS_TUTORIAL.length}
              ></div>
            </div>

            <div className="d-flex align-items-start gap-3 mb-3">
              <div
                className="rounded-circle bg-primary bg-opacity-10 text-primary d-flex align-items-center justify-content-center flex-shrink-0"
                style={{ width: 52, height: 52 }}
              >
                <i className={`bi ${paso.icono} fs-3`}></i>
              </div>
              <div>
                <h6 className="fw-bold text-dark fs-5 mb-2">{paso.titulo}</h6>
                <p className="text-secondary mb-3">{paso.descripcion}</p>
                <div className="alert alert-info py-2 px-3 small mb-0">
                  <i className="bi bi-lightbulb-fill me-2 text-primary"></i>
                  <strong>Sugerencia práctica:</strong> {paso.accion}
                </div>
              </div>
            </div>

            <div className="d-flex justify-content-center gap-1 mt-4">
              {PASOS_TUTORIAL.map((p, idx) => (
                <button
                  key={p.titulo}
                  type="button"
                  aria-label={`Ir al paso ${idx + 1}`}
                  className={`btn btn-sm rounded-pill px-2 py-0 ${
                    idx === pasoIdx ? 'btn-primary' : 'btn-outline-secondary'
                  }`}
                  onClick={() => setPasoIdx(idx)}
                >
                  {idx + 1}
                </button>
              ))}
            </div>
          </div>

          <div className="modal-footer bg-light d-flex justify-content-between">
            <button
              type="button"
              className="btn btn-outline-secondary btn-sm"
              onClick={() => setPasoIdx((i) => Math.max(0, i - 1))}
              disabled={esPrimero}
            >
              <i className="bi bi-arrow-left me-1"></i>Anterior
            </button>
            <div className="d-flex gap-2">
              <button
                type="button"
                className="btn btn-link btn-sm text-muted text-decoration-none"
                onClick={cerrarYReiniciar}
              >
                Omitir
              </button>
              {esUltimo ? (
                <button
                  type="button"
                  className="btn btn-success btn-sm fw-semibold"
                  onClick={cerrarYReiniciar}
                >
                  <i className="bi bi-check2-circle me-1"></i>Finalizar tutorial
                </button>
              ) : (
                <button
                  type="button"
                  className="btn btn-primary btn-sm fw-semibold"
                  onClick={() => setPasoIdx((i) => Math.min(PASOS_TUTORIAL.length - 1, i + 1))}
                >
                  Siguiente<i className="bi bi-arrow-right ms-1"></i>
                </button>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
