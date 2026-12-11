import { accionesDelPdf, accionesPara, usarComoPlantilla } from '@/utils/actions'
import { CURRENT_DISPATCH_GUIDE_SCHEMA, CURRENT_INVOICE_SCHEMA } from '@/utils/billing/billingDefaults'
import { ORIGEN } from '@/utils/billing/facturas'
import { bajaPendienteEnSol } from '@/utils/billing/guias'
import { ACEPTADA, ENVIADA, POR_ENVIAR, REVISAR, fueraDePlazo } from '@/utils/billing/sunat'
import { mismoFormato } from '@/utils/version'

const delFormato = (vigente) => (comprobante) => mismoFormato(comprobante.schema_version, vigente)

// Lo que se puede hacer con una guia emitida, para el menu de la tabla. Los campos, en utils/actions.js.
// Las que SUNAT tiene o pudo tener se anulan dando la baja en SOL; la que no llego, solo en la app.
const SE_ANULAN = [ACEPTADA, POR_ENVIAR, REVISAR]

export const VER_INFORMACION = 'Ver información'

export const ACCIONES_GUIA = [
  {
    clave: 'info', grupo: 'ver', varios: false,
    icono: 'mdi-information-outline', texto: VER_INFORMACION,
  },
  ...accionesDelPdf(guia => guia.pdf),
  {
    clave: 'xml', grupo: 'ver', varios: false,
    icono: 'mdi-file-code-outline', texto: 'Descargar XML',
    disponible: ([guia]) => Boolean(guia.xml),
  },
  {
    clave: 'cdr', grupo: 'ver', varios: false,
    icono: 'mdi-file-check-outline', texto: 'Descargar CDR',
    disponible: ([guia]) => Boolean(guia.cdr),
  },
  {
    clave: 'consultar', grupo: 'trabajo', varios: false, permiso: 'guias.emitir',
    icono: 'mdi-refresh', texto: 'Preguntar a SUNAT',
    visible: ([guia]) => guia.estado === ENVIADA,
  },
  {
    clave: 'reintentar', grupo: 'trabajo', varios: false, permiso: 'guias.emitir',
    icono: 'mdi-send', texto: 'Reintentar envío',
    visible: ([guia]) => guia.estado === POR_ENVIAR && !fueraDePlazo(guia.reintentar_hasta),
  },
  { ...usarComoPlantilla(delFormato(CURRENT_DISPATCH_GUIDE_SCHEMA)), permiso: 'guias.emitir' },
  {
    clave: 'baja-en-sol', grupo: 'trabajo', varios: false, permiso: 'guias.anular',
    icono: 'mdi-check-circle-outline', texto: 'Ya la di de baja en SOL',
    visible: ([guia]) => bajaPendienteEnSol(guia),
  },
  {
    clave: 'anular', grupo: 'peligro', varios: false, permiso: 'guias.anular',
    icono: 'mdi-cancel', texto: 'Anular',
    visible: ([guia]) => SE_ANULAN.includes(guia.estado),
  },
]

// Lo que se puede hacer con una factura en la pestaña Facturas. La emitida ante SUNAT no se edita ni se borra.
const emitida = ([factura]) => factura.origen === ORIGEN.APP

export const ACCIONES_FACTURA = [
  {
    clave: 'info', grupo: 'ver', varios: false,
    icono: 'mdi-information-outline', texto: VER_INFORMACION,
    visible: ([factura]) => factura.es_fiscal,
  },
  ...accionesDelPdf(factura => factura.pdf_url),
  {
    clave: 'xml', grupo: 'ver', varios: false,
    icono: 'mdi-file-code-outline', texto: 'Descargar XML',
    visible: emitida, disponible: ([factura]) => Boolean(factura.xml),
  },
  {
    clave: 'cdr', grupo: 'ver', varios: false,
    icono: 'mdi-file-check-outline', texto: 'Descargar CDR',
    visible: emitida, disponible: ([factura]) => Boolean(factura.cdr),
  },
  {
    clave: 'consultar', grupo: 'trabajo', varios: false, permiso: ['facturas.emitir', 'facturas.subir'],
    icono: 'mdi-refresh', texto: 'Preguntar a SUNAT',
    visible: ([factura]) => factura.baja_en_proceso,
  },
  {
    clave: 'reintentar', grupo: 'trabajo', varios: false, permiso: 'facturas.emitir',
    icono: 'mdi-send', texto: 'Reintentar envío',
    visible: ([factura]) => factura.estado_sunat === POR_ENVIAR && !fueraDePlazo(factura.reintentar_hasta),
  },
  { ...usarComoPlantilla(delFormato(CURRENT_INVOICE_SCHEMA)), visible: emitida, permiso: 'facturas.emitir' },
  {
    clave: 'abonos', grupo: 'trabajo', varios: false, permiso: 'facturas.cobrar',
    icono: 'mdi-cash-plus', texto: 'Abonos',
  },
  {
    clave: 'editar', grupo: 'trabajo', varios: false,
    permiso: ([factura]) => (factura.es_fiscal ? 'facturas.subir' : 'facturas.cobrar'),
    icono: 'mdi-pencil', texto: 'Editar factura',
    visible: ([factura]) => factura.se_edita,
  },
  {
    clave: 'desvincular', grupo: 'trabajo', varios: false, permiso: 'facturas.subir',
    icono: 'mdi-link-off', texto: 'Desvincular una orden',
    visible: ([factura]) => factura.ordenes_vinculadas.length > 0,
  },
  {
    clave: 'nota', grupo: 'peligro', varios: false, permiso: ['facturas.emitir', 'facturas.anular'],
    icono: 'mdi-file-undo-outline', texto: 'Nota de crédito',
    visible: ([factura]) => factura.lleva_nota,
  },
  {
    clave: 'anular', grupo: 'peligro', varios: false, permiso: 'facturas.anular',
    icono: 'mdi-cancel', texto: 'Anular',
    visible: ([factura]) => factura.se_puede_anular,
  },
  {
    clave: 'eliminar', grupo: 'peligro', varios: false, permiso: 'facturas.eliminar',
    icono: 'mdi-delete', texto: 'Eliminar factura',
    visible: ([factura]) => factura.se_elimina,
  },
]

// Las del menu y las del panel son las mismas.
export const accionesDeGuia = (filas) => accionesPara(ACCIONES_GUIA, filas)
export const accionesDeFactura = (filas) => accionesPara(ACCIONES_FACTURA, filas)
