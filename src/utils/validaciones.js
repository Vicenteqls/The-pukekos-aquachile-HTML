// Validaciones de formularios (RF02, RF03, RF04, RF08)
const REGEX_CORREO = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/
const REGEX_TELEFONO = /^\+?[0-9\s-]{8,15}$/

export function validarCandidato(form) {
  const errores = {}
  if (form.nombre.trim().length < 3) errores.nombre = 'El nombre debe tener al menos 3 caracteres.'
  if (!REGEX_CORREO.test(form.correo.trim())) errores.correo = 'Ingresa un correo válido (ej: nombre@dominio.cl).'
  if (!REGEX_TELEFONO.test(form.telefono.trim())) errores.telefono = 'Ingresa un teléfono válido (8 a 15 dígitos, ej: +56 9 1234 5678).'
  if (form.cargoPostula.trim().length < 3) errores.cargoPostula = 'Indica el cargo al que postula.'
  return errores
}

export function validarSolicitud(form, hoy = new Date().toISOString().split('T')[0]) {
  const errores = {}
  if (!form.candidatoId) errores.candidatoId = 'Selecciona un candidato.'
  if (form.cargo.trim().length < 3) errores.cargo = 'Indica el cargo a evaluar.'
  if (!form.fechaSolicitud) errores.fechaSolicitud = 'Indica la fecha de solicitud.'
  else if (form.fechaSolicitud > hoy) errores.fechaSolicitud = 'La fecha de solicitud no puede ser futura.'
  return errores
}

export function validarEvaluacion(form) {
  const errores = {}
  if (form.estado === 'Finalizada') {
    if (!form.fechaEvaluacion) errores.fechaEvaluacion = 'Una solicitud finalizada requiere fecha de evaluación.'
    if (!form.resultadoEvaluacion.trim()) errores.resultadoEvaluacion = 'Una solicitud finalizada requiere un resultado.'
  }
  return errores
}
