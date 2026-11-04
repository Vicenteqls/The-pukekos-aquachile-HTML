import { describe, it, expect } from 'vitest'
import { USUARIOS, autenticar } from './usuarios'

describe('Módulo de Autenticación y Usuarios Simulados (RF01)', () => {
  it('contiene los 4 roles requeridos por el proyecto AquaChile', () => {
    expect(USUARIOS).toHaveLength(4)
    const roles = USUARIOS.map((u) => u.rol)
    expect(roles).toContain('Analista de Reclutamiento')
    expect(roles).toContain('Profesional Evaluador')
    expect(roles).toContain('Jefatura / Contraparte')
    expect(roles).toContain('Administrador Académico')
  })

  it('autentica correctamente con credenciales exactas', () => {
    const usuario = autenticar('Analista de Reclutamiento', 'analista@aquachile.cl', 'analista123')
    expect(usuario).not.toBeNull()
    expect(usuario.nombre).toBe('Camila Rojas')
    expect(usuario.rol).toBe('Analista de Reclutamiento')
  })

  it('permite autenticar ignorando mayúsculas y espacios en el correo', () => {
    const usuario = autenticar('Profesional Evaluador', '  EVALUADOR@AQUACHILE.CL  ', 'evaluador123')
    expect(usuario).not.toBeNull()
    expect(usuario.nombre).toBe('Andrés Muñoz')
  })

  it('rechaza autenticación si la contraseña es incorrecta', () => {
    const usuario = autenticar('Analista de Reclutamiento', 'analista@aquachile.cl', 'claveErronea')
    expect(usuario).toBeNull()
  })

  it('rechaza autenticación si el rol no coincide con el usuario', () => {
    const usuario = autenticar('Jefatura / Contraparte', 'analista@aquachile.cl', 'analista123')
    expect(usuario).toBeNull()
  })
})
