// Vocabulario del panel de subidas. Lo leen la fila del listado y el panel: un
// estado nuevo se suma al grupo que le toca y los dos lo entienden.

const EN_CURSO  = ['generating', 'uploading', 'publishing', 'retrying', 'saving', 'cancelling', 'removing']
const FALLIDA   = ['error', 'cloud_error']
const TERMINADA = ['success', 'warning', 'saved']
// Las que corto el usuario: quedan a la vista hasta que las limpie.
const DETENIDA  = ['canceled', 'discarded']

// En curso y ya sin marcha atras: 'saving' copia al disco de red, 'publishing'
// da de alta el documento en el portal, 'cancelling' espera que el servidor
// conteste si alcanzo a frenar y 'removing' lo saca del portal.
const SIN_VUELTA = ['saving', 'publishing', 'cancelling', 'removing']

const TEXTOS_CONVERSION = { generating: 'Procesando Excel...', canceled: 'Cancelado por usuario.', discarded: 'Descartado.' }
const PDF_BASE = (t) => ({ href: t.url_base, icono: 'mdi-file-pdf-box', texto: t.url_base ? 'Ver PDF Base' : 'Guardado, preparando el enlace' })
const COMPROBANTE = { grupo: 'comprobante', icono: 'mdi-file-document-outline', color: 'info' }

// Un tipo de tarea nuevo es una entrada aqui. `fila`: pinta un icono en la fila del certificado.
// `refrescaSuFila`: al terminar pide su fila; la firma no, porque guardar el certificado ya la avisa.
const TIPOS = {
  sheet: {
    grupo: 'conversion', fila: true, refrescaSuFila: true, icono: 'mdi-file-excel-box', color: 'green-darken-2', enlace: PDF_BASE,
    textos: { ...TEXTOS_CONVERSION, success: 'Listo para revisión.', saving: 'Guardando...', saved: 'Guardado en el sistema' },
  },
  suelto: {
    grupo: 'conversion', seDescarga: true, icono: 'mdi-file-excel-box', color: 'green-darken-2', enlace: PDF_BASE,
    textos: { ...TEXTOS_CONVERSION, success: 'Listo para descargar.' },
  },
  qr: {
    grupo: 'firma', fila: true, icono: 'mdi-file-pdf-box', color: 'red-darken-2',
    enlace: (t) => ({ href: t.url, icono: 'mdi-cloud-check', texto: 'Ver PDF Subido' }),
    textos: {
      generating: 'Iniciando proceso...',
      uploading: 'Enviando a la red...',
      publishing: 'Publicando...',
      retrying: (t) => `Reintentando (${t.attempts || 0}/3)...`,
      success: '¡Completado!',
      canceled: 'Cancelado por usuario.',
      cancelling: 'Cancelando...',
      warning: 'Subido a la nube. Falló la copia local (archivo abierto).',
    },
  },
  nube: {
    grupo: 'baja', icono: 'mdi-cloud-remove-outline', color: 'blue-grey',
    textos: { removing: 'Eliminando de la nube...', success: 'Eliminado de la nube.' },
  },
  invoice: COMPROBANTE,
  dispatchguide: COMPROBANTE,
  creditnote: COMPROBANTE,
}

const tipoDe = (tarea) => TIPOS[tarea.type] || {}

export const TIPOS_DE_FILA = Object.keys(TIPOS).filter((tipo) => TIPOS[tipo].fila)

export const enCurso   = (tarea) => EN_CURSO.includes(tarea.status)
// Lo que corre la pestaña con su propio pedido, no el servidor: aprobar el PDF
// ('saving') y subir el PDF rescatado. Del servidor no hay avisos que pedirle.
export const enElServidor = (tarea) =>
  enCurso(tarea) && tarea.status !== 'saving' && tarea.source !== 'manual'
export const fallida   = (tarea) => FALLIDA.includes(tarea.status)
export const terminada = (tarea) => TERMINADA.includes(tarea.status)
export const detenida  = (tarea) => DETENIDA.includes(tarea.status)
// Termino, con algo que decir.
export const conAviso  = (tarea) => tarea.status === 'warning'

export const esConversion = (tarea) => tipoDe(tarea).grupo === 'conversion'
export const refrescaSuFila = (tarea) => !!tipoDe(tarea).refrescaSuFila
// El PDF no pertenece a ningun certificado: se lleva y listo.
export const seDescarga = (tarea) => !!tipoDe(tarea).seDescarga
// Facturas, guias y notas enviadas a SUNAT: se miran en su pestaña, y la rechazada se corrige alla, no se reintenta.
export const esComprobante = (tarea) => tipoDe(tarea).grupo === 'comprobante'

export const cancelable = (tarea) => enCurso(tarea) && !SIN_VUELTA.includes(tarea.status) && !esComprobante(tarea)

// Una conversion en 'success' tiene el PDF hecho y todavia sin guardar: lo que
// sigue no es cerrarla, es que alguien lo revise.
export const esperandoRevision = (tarea) =>
  esConversion(tarea) && tarea.status === 'success'

// Aprobada o descartada: su PDF temporal ya no existe.
export const yaRevisada = (tarea) => ['saved', 'discarded'].includes(tarea.status)

// Un archivo subido del navegador no se puede repetir: solo viajo una vez.
export const reintentable = (tarea) => fallida(tarea) && tarea.source !== 'manual' && !esComprobante(tarea)

export function textoDe(tarea) {
  if (fallida(tarea)) return tarea.error_msg || 'Error de conexión / servidor'
  if (tarea.step) return tarea.step
  const texto = tipoDe(tarea).textos?.[tarea.status]
  return (typeof texto === 'function' ? texto(tarea) : texto) || ''
}

// Un Excel por revisar va en ambar, como su boton: el verde es de los guardados.
export function iconoDe(tarea) {
  if (esperandoRevision(tarea)) return { icono: 'mdi-file-excel-box', color: 'amber-darken-2' }
  const { icono = 'mdi-file-pdf-box', color = 'red-darken-2' } = tipoDe(tarea)
  return { icono, color }
}

// Lo que se abre de una tarea terminada; null si no deja nada que abrir (sacar de la nube, comprobantes).
export const enlaceDe = (tarea) => tipoDe(tarea).enlace?.(tarea) || null

export const colorDeProgreso = (tarea) => (esConversion(tarea) ? 'amber-darken-2' : 'primary')
