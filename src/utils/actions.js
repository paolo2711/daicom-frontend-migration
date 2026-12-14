import { OTRA_PESTANA, SE_IMPRIME_AQUI } from '@/utils/pdf'
import { useAuthStore } from '@/stores/authStore'
import { permisosDe } from '@/utils/permissions'

// Una lista de acciones de pantalla (certificados, ordenes...) aplicada a las
// filas sobre las que se va a actuar, lista para la barra de seleccion y el
// menu. Cada accion de la lista lleva:
//   clave, grupo   el menu separa un grupo del siguiente
//   varios         si sirve para mas de una fila; si no, con varias va en gris
//   visible        (filas) => si corresponde al estado de alguna; si no, no
//                  aparece (Restaurar en uno vivo). Sin el, siempre
//   disponible     (filas) => si se puede ya; si no, va en gris: corresponde
//                  pero falta un paso (Firmar QR sin Excel). Sin el, siempre
//   permiso        sin el, no aparece
//   icono, texto, detalle   fijos o (filas, puede) => ..., para que digan lo que
//                  va a pasar ("Reemplazar Excel", "Ver" a quien no edita)

// Manda el PDF de la fila (`pdfDe`: su direccion) a la impresora. En un celular va apagado y dice por que.
export const imprimir = (pdfDe, grupo = 'ver') => ({
  clave: 'imprimir', grupo, varios: false, icono: 'mdi-printer', texto: 'Imprimir',
  detalle: SE_IMPRIME_AQUI ? '' : 'Solo desde una computadora',
  disponible: ([fila]) => SE_IMPRIME_AQUI && Boolean(pdfDe(fila)),
})

// Abrir, descargar e imprimir el PDF de la fila; las hace usePdfActions.
export function accionesDelPdf (pdfDe, grupo = 'ver') {
  const tiene = ([fila]) => Boolean(pdfDe(fila))
  return [
    { clave: 'pdf', grupo, varios: false, icono: 'mdi-open-in-new', texto: OTRA_PESTANA, disponible: tiene },
    { clave: 'descargar', grupo, varios: false, icono: 'mdi-download', texto: 'Descargar PDF', disponible: tiene },
    imprimir(pdfDe, grupo),
  ]
}

// Copia lo emitido a un formulario nuevo. `sirve`: si el formulario de hoy puede leerlo.
export const usarComoPlantilla = (sirve) => ({
  clave: 'plantilla', grupo: 'trabajo', varios: false,
  icono: 'mdi-content-copy', texto: 'Usar como plantilla',
  detalle: ([fila]) => (sirve(fila) ? '' : 'Solo lectura'),
  disponible: ([fila]) => sirve(fila),
})

const valor = (campo, filas, puede) => (typeof campo === 'function' ? campo(filas, puede) : campo)

// `permiso`: un codigo del catalogo, varios (alcanza uno) o una funcion de las filas que los devuelve.
export function accionesPara(lista, filas) {
  if (!filas.length) return []
  const { puede } = permisosDe(useAuthStore().user)
  return lista
    .filter(a => (!a.permiso || puede(...[].concat(valor(a.permiso, filas))))
      && (!a.visible || a.visible(filas)))
    .map(a => ({
      clave: a.clave,
      grupo: a.grupo,
      varios: a.varios,
      icono: valor(a.icono, filas, puede),
      texto: valor(a.texto, filas, puede),
      detalle: valor(a.detalle, filas, puede),
      disabled: (filas.length > 1 && !a.varios) || Boolean(a.disponible && !a.disponible(filas)),
    }))
}
