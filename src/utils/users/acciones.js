// Lo que se puede hacer con un usuario, para el menu de la tabla (click derecho y boton de la fila). Los campos
// de cada una, en utils/actions.js. A quien tiene un rol fuera de tu alcance lo cambia un administrador.
const FUERA = 'Su rol da permisos que tú no tienes'
const detalle = ([usuario]) => (usuario.a_tu_alcance ? '' : FUERA)
const disponible = ([usuario]) => usuario.a_tu_alcance

export const ACCIONES_USUARIO = [
  { clave: 'editar', grupo: 'usuario', varios: false, icono: 'mdi-pencil', texto: 'Editar', detalle, disponible },
  { clave: 'eliminar', grupo: 'peligro', varios: false, icono: 'mdi-delete', texto: 'Eliminar', detalle, disponible },
]
