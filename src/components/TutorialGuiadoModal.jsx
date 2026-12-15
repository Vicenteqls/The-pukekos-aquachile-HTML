import { useState } from 'react'

function IconoTutorial({ nombre, className = '' }) {
  const iconos = {
    'bi-compass-fill': (
      <path d="M8 16A8 8 0 1 0 8 0a8 8 0 0 0 0 16Zm4.1-10.5-2.05 4.1a1 1 0 0 1-.45.45l-4.1 2.05 2.05-4.1a1 1 0 0 1 .45-.45l4.1-2.05Z" />
    ),
    'bi-shield-check': (
      <path d="M5.5 1.25 8 0l2.5 1.25 2.5.5v3.8A6.5 6.5 0 0 1 8 12.8 6.5 6.5 0 0 1 3 5.55v-3.8l2.5-.5Zm1.2 8.2 3.9-3.9-.75-.75-3.15 3.15-1.5-1.5-.75.75 2.25 2.25Z" />
    ),
    'bi-briefcase-fill': (
      <path d="M6 1h4a2 2 0 0 1 2 2v1h2a2 2 0 0 1 2 2v2H0V6a2 2 0 0 1 2-2h2V3a2 2 0 0 1 2-2Zm1 2h2V3H7v.25ZM0 9h16v4a2 2 0 0 1-2 2H2a2 2 0 0 1-2-2V9Z" />
    ),
    'bi-folder-lock': (
      <path d="M1.5 2A1.5 1.5 0 0 0 0 3.5v9A1.5 1.5 0 0 0 1.5 14H8v-1.5H1.5v-8h4.793l1.647 1.647a1 1 0 0 0 .707.293H14.5V7H16V5.5A1.5 1.5 0 0 0 14.5 4H8.707L7.06 2.353A1 1 0 0 0 6.353 2H1.5ZM11 8a2 2 0 0 0-2 2v1H8.5A.5.5 0 0 0 8 11.5v3a.5.5 0 0 0 .5.5h6a.5.5 0 0 0 .5-.5v-3a.5.5 0 0 0-.5-.5H14v-1a2 2 0 0 0-2-2h-1Zm0 1h1a1 1 0 0 1 1 1v1h-3v-1a1 1 0 0 1 1-1Z" />
    ),
    'bi-kanban': (
      <path d="M0 2.5A1.5 1.5 0 0 1 1.5 1h13A1.5 1.5 0 0 1 16 2.5v11a1.5 1.5 0 0 1-1.5 1.5h-13A1.5 1.5 0 0 1 0 13.5v-11ZM2 3v10h3V3H2Zm4 0v6h4V3H6Zm5 0v8h3V3h-3Z" />
    ),
    'bi-bar-chart-line': (
      <path d="M0 0h1.5v14H16v1.5H0V0Zm3 11V7h2v4H3Zm3.5 0V3.5h2V11h-2Zm3.5 0V5h2v6H10Zm3.5 0V1.5h2V11h-2Z" />
    ),
  }

  return (
    <svg
      className={className}
      width="1em"
      height="1em"
      viewBox="0 0 16 16"
      fill="currentColor"
      aria-hidden="true"
    >
      {iconos[nombre] || iconos['bi-shield-check']}
    </svg>
  )
}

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
              <IconoTutorial nombre="bi-compass-fill" className="fs-5 text-info" />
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
                <IconoTutorial nombre={paso.icono} className="fs-3" />
              </div>
              <div>
                <h6 className="fw-bold text-dark fs-5 mb-2">{paso.titulo}</h6>
                <p className="text-secondary mb-3">{paso.descripcion}</p>
                <div className="alert alert-info py-2 px-3 small mb-0">
                  <svg
                    className="me-2 text-primary"
                    width="16"
                    height="16"
                    viewBox="0 0 16 16"
                    fill="currentColor"
                    aria-hidden="true"
                    style={{ verticalAlign: '-2px', flexShrink: 0 }}
                  >
                    <path d="M2 6a5.002 5.002 0 0 1 3.5-4.777c2.51-.973 5.29.75 5.843 3.412A5.002 5.002 0 0 1 9 9.9V11H7V9.9A5.002 5.002 0 0 1 2 6Zm5-4.5A3.5 3.5 0 0 0 3.5 5c0 1.25.65 2.346 1.627 2.97A.5.5 0 0 1 5.5 8.379V9h5v-.621a.5.5 0 0 1 .373-.409A3.5 3.5 0 0 0 12 5a3.5 3.5 0 0 0-5-3.5ZM6 12h4v1H6v-1Zm1 2h2v1H7v-1Z" />
                  </svg>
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
