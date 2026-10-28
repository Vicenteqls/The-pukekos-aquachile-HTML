import { describe, expect, it } from 'vitest'
import { puedeEvaluar, puedeGestionarCandidatos } from '../utils/permisos'
import { USUARIOS, autenticar } from '../data/usuarios'

describe('permisos por rol', () => {
  it('Analista y Administrador gestionan candidatos', () => {
    expect(puedeGestionarCandidatos('Analista de Reclutamiento')).toBe(true)
    expect(puedeGestionarCandidatos('Administrador Académico')).toBe(true)
    expect(puedeGestionarCandidatos('Profesional Evaluador')).toBe(false)
    expect(puedeGestionarCandidatos('Jefatura / Contraparte')).toBe(false)
  })
  it('Evaluador y Administrador evalúan', () => {
    expect(puedeEvaluar('Profesional Evaluador')).toBe(true)
    expect(puedeEvaluar('Administrador Académico')).toBe(true)
    expect(puedeEvaluar('Analista de Reclutamiento')).toBe(false)
    expect(puedeEvaluar('Jefatura / Contraparte')).toBe(false)
  })
})

describe('autenticar', () => {
  it('acepta las credenciales de cada rol', () => {
    USUARIOS.forEach((u) => expect(autenticar(u.rol, u.correo, u.clave)).toEqual(u))
  })
  it('ignora mayúsculas y espacios en el correo', () => {
    const u = USUARIOS[0]
    expect(autenticar(u.rol, `  ${u.correo.toUpperCase()} `, u.clave)).not.toBeNull()
  })
  it('rechaza clave incorrecta', () => {
    expect(autenticar(USUARIOS[0].rol, USUARIOS[0].correo, 'mala')).toBeNull()
  })
  it('no permite usar las credenciales de otro rol', () => {
    expect(autenticar(USUARIOS[0].rol, USUARIOS[1].correo, USUARIOS[1].clave)).toBeNull()
  })
})
