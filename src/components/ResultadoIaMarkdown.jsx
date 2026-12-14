import ReactMarkdown from 'react-markdown'

const ICONOS_TITULO = {
  Puntaje: 'bi-bar-chart-fill',
  Resumen: 'bi-person-vcard',
  Preguntas: 'bi-chat-left-text',
  Formación: 'bi-mortarboard',
  Experiencia: 'bi-briefcase',
  Habilidades: 'bi-tools',
  'Datos pendientes': 'bi-question-circle'
}

const ICONOS_ESTADO = {
  cumple: 'bi-check-circle-fill text-success',
  parcial: 'bi-exclamation-circle-fill text-warning',
  no: 'bi-x-circle-fill text-danger'
}

function colorPuntaje(puntaje) {
  if (puntaje >= 70) return 'success'
  if (puntaje >= 40) return 'warning'
  return 'danger'
}

const markdownComponents = {
  h3: ({ children }) => {
    const texto = String(children).trim()
    return (
      <h6 className="mt-3 fw-bold text-primary">
        <i className={`bi ${ICONOS_TITULO[texto] || 'bi-dot'} me-2`}></i>
        {children}
      </h6>
    )
  },
  code: ({ children }) => {
    const estado = String(children).trim()
    if (ICONOS_ESTADO[estado]) {
      return <i className={`bi ${ICONOS_ESTADO[estado]} me-1`} aria-label={estado}></i>
    }
    return <code>{children}</code>
  },
  ul: ({ children }) => <ul className="list-unstyled ps-1 mb-0">{children}</ul>
}

export default function ResultadoIaMarkdown({ resultado = '' }) {
  if (!resultado || !resultado.trim()) return null

  const tieneSecciones = /^## /m.test(resultado)
  if (!tieneSecciones) {
    return (
      <div className="alert alert-warning border-warning-subtle mt-3 mb-0" role="alert">
        <i className="bi bi-info-circle me-2"></i>
        {resultado}
      </div>
    )
  }

  const secciones = resultado.split(/^## /m).filter((s) => s.trim())
  const matchPuntaje = resultado.match(/(\d+)\s*\/\s*100/)
  const puntaje = matchPuntaje ? Number(matchPuntaje[1]) : null

  return (
    <div className="d-flex flex-column gap-3">
      {secciones.map((seccion, idx) => {
        const lineas = seccion.split('\n')
        const titulo = lineas[0].trim()
        let contenido = lineas.slice(1).join('\n')
        const esPuntaje = titulo.includes('Puntaje') && puntaje !== null && !Number.isNaN(puntaje)

        if (esPuntaje) {
          contenido = contenido.replace(/\**\d+\s*\/\s*100\**/, '')
        }

        return (
          <div key={idx} className="card border shadow-sm">
            <div className="card-header bg-light fw-bold d-flex align-items-center gap-2">
              <i className={`bi ${ICONOS_TITULO[titulo] || 'bi-stars'} text-primary`}></i>
              <span>{titulo}</span>
            </div>
            <div className="card-body">
              {esPuntaje && (
                <div className="mb-3">
                  <div className={`display-6 fw-bold text-${colorPuntaje(puntaje)}`}>
                    {puntaje}/100
                  </div>
                  <div className="progress mt-1" style={{ height: 10 }}>
                    <div
                      className={`progress-bar bg-${colorPuntaje(puntaje)}`}
                      role="progressbar"
                      aria-valuenow={puntaje}
                      aria-valuemin="0"
                      aria-valuemax="100"
                      style={{ width: `${Math.min(100, Math.max(0, puntaje))}%` }}
                    ></div>
                  </div>
                </div>
              )}
              <ReactMarkdown components={markdownComponents}>{contenido}</ReactMarkdown>
            </div>
          </div>
        )
      })}
    </div>
  )
}
