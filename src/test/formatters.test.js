import { describe, it, expect } from 'vitest'
import { formatearResponsable } from '../utils/formatters'

describe('formatearResponsable (Simplificación de información - Requerimiento 7)', () => {
  it('debe separar correctamente el nombre esencial del cargo o especialidad', () => {
    const resultado = formatearResponsable('Ps. Camila Vargas (Evaluadora Senior)')
    expect(resultado.nombre).toBe('Ps. Camila Vargas')
    expect(resultado.complemento).toBe('Evaluadora Senior')
  })

  it('debe manejar evaluadores externos u otros sufijos entre paréntesis', () => {
    const resultado = formatearResponsable('Ps. Rodrigo Muñoz (Evaluador Externo)')
    expect(resultado.nombre).toBe('Ps. Rodrigo Muñoz')
    expect(resultado.complemento).toBe('Evaluador Externo')
  })

  it('debe devolver el nombre completo si no hay paréntesis o formato no coincide', () => {
    const resultado = formatearResponsable('Ps. Valentina Soto')
    expect(resultado.nombre).toBe('Ps. Valentina Soto')
    expect(resultado.complemento).toBe('')

    const casoEspecial = formatearResponsable('(Sin Nombre)')
    expect(casoEspecial.nombre).toBe('(Sin Nombre)')
  })

  it('debe manejar valores nulos, indefinidos o vacíos sin fallar', () => {
    expect(formatearResponsable(null).nombre).toBe('-')
    expect(formatearResponsable(undefined).nombre).toBe('-')
    expect(formatearResponsable('').nombre).toBe('-')
  })
})
