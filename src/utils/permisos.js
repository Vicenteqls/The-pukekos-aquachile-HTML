// Permisos según rol simulado (Sección 4.3 del caso)
export function puedeGestionarCandidatos(rol) {
  return rol === 'Analista de Reclutamiento' || rol === 'Administrador Académico'
}

export function puedeEvaluar(rol) {
  return rol === 'Profesional Evaluador' || rol === 'Administrador Académico'
}
