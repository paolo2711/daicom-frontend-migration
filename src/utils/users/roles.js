// Administrador no es un rol (`User.es_admin`), pero en pantalla se elige en la misma lista que los roles.
export const ROL_ADMINISTRADOR = -2
export const conAdministrador = (roles) => [{ id: ROL_ADMINISTRADOR, name: 'Administrador', codigos: [] }, ...roles]

export const rolDe = (usuario) => (usuario.es_admin ? ROL_ADMINISTRADOR : usuario.rol)
export const camposDeRol = (elegido) => (elegido === ROL_ADMINISTRADOR
  ? { es_admin: true, rol: null }
  : { es_admin: false, rol: elegido })

// Para el :item-props de un selector de roles: solo un administrador asigna Administrador o ve a quienes lo tienen.
export const propsDeRol = (esAdmin, razon) => (rol) => (
  rol.id === ROL_ADMINISTRADOR && !esAdmin ? { disabled: true, subtitle: razon } : {})

// El de asignar: tampoco va un rol que da mas de lo que tiene quien asigna (`a_tu_alcance` del back).
export const propsParaAsignar = (esAdmin) => (rol) => {
  if (rol.id === ROL_ADMINISTRADOR) return propsDeRol(esAdmin, 'Solo un administrador puede asignarlo')(rol)
  return rol.a_tu_alcance ? {} : { disabled: true, lines: 'two', subtitle: 'Da permisos que tú no tienes: lo asigna un administrador' }
}
