// Datos ficticios para el MVP académico (Sección 6.1 del caso)
export const FAMILIAS_CARGO = [
  'Operaciones Centros de Cultivo',
  'Planta de Procesos',
  'Mantenimiento y Salud de Peces',
  'Administración y Logística'
]

export const RESPONSABLES_EVALUADORES = [
  'Ps. Camila Vargas (Evaluadora Senior)',
  'Ps. Rodrigo Muñoz (Evaluador Externo)',
  'Ps. Valentina Soto (Selección Sur)'
]

export const CANDIDATOS_INICIALES = [
  {
    id: 1,
    nombre: 'Matías Alejandro Oyarzún Soto',
    correo: 'm.oyarzun.ficticio@correo-demo.cl',
    telefono: '+56 9 8412 3301',
    cargoPostula: 'Jefe de Centro de Cultivo Agua Mar',
    familiaCargo: 'Operaciones Centros de Cultivo'
  },
  {
    id: 2,
    nombre: 'Javiera Pazárdenas Mansilla',
    correo: 'j.cardenas.ficticio@correo-demo.cl',
    telefono: '+56 9 7654 1190',
    cargoPostula: 'Supervisor(a) de Aseguramiento de Calidad',
    familiaCargo: 'Planta de Procesos'
  },
  {
    id: 3,
    nombre: 'Sebastián Ignacio Almonacid Vera',
    correo: 's.almonacid.ficticio@correo-demo.cl',
    telefono: '+56 9 6120 9984',
    cargoPostula: 'Técnico en Mantención Electromecánica',
    familiaCargo: 'Mantenimiento y Salud de Peces'
  },
  {
    id: 4,
    nombre: 'Constanza Belén Ulloa Santana',
    correo: 'c.ulloa.ficticio@correo-demo.cl',
    telefono: '+56 9 9341 5528',
    cargoPostula: 'Coordinador(a) de Despacho y Frigorífico',
    familiaCargo: 'Administración y Logística'
  }
]

export const SOLICITUDES_INICIALES = [
  {
    id: 101,
    candidatoId: 1,
    cargo: 'Jefe de Centro de Cultivo Agua Mar',
    familiaCargo: 'Operaciones Centros de Cultivo',
    fechaSolicitud: '2026-10-05',
    estado: 'Finalizada',
    responsable: 'Ps. Camila Vargas (Evaluadora Senior)',
    fechaEvaluacion: '2026-10-09',
    resultadoEvaluacion: 'Recomendable',
    observaciones:
      'Alta capacidad de liderazgo en condiciones climáticas adversas y sólido manejo de protocolos de bioseguridad.'
  },
  {
    id: 102,
    candidatoId: 2,
    cargo: 'Supervisor(a) de Aseguramiento de Calidad',
    familiaCargo: 'Planta de Procesos',
    fechaSolicitud: '2026-10-12',
    estado: 'En proceso',
    responsable: 'Ps. Valentina Soto (Selección Sur)',
    fechaEvaluacion: '2026-10-15',
    resultadoEvaluacion: '',
    observaciones:
      'Entrevista por competencias realizada. Pendiente revisión de test proyectivo e informe final.'
  },
  {
    id: 103,
    candidatoId: 3,
    cargo: 'Técnico en Mantención Electromecánica',
    familiaCargo: 'Mantenimiento y Salud de Peces',
    fechaSolicitud: '2026-10-14',
    estado: 'Pendiente',
    responsable: 'Ps. Rodrigo Muñoz (Evaluador Externo)',
    fechaEvaluacion: '',
    resultadoEvaluacion: '',
    observaciones: 'Candidato citado para evaluación online el próximo lunes.'
  }
]
