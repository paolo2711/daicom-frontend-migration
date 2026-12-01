import { accionesDelPdf, usarComoPlantilla } from '@/utils/actions'
import { delFormatoVigente, vivo } from '@/utils/documents/estado'

// Lo que se puede hacer con un documento, para el menu de la tabla (click
// derecho y boton de la fila). Los campos de cada una, en utils/actions.js.
// Uno anulado solo se ve o se usa de plantilla.

export const ACCIONES_DOCUMENTO = [
  ...accionesDelPdf(documento => documento.pdf_file, 'documento'),
  {
    clave: 'editar', grupo: 'documento', varios: false,
    icono: 'mdi-pencil', texto: 'Editar',
    detalle: ([documento]) => (delFormatoVigente(documento) ? '' : 'Solo lectura'),
    visible: ([documento]) => vivo(documento),
    disponible: ([documento]) => delFormatoVigente(documento),
  },
  { ...usarComoPlantilla(delFormatoVigente), grupo: 'documento' },
  {
    clave: 'crear-orden', grupo: 'documento', varios: false,
    icono: 'mdi-file-document-plus', texto: 'Crear orden',
    // Cuales pasan lo decide el back (pasa_a_orden en apps/documents/cotizacion.py).
    visible: ([documento]) => documento.pasa_a_orden,
  },
  {
    clave: 'anular', grupo: 'peligro', varios: false,
    icono: 'mdi-cancel', texto: 'Anular',
    visible: ([documento]) => vivo(documento),
  },
]
