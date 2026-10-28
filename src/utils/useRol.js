import { useOutletContext } from 'react-router-dom'

// Rol del usuario autenticado, entregado por MainLayout vía <Outlet context>
export function useRol() {
  return useOutletContext().rol
}
