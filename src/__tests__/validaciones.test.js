import { describe, expect, it } from 'vitest'
import { validarCandidato, validarEvaluacion, validarSolicitud } from '../utils/validaciones'

const candidatoOk = { nombre: 'Pedro Pérez', correo: 'pedro@demo.cl', telefono: '+56 9 1234 5678', cargoPostula: 'Operador' }

describe('validarCandidato', () => {
  it('no devuelve errores con datos válidos', () => {
    expect(validarCandidato(candidatoOk)).toEqual({})
  })
  it('exige nombre, correo, teléfono y cargo', () => {
    const e = validarCandidato({ nombre: '', correo: '', telefono: '', cargoPostula: '' })
    expect(Object.keys(e).sort()).toEqual(['cargoPostula', 'correo', 'nombre', 'telefono'])
  })
  it.each(['sin-arroba', 'a@b', 'a b@c.cl'])('rechaza el correo inválido %s', (correo) => {
    expect(validarCandidato({ ...candidatoOk, correo }).correo).toBeDefined()
  })
  it('rechaza teléfonos con letras o muy cortos', () => {
    expect(validarCandidato({ ...candidatoOk, telefono: 'abc12345' }).telefono).toBeDefined()
    expect(validarCandidato({ ...candidatoOk, telefono: '123' }).telefono).toBeDefined()
  })
})

describe('validarSolicitud', () => {
  const ok = { candidatoId: 1, cargo: 'Supervisor', fechaSolicitud: '2026-10-01' }
  it('acepta una solicitud válida', () => {
    expect(validarSolicitud(ok, '2026-10-27')).toEqual({})
  })
  it('exige candidato, cargo y fecha', () => {
    const e = validarSolicitud({ candidatoId: '', cargo: ' ', fechaSolicitud: '' })
    expect(Object.keys(e).sort()).toEqual(['candidatoId', 'cargo', 'fechaSolicitud'])
  })
  it('rechaza fechas futuras', () => {
    expect(validarSolicitud({ ...ok, fechaSolicitud: '2026-12-01' }, '2026-10-27').fechaSolicitud).toMatch(/futura/)
  })
})

describe('validarEvaluacion', () => {
  it('no exige fecha ni resultado si no está finalizada', () => {
    expect(validarEvaluacion({ estado: 'En proceso', fechaEvaluacion: '', resultadoEvaluacion: '' })).toEqual({})
  })
  it('exige fecha y resultado para finalizar', () => {
    const e = validarEvaluacion({ estado: 'Finalizada', fechaEvaluacion: '', resultadoEvaluacion: '' })
    expect(Object.keys(e).sort()).toEqual(['fechaEvaluacion', 'resultadoEvaluacion'])
  })
  it('permite finalizar con todos los datos', () => {
    expect(validarEvaluacion({ estado: 'Finalizada', fechaEvaluacion: '2026-10-20', resultadoEvaluacion: 'Recomendable' })).toEqual({})
  })
})
