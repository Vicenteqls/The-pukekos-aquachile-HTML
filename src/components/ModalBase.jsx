import { useEscape } from '../utils/hooks'

// Contenedor reutilizable para todos los modales (cierra con Esc y con la X)
export default function ModalBase({ titulo, onClose, size = '', children }) {
  useEscape(onClose)
  return (
    <div className="modal d-block" style={{ backgroundColor: 'rgba(0,0,0,0.5)' }} tabIndex="-1">
      <div className={`modal-dialog modal-dialog-centered ${size}`} role="dialog" aria-modal="true" aria-label={titulo}>
        <div className="modal-content border-0 shadow">
          <div className="modal-header bg-aqua text-white">
            <h5 className="modal-title">{titulo}</h5>
            <button type="button" className="btn-close btn-close-white" aria-label="Cerrar" onClick={onClose}></button>
          </div>
          {children}
        </div>
      </div>
    </div>
  )
}
