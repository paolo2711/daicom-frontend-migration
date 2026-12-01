import { useDownload } from '@/composables/useDownload'
import { abrirEnOtraPestana, imprimirPdf } from '@/utils/pdf'

// Lo que hacen las acciones de accionesDelPdf (utils/actions.js), igual en cada lista.
export const CLAVES_DEL_PDF = ['pdf', 'descargar', 'imprimir']

export function usePdfActions() {
  const { descargar } = useDownload()

  return function delPdf (clave, url, nombre) {
    if (clave === 'pdf') return abrirEnOtraPestana(url)
    if (clave === 'descargar') return descargar(url, nombre, 'el PDF')
    return imprimirPdf(url)
  }
}
