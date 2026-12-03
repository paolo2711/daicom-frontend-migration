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
const COMPROBANTE = { grupo: 'comprobante', soloSiFalla: true, icono: 'mdi-file-document-outline', color: 'info' }
export const cuantos = (n, uno, varios) => `${n} ${n === 1 ? uno : varios}`

// Un tipo de tarea nuevo es una entrada aqui. Cada clave se explica junto a la funcion que la lee.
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
    lote: { corriendo: 'Firmando QR', listas: (n) => cuantos(n, 'firmado', 'firmados'), fallidas: (n) => `${n} sin firmar` },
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
    lote: {
      corriendo: 'Sacando de la nube',
      listas: (n) => `${cuantos(n, 'sacado', 'sacados')} de la nube`,
      fallidas: (n) => `${n} sin sacar de la nube`,
    },
    textos: { removing: 'Eliminando de la nube...', success: 'Eliminado de la nube.' },
  },
  invoice: COMPROBANTE,
  dispatchguide: COMPROBANTE,
  creditnote: COMPROBANTE,
}

const tipoDe = (tarea) => TIPOS[tarea.type] || {}

// Los que pintan un icono en la fila del certificado.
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
// Al terminar pide su fila. La firma no: guardar el certificado ya la avisa.
export const refrescaSuFila = (tarea) => !!tipoDe(tarea).refrescaSuFila
// El PDF no pertenece a ningun certificado: se lleva y listo.
export const seDescarga = (tarea) => !!tipoDe(tarea).seDescarga
// Facturas, guias y notas enviadas a SUNAT: se miran en su pestaña, y la rechazada se corrige alla, no se reintenta.
export const esComprobante = (tarea) => tipoDe(tarea).grupo === 'comprobante'

// Los tipos con `lote` van en una sola fila del panel.
export const loteDe = (tarea) => tipoDe(tarea).lote || null
// Lo que se mira en su pestaña entra al panel solo si fallo; el lote que termino bien sale (`oculta`).
export const enElPanel = (tarea) => !tarea.oculta && (!tipoDe(tarea).soloSiFalla || fallida(tarea))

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

// Cancelada y descartada van aparte: no son errores. Un PDF sin revisar todavia no esta listo.
export function cuentasDe(tareas) {
  const cuantas = (condicion) => tareas.filter(condicion).length
  return {
    enCurso: cuantas(enCurso),
    porRevisar: cuantas(esperandoRevision),
    listas: cuantas((t) => terminada(t) && !conAviso(t) && !esperandoRevision(t)),
    conAviso: cuantas(conAviso),
    fallidas: cuantas(fallida),
    canceladas: cuantas((t) => t.status === 'canceled'),
    descartadas: cuantas((t) => t.status === 'discarded'),
    terminadas: cuantas((t) => !enCurso(t)),
    reintentables: cuantas(reintentable),
  }
}

// Un segmento por estado, sin frases ambiguas. Un lote dice con sus palabras que se hizo y que no.
export function resumenDe(c, {
  listas = (n) => cuantos(n, 'lista', 'listas'),
  fallidas = (n) => cuantos(n, 'fallo', 'fallos'),
} = {}) {
  return [
    c.enCurso && `${c.enCurso} en proceso`,
    c.porRevisar && `${c.porRevisar} por revisar`,
    c.listas && listas(c.listas),
    c.conAviso && `${c.conAviso} con aviso`,
    c.fallidas && fallidas(c.fallidas),
    c.canceladas && cuantos(c.canceladas, 'cancelada', 'canceladas'),
    c.descartadas && cuantos(c.descartadas, 'descartada', 'descartadas'),
  ].filter(Boolean).join(' · ')
}
