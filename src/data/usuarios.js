// RF01: Usuarios simulados (datos ficticios, sin backend). Cada rol inicia sesión por separado.
export const USUARIOS = [
  {
    rol: 'Analista de Reclutamiento',
    icono: 'bi-person-lines-fill',
    descripcion: 'Gestiona candidatos y crea solicitudes de evaluación.',
    nombre: 'Camila Rojas',
    correo: 'analista@aquachile.cl',
    clave: 'analista123',
  },
  {
    rol: 'Profesional Evaluador',
    icono: 'bi-clipboard2-pulse',
    descripcion: 'Realiza evaluaciones y registra fecha y resultado.',
    nombre: 'Andrés Muñoz',
    correo: 'evaluador@aquachile.cl',
    clave: 'evaluador123',
  },
  {
    rol: 'Jefatura / Contraparte',
    icono: 'bi-briefcase',
    descripcion: 'Consulta solicitudes e indicadores del proceso.',
    nombre: 'Patricia Soto',
    correo: 'jefatura@aquachile.cl',
    clave: 'jefatura123',
  },
  {
    rol: 'Administrador Académico',
    icono: 'bi-shield-check',
    descripcion: 'Acceso completo para supervisión del MVP.',
    nombre: 'Vicente Admin',
    correo: 'admin@duoc.cl',
    clave: 'admin123',
  },
]

export function autenticar(rol, correo, clave) {
  return (
    USUARIOS.find(
      (u) => u.rol === rol && u.correo.toLowerCase() === correo.trim().toLowerCase() && u.clave === clave,
    ) || null
  )
}
