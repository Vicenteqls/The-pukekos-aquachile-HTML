import { useEffect } from 'react'

// Ejecuta `fn` al presionar Escape (cierre de modales)
export function useEscape(fn) {
  useEffect(() => {
    const onKey = (e) => e.key === 'Escape' && fn()
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [fn])
}
