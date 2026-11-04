import { describe, it, expect, beforeEach } from 'vitest'
import {
  db,
  inicializarDB,
  restablecerDB,
  CANDIDATOS_SEMILLA,
  SOLICITUDES_SEMILLA
} from './db'

describe('Capa de Base de Datos IndexedDB (AquaChilePsicolaboral_DB)', () => {
  beforeEach(async () => {
    await restablecerDB()
  })

  it('inicializa y siembra candidatos y solicitudes en las tablas', async () => {
    await inicializarDB()

    const candidatos = await db.candidatos.toArray()
    const solicitudes = await db.solicitudes.toArray()

    expect(candidatos.length).toBeGreaterThanOrEqual(CANDIDATOS_SEMILLA.length)
    expect(solicitudes.length).toBeGreaterThanOrEqual(SOLICITUDES_SEMILLA.length)
  })

  it('permite insertar un nuevo candidato persistente en la tabla candidatos', async () => {
    const nuevoCandidato = {
      id: 999,
      nombre: 'Claudio Miranda',
      correo: 'claudio@aquachile.cl',
      telefono: '+56 9 7788 9900',
      cargoPostula: 'Capitán de Barco de Transporte',
      familiaCargo: 'Operaciones Centros de Cultivo'
    }

    await db.candidatos.put(nuevoCandidato)
    const encontrado = await db.candidatos.get(999)

    expect(encontrado).not.toBeUndefined()
    expect(encontrado.nombre).toBe('Claudio Miranda')
    expect(encontrado.cargoPostula).toBe('Capitán de Barco de Transporte')
  })

  it('permite actualizar el estado y dictamen de una solicitud en la tabla solicitudes', async () => {
    await db.solicitudes.update(101, {
      estado: 'Finalizada',
      resultadoEvaluacion: 'Recomendable con observaciones'
    })

    const actualizada = await db.solicitudes.get(101)
    expect(actualizada.resultadoEvaluacion).toBe('Recomendable con observaciones')
  })

  it('restablece la base de datos a sus datos de prueba originales', async () => {
    await db.candidatos.put({ id: 888, nombre: 'Temporal' })
    await restablecerDB()

    const temp = await db.candidatos.get(888)
    expect(temp).toBeUndefined()

    const total = await db.candidatos.count()
    expect(total).toBe(CANDIDATOS_SEMILLA.length)
  })
})
