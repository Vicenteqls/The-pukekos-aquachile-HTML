import React from 'react'

export default function IndicadorCard({ titulo, valor, subtitulo, icono, variante = 'primary', onClick, activo = false }) {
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
      <div className="card-body d-flex align-items-center justify-content-between p-3">
        <div>
          <p className="text-muted text-uppercase fw-semibold small mb-1">{titulo}</p>
          <h3 className={`fw-bold mb-0 text-${variante}`}>{valor}</h3>
          {subtitulo && <small className="text-secondary">{subtitulo}</small>}
        </div>
        <div
          className={`rounded-circle bg-${variante} bg-opacity-10 text-${variante} d-flex align-items-center justify-content-center`}
          style={{ width: '48px', height: '48px' }}
        >
          <i className={`bi ${icono} fs-4`}></i>
        </div>
      </div>
    </div>
  )
}
