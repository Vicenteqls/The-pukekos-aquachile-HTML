export function formatearResponsable(responsableCompleto) {
  if (!responsableCompleto || typeof responsableCompleto !== 'string') {
    return { nombre: '-', complemento: '' }
  }
  const match = responsableCompleto.match(/^([^(]+)(?:\s*\(([^)]+)\))?$/)
  if (match) {
    return {
      nombre: match[1].trim(),
      complemento: match[2] ? match[2].trim() : ''
    }
  }
  return { nombre: responsableCompleto.trim(), complemento: '' }
}
