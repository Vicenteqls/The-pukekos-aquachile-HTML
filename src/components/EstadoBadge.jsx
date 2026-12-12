import { memo } from 'react'

const ESTADO_CONFIG = {
  Pendiente: { clase: 'badge-pendiente', etiqueta: 'Pendiente' },
  'En proceso': { clase: 'badge-proceso', etiqueta: 'En proceso' },
  Finalizada: { clase: 'badge-finalizada', etiqueta: 'Finalizada' }
}

function EstadoBadge({ estado }) {
  const cfg = ESTADO_CONFIG[estado] || ESTADO_CONFIG.Finalizada
  return (
    <span className={`badge-estado ${cfg.clase}`}>
      <span className="badge-dot"></span>
      {cfg.etiqueta}
    </span>
  )
}

export default memo(EstadoBadge)
