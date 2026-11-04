import Dexie from 'dexie'
import { USUARIOS } from '../data/usuarios'

export const db = new Dexie('AquaChilePsicolaboral_DB')

// Definición del esquema de la base de datos IndexedDB
db.version(1).stores({
  candidatos: 'id, nombre, correo, cargoPostula, familiaCargo',
  solicitudes: 'id, candidatoId, cargo, familiaCargo, estado, fechaSolicitud, responsable',
  usuarios: 'rol, correo'
})

export const CANDIDATOS_SEMILLA = [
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
    nombre: 'Javiera Paz Cárdenas Mansilla',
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

export const SOLICITUDES_SEMILLA = [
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
    observaciones: 'Candidato citado para evaluación psicológica online el próximo lunes.'
  }
]

// Función para inicializar y sembrar datos si las tablas están vacías
export async function inicializarDB() {
  try {
    const cantCandidatos = await db.candidatos.count()
    if (cantCandidatos === 0) {
      await db.candidatos.bulkPut(CANDIDATOS_SEMILLA)
    }

    const cantSolicitudes = await db.solicitudes.count()
    if (cantSolicitudes === 0) {
      await db.solicitudes.bulkPut(SOLICITUDES_SEMILLA)
    }

    const cantUsuarios = await db.usuarios.count()
    if (cantUsuarios === 0) {
      await db.usuarios.bulkPut(USUARIOS)
    }
  } catch (err) {
    console.warn('IndexedDB inicialización con fallback:', err)
  }
}

// Restablecer la base de datos a sus datos de prueba originales
export async function restablecerDB() {
  try {
    await db.candidatos.clear()
    await db.solicitudes.clear()
    await db.usuarios.clear()
    await db.candidatos.bulkPut(CANDIDATOS_SEMILLA)
    await db.solicitudes.bulkPut(SOLICITUDES_SEMILLA)
    await db.usuarios.bulkPut(USUARIOS)
  } catch (err) {
    console.warn('Error al restablecer IndexedDB:', err)
  }
}
