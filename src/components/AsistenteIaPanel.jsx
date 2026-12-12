import { useState, useEffect } from 'react'
import { analizarPdfDirectoIaApi, obtenerOfertasApi } from '../services/api'
import ResultadoIaMarkdown from './ResultadoIaMarkdown'

const CARGO_EJEMPLO = `Cargo: Jefe de Centro de Cultivo de Salmónidos
Lugar: Puerto Montt, Región de Los Lagos

Requisitos:
- Título de Ingeniero en Acuicultura o carrera afín.
- Mínimo 3 años de experiencia en centros de cultivo de salmónidos.
- Experiencia liderando equipos de trabajo.
- Conocimientos en bioseguridad, alimentación y control de mortalidad.
- Manejo de Excel nivel avanzado.
- Disponibilidad para trabajar en sistema de turnos.
- Experiencia previa como Jefe de Centro (deseable).`

async function archivoABase64(archivo) {
  const bytes = new Uint8Array(await archivo.arrayBuffer())
  let binario = ''
  const chunkSize = 8192
  for (let i = 0; i < bytes.length; i += chunkSize) {
    binario += String.fromCharCode(...bytes.subarray(i, i + chunkSize))
  }
  return btoa(binario)
}

export default function AsistenteIaPanel({ onAviso }) {
  const [cargo, setCargo] = useState('')
  const [archivo, setArchivo] = useState(null)
  const [resultado, setResultado] = useState('')
  const [fuenteIa, setFuenteIa] = useState('')
  const [advertenciaEtica, setAdvertenciaEtica] = useState('')
  const [cargando, setCargando] = useState(false)
  const [error, setError] = useState('')
  const [copiado, setCopiado] = useState(false)
  const [ofertas, setOfertas] = useState([])

  useEffect(() => {
    obtenerOfertasApi()
      .then((data) => {
        if (Array.isArray(data)) setOfertas(data)
      })
      .catch(() => {})
  }, [])

  const copiarEjemplo = async () => {
    try {
      await navigator.clipboard.writeText(CARGO_EJEMPLO)
      setCopiado(true)
      setTimeout(() => setCopiado(false), 2000)
    } catch {
      setCargo(CARGO_EJEMPLO)
    }
  }

  const cargarDesdeOferta = (idOferta) => {
    const oferta = ofertas.find((o) => String(o.id) === String(idOferta))
    if (!oferta) return
    const texto = [
      `Cargo: ${oferta.cargo}`,
      oferta.ubicacion ? `Lugar: ${oferta.ubicacion}` : '',
      oferta.modalidad ? `Modalidad: ${oferta.modalidad}` : '',
      oferta.requisitos ? `\nRequisitos:\n${oferta.requisitos}` : '',
      oferta.funcionesPrincipales ? `\nFunciones principales:\n${oferta.funcionesPrincipales}` : ''
    ]
      .filter(Boolean)
      .join('\n')
    setCargo(texto)
  }

  const analizar = async (e) => {
    e.preventDefault()
    if (!cargo.trim() || !archivo) {
      setError('Debes ingresar el cargo/requisitos y adjuntar un CV en PDF.')
      return
    }

    setCargando(true)
    setError('')
    setResultado('')
    setFuenteIa('')

    try {
      const pdfBase64 = await archivoABase64(archivo)
      const datos = await analizarPdfDirectoIaApi(cargo, pdfBase64)
      setResultado(datos.resultado || '')
      setFuenteIa(datos.fuenteIa || '')
      setAdvertenciaEtica(datos.advertenciaEtica || '')
      if (datos.resultado && !datos.errorIa && !datos.esErrorPdf) {
        onAviso?.('Análisis de CV con IA completado.')
      }
    } catch (err) {
      setError(err.message || 'No se pudo conectar con el servidor de IA.')
    } finally {
      setCargando(false)
    }
  }

  return (
    <div className="asistente-ia-panel">
      <div className="d-flex flex-column flex-sm-row justify-content-between align-items-start align-items-sm-center gap-2 mb-4">
        <div>
          <h2 className="h5 fw-bold mb-1 text-dark d-flex align-items-center gap-2">
            <i className="bi bi-stars text-warning"></i>
            <span>Asistente de Entrevistas con IA</span>
            <span className="badge bg-primary-subtle text-primary border border-primary-subtle small">
              Groq + PDF
            </span>
          </h2>
          <p className="text-muted small mb-0">
            Analiza cualquier CV en PDF contra los requisitos del cargo para obtener puntaje de ajuste, resumen estructurado y preguntas clave.
          </p>
        </div>
      </div>

      <div className="row g-4">
        <div className="col-12 col-lg-7">
          <div className="card border-0 shadow-sm">
            <div className="card-body p-3 p-md-4">
              <form onSubmit={analizar} noValidate>
                {ofertas.length > 0 && (
                  <div className="mb-3">
                    <label htmlFor="select-oferta-ia" className="form-label small fw-semibold text-muted">
                      Cargar perfil desde una oferta existente (opcional)
                    </label>
                    <select
                      id="select-oferta-ia"
                      className="form-select form-select-sm"
                      defaultValue=""
                      onChange={(e) => cargarDesdeOferta(e.target.value)}
                    >
                      <option value="">-- Seleccionar oferta laboral publicada --</option>
                      {ofertas.map((o) => (
                        <option key={o.id} value={o.id}>
                          {o.cargo} ({o.ubicacion})
                        </option>
                      ))}
                    </select>
                  </div>
                )}

                <div className="mb-3">
                  <label htmlFor="cargo-ia" className="form-label fw-semibold small">
                    Cargo y requisitos
                  </label>
                  <textarea
                    id="cargo-ia"
                    className="form-control"
                    rows="6"
                    placeholder="Ej: Jefe de centro de cultivo. Requisitos: título en acuicultura, 3 años de experiencia..."
                    value={cargo}
                    onChange={(e) => setCargo(e.target.value)}
                    required
                  />
                </div>

                <div className="mb-3">
                  <label htmlFor="cv-pdf-ia" className="form-label fw-semibold small">
                    CV del candidato (PDF)
                  </label>
                  <input
                    id="cv-pdf-ia"
                    type="file"
                    accept="application/pdf"
                    className="form-control"
                    onChange={(e) => setArchivo(e.target.files?.[0] || null)}
                    required
                  />
                </div>

                {error && (
                  <div className="alert alert-danger py-2 small" role="alert">
                    <i className="bi bi-exclamation-triangle me-2"></i>
                    {error}
                  </div>
                )}

                <button
                  type="submit"
                  className="btn btn-primary w-100 fw-semibold d-flex align-items-center justify-content-center gap-2"
                  disabled={cargando}
                >
                  {cargando ? (
                    <>
                      <span className="spinner-border spinner-border-sm"></span>
                      <span>Analizando CV con IA...</span>
                    </>
                  ) : (
                    <>
                      <i className="bi bi-stars text-warning"></i>
                      <span>Analizar con IA</span>
                    </>
                  )}
                </button>
              </form>
            </div>
          </div>
        </div>

        <div className="col-12 col-lg-5">
          <div className="card border-info shadow-sm h-100">
            <div className="card-header bg-info-subtle fw-bold text-dark">
              <i className="bi bi-lightbulb me-2 text-primary"></i>
              ¿Quieres probar? Usa estos datos de ejemplo
            </div>
            <div className="card-body d-flex flex-column">
              <p className="small mb-2">
                <b>1.</b> Copia este texto o pégalo en <b>Cargo y requisitos</b>:
              </p>
              <pre
                className="bg-light border rounded p-2.5 small mb-3"
                style={{ whiteSpace: 'pre-wrap', maxHeight: 220, overflowY: 'auto' }}
              >
                {CARGO_EJEMPLO}
              </pre>
              <div className="d-flex flex-wrap gap-2 mb-3">
                <button
                  type="button"
                  className="btn btn-outline-primary btn-sm"
                  onClick={copiarEjemplo}
                >
                  <i className={`bi ${copiado ? 'bi-check2' : 'bi-clipboard'} me-1`}></i>
                  {copiado ? '¡Copiado!' : 'Copiar texto'}
                </button>
                <button
                  type="button"
                  className="btn btn-outline-secondary btn-sm"
                  onClick={() => setCargo(CARGO_EJEMPLO)}
                >
                  <i className="bi bi-arrow-down-square me-1"></i>
                  Pegarlo en el formulario
                </button>
              </div>
              <p className="small mb-2">
                <b>2.</b> Descarga este CV ficticio y súbelo en <b>CV del candidato (PDF)</b>:
              </p>
              <div>
                <a href="/cv-ejemplo.pdf" download className="btn btn-outline-danger btn-sm">
                  <i className="bi bi-file-earmark-pdf me-1"></i>
                  Descargar CV de ejemplo (PDF)
                </a>
              </div>
            </div>
          </div>
        </div>
      </div>

      {resultado && (
        <div className="mt-4">
          <div className="alert alert-warning border-warning-subtle small d-flex gap-2 align-items-start mb-3">
            <i className="bi bi-shield-exclamation fs-5 text-warning flex-shrink-0"></i>
            <div>
              <strong>Uso Responsable:</strong>{' '}
              {advertenciaEtica ||
                'Generado por IA como apoyo orientativo. La revisión humana es obligatoria y la decisión final es del entrevistador.'}
              {fuenteIa && (
                <span className="badge bg-white text-secondary border ms-2">
                  Motor: {fuenteIa === 'groq' ? 'Groq IA' : fuenteIa}
                </span>
              )}
            </div>
          </div>

          <ResultadoIaMarkdown resultado={resultado} />
        </div>
      )}
    </div>
  )
}
