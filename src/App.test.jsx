import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { cleanup, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import App from './App'
import { USUARIOS } from './data/usuarios'

function renderAt(path = '/') {
  window.history.replaceState({}, '', path)
  return render(<App />)
}

async function iniciarSesion(user, rol) {
  const usuario = USUARIOS.find((item) => item.rol === rol)
  await user.click(screen.getByRole('radio', { name: new RegExp(rol) }))
  await user.type(screen.getByLabelText('Correo'), usuario.correo)
  await user.type(screen.getByLabelText('Contraseña'), usuario.clave)
  await user.click(screen.getByRole('button', { name: /iniciar sesión/i }))
}

describe('Rutas y acceso por rol', () => {
  beforeEach(() => {
    sessionStorage.clear()
    window.history.replaceState({}, '', '/')
  })

  afterEach(() => {
    cleanup()
  })

  it('redirige al login al abrir una ruta interna sin sesión', () => {
    renderAt('/solicitudes')

    expect(screen.getByRole('radiogroup', { name: /rol de usuario/i })).toBeInTheDocument()
  })

  it('muestra un error al ingresar credenciales inválidas', async () => {
    const user = userEvent.setup()
    renderAt('/login')

    await user.type(screen.getByLabelText('Correo'), 'invalido@aquachile.cl')
    await user.type(screen.getByLabelText('Contraseña'), 'incorrecta')
    await user.click(screen.getByRole('button', { name: /iniciar sesión/i }))

    expect(screen.getByRole('alert')).toHaveTextContent(/credenciales incorrectas/i)
  })

  it('inicia sesión con el rol seleccionado y permite cerrar la sesión', async () => {
    const user = userEvent.setup()
    renderAt('/login')

    await iniciarSesion(user, 'Analista de Reclutamiento')

    expect(await screen.findByRole('heading', { name: /dashboard de evaluación psicolaboral/i })).toBeInTheDocument()
    expect(screen.getByText('Camila Rojas')).toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: /cerrar sesión/i }))

    expect(screen.getByRole('radiogroup', { name: /rol de usuario/i })).toBeInTheDocument()
  })

  it('muestra acciones de gestión al analista y las oculta a la jefatura', async () => {
    const user = userEvent.setup()
    const { unmount } = renderAt('/login')

    await iniciarSesion(user, 'Analista de Reclutamiento')
    expect(await screen.findByRole('button', { name: /registrar candidato/i })).toBeInTheDocument()

    unmount()
    sessionStorage.clear()
    renderAt('/login')

    const userJefatura = userEvent.setup()
    await iniciarSesion(userJefatura, 'Jefatura / Contraparte')

    expect(await screen.findByRole('heading', { name: /dashboard de evaluación psicolaboral/i })).toBeInTheDocument()
    expect(screen.queryByRole('button', { name: /registrar candidato/i })).not.toBeInTheDocument()
  })

  it('muestra la página 404 para rutas inexistentes con sesión activa', () => {
    sessionStorage.setItem(
      'aquachile_usuario',
      JSON.stringify({
        nombre: 'Patricia Soto',
        rol: 'Jefatura / Contraparte',
        correo: 'jefatura@aquachile.cl'
      })
    )
    renderAt('/ruta-inexistente')

    expect(screen.getByText(/página no encontrada/i)).toBeInTheDocument()
  })
})
