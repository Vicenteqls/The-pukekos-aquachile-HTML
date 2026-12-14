import { memo } from 'react'

function IndicadorCard({
  titulo,
  valor,
  subtitulo,
  icono,
  variante = 'primary',
  onClick,
  activo = false
}) {
  const clickable = typeof onClick === 'function'
  return (
    <div
      className={`card border-0 shadow-sm h-100 card-hover ${clickable ? 'card-clickable' : ''} ${activo ? 'card-activa' : ''}`}
      onClick={onClick}
      onKeyDown={(e) => clickable && (e.key === 'Enter' || e.key === ' ') && (e.preventDefault(), onClick())}
      role={clickable ? 'button' : undefined}
      tabIndex={clickable ? 0 : undefined}
      title={clickable ? 'Click para ver el detalle' : undefined}
    >
      <div className="card-body p-3 d-flex flex-column justify-content-between h-100 indicador-card-body">
        <div className="d-flex justify-content-between align-items-start mb-2 gap-2">
          <span className="text-muted text-uppercase fw-bold indicador-titulo">
            {titulo}
          </span>
          <div
            className={`rounded-circle bg-${variante} bg-opacity-10 text-${variante} d-flex align-items-center justify-content-center flex-shrink-0 indicador-icon-wrapper`}
          >
            <i className={`bi ${icono} fs-5 indicador-icon`}></i>
          </div>
        </div>

        <div>
          <h3 className={`fw-bold mb-0 text-${variante} metric-value lh-1`}>{valor}</h3>
          {subtitulo && (
            <small className="text-secondary d-block indicador-subtitulo mt-1 lh-sm">
              {subtitulo}
            </small>
          )}
        </div>
      </div>
    </div>
  )
}

export default memo(IndicadorCard)
