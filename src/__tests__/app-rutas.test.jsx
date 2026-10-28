import { describe, expect, it } from 'vitest'
import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router-dom'
import App from '../App'
import { USUARIOS } from '../data/usuarios'

const renderApp = (ruta = '/') =>
  render(
    <MemoryRouter initialEntries={[ruta]}>
      <App />
    </MemoryRouter>,
  )

async function iniciarSesion(rol) {
  await userEvent.click(screen.getByRole('radio', { name: new RegExp(rol) }))
  const u = USUARIOS.find((x) => x.rol === rol)
  await userEvent.type(screen.getByLabelText('Correo'), u.correo)
  await userEvent.type(screen.getByLabelText('Contraseña'), u.clave)
  await userEvent.click(screen.getByRole('button', { name: /Iniciar sesión/ }))
}

describe('Login por rol y rutas protegidas', () => {
  it('redirige a /login si no hay sesión', () => {
    renderApp('/solicitudes')
    expect(screen.getByText(/Elige tu rol/)).toBeInTheDocument()
  })
  it('muestra error con credenciales incorrectas', async () => {
    renderApp('/login')
    await userEvent.type(screen.getByLabelText('Correo'), 'x@y.cl')
    await userEvent.type(screen.getByLabelText('Contraseña'), 'mala')
    await userEvent.click(screen.getByRole('button', { name: /Iniciar sesión/ }))
    expect(screen.getByRole('alert')).toHaveTextContent(/Credenciales incorrectas/)
  })
  it('entra al resumen con el rol elegido y cierra sesión', async () => {
    renderApp('/login')
    await iniciarSesion('Jefatura / Contraparte')
    expect(await screen.findByText('Requieren atención (2)')).toBeInTheDocument()
    expect(screen.getByText('Patricia Soto')).toBeInTheDocument()
    await userEvent.click(screen.getByRole('button', { name: /Cerrar sesión/ }))
    expect(screen.getByText(/Elige tu rol/)).toBeInTheDocument()
  })
})

describe('Navegación entre interfaces', () => {
  it('navega con las pestañas a candidatos y solicitudes', async () => {
    renderApp('/login')
    await iniciarSesion('Analista de Reclutamiento')
    await userEvent.click(await screen.findByRole('link', { name: /Candidatos/ }))
    expect(screen.getByText('Mostrando 4 de 4 candidatos · datos simulados')).toBeInTheDocument()
    await userEvent.click(screen.getByRole('link', { name: /Solicitudes/ }))
    expect(screen.getByText('Solicitudes y Evaluaciones')).toBeInTheDocument()
  })
  it('un indicador lleva a solicitudes con el filtro aplicado', async () => {
    renderApp('/login')
    await iniciarSesion('Jefatura / Contraparte')
    await userEvent.click(await screen.findByText('Solicitudes Pendientes'))
    expect(screen.getAllByRole('row')).toHaveLength(2)
    expect(screen.getByRole('button', { name: /Pendiente/ })).toHaveAttribute('aria-pressed', 'true')
  })
  it('abrir una solicitud navega a /solicitudes/:id y Escape cierra el detalle', async () => {
    renderApp('/login')
    await iniciarSesion('Profesional Evaluador')
    await userEvent.click(await screen.findByRole('link', { name: /Solicitudes/ }))
    await userEvent.click(screen.getAllByText('Gestionar / Evaluar')[0])
    expect(screen.getByRole('dialog')).toHaveAccessibleName(/Solicitud #101/)
    await userEvent.keyboard('{Escape}')
    expect(screen.queryByRole('dialog')).toBeNull()
  })
})

describe('Enlaces directos con sesión activa', () => {
  const conSesion = (rol) =>
    sessionStorage.setItem('aquachile_usuario', JSON.stringify({ rol, nombre: 'Test', correo: 't@t.cl' }))

  it('/solicitudes/102 abre directamente el detalle de esa solicitud', () => {
    conSesion('Profesional Evaluador')
    renderApp('/solicitudes/102')
    expect(screen.getByRole('dialog')).toHaveAccessibleName(/Solicitud #102/)
  })
  it('/solicitudes/999 (inexistente) vuelve al listado sin modal', () => {
    conSesion('Profesional Evaluador')
    renderApp('/solicitudes/999')
    expect(screen.getByText('Solicitudes y Evaluaciones')).toBeInTheDocument()
    expect(screen.queryByRole('dialog')).toBeNull()
  })
  it('/solicitudes?estado=basura se trata como "Todos"', () => {
    conSesion('Profesional Evaluador')
    renderApp('/solicitudes?estado=basura')
    expect(screen.getAllByRole('row')).toHaveLength(4)
  })
  it('una ruta inexistente muestra la página 404', () => {
    conSesion('Jefatura / Contraparte')
    renderApp('/no-existe')
    expect(screen.getByText('Página no encontrada')).toBeInTheDocument()
  })
  it('con sesión, /login redirige al resumen', () => {
    conSesion('Jefatura / Contraparte')
    renderApp('/login')
    expect(screen.getByText(/Requieren atención/)).toBeInTheDocument()
  })
})

describe('Permisos en la interfaz', () => {
  it('el Analista ve los botones de gestión; la Jefatura no', async () => {
    const { unmount } = renderApp('/login')
    await iniciarSesion('Analista de Reclutamiento')
    expect(await screen.findByText('Registrar Candidato')).toBeInTheDocument()
    unmount()
    sessionStorage.clear()
    renderApp('/login')
    await iniciarSesion('Jefatura / Contraparte')
    await screen.findByText('Requieren atención (2)')
    expect(screen.queryByText('Registrar Candidato')).toBeNull()
  })
})

describe('Flujo completo: registrar candidato y crear solicitud', () => {
  it('actualiza contadores y muestra la nueva solicitud', async () => {
    renderApp('/login')
    await iniciarSesion('Analista de Reclutamiento')
    await userEvent.click(await screen.findByText('Registrar Candidato'))
    const dlg = screen.getByRole('dialog')
    await userEvent.type(within(dlg).getByLabelText(/Nombre Completo/), 'Ana Torres')
    await userEvent.type(within(dlg).getByLabelText('Correo Electrónico'), 'ana@demo.cl')
    await userEvent.type(within(dlg).getByLabelText('Teléfono'), '+56 9 1111 2222')
    await userEvent.type(within(dlg).getByLabelText('Cargo al que Postula'), 'Operadora')
    await userEvent.click(within(dlg).getByText('Guardar Candidato'))
    expect(await screen.findByText('Candidato registrado correctamente.')).toBeInTheDocument()
    expect(screen.getByText('Mostrando 5 de 5 candidatos · datos simulados')).toBeInTheDocument()

    await userEvent.click(screen.getByText('Crear Solicitud'))
    await userEvent.click(within(screen.getByRole('dialog')).getByText('Crear Solicitud'))
    expect(await screen.findByText(/Solicitud #104 creada/)).toBeInTheDocument()
    expect(screen.getAllByRole('row')).toHaveLength(5)
  })
})
