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

const cuantos = (n, uno, varios) => `${n} ${n === 1 ? uno : varios}`
const TEXTOS_CONVERSION = { generating: 'Convirtiendo el Excel', canceled: 'Cancelado por usuario.', discarded: 'Descartado.' }
const LOTE_CONVERSION = { corriendo: 'Convirtiendo', listas: (n) => cuantos(n, 'convertido', 'convertidos') }
const COMPROBANTE = { grupo: 'comprobante', soloSiFalla: true, noSeCancela: true }

// Un tipo de tarea nuevo es una entrada aqui. Cada clave se explica junto a la funcion que la lee.
const TIPOS = {
  sheet: {
    grupo: 'conversion', fila: true, refrescaSuFila: true, lote: LOTE_CONVERSION, hechas: (n) => cuantos(n, 'guardado', 'guardados'),
    textos: { ...TEXTOS_CONVERSION, success: 'Listo para revisar', saving: 'Guardando...', saved: 'Guardado en el sistema' },
  },
  suelto: {
    grupo: 'conversion', seDescarga: true, lote: LOTE_CONVERSION,
    textos: { ...TEXTOS_CONVERSION, success: 'Listo para descargar' },
  },
  qr: {
    grupo: 'firma', fila: true, lote: { corriendo: 'Firmando' }, hechas: (n) => cuantos(n, 'firmado', 'firmados'),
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
    grupo: 'baja', lote: { corriendo: 'Sacando' }, hechas: (n) => `${cuantos(n, 'sacado', 'sacados')} de la nube`,
    textos: { removing: 'Eliminando de la nube...', success: 'Eliminado de la nube.' },
  },
  invoice: { ...COMPROBANTE, abreEn: 'billing-invoices' },
  dispatchguide: { ...COMPROBANTE, abreEn: 'billing-dispatch-guides' },
  creditnote: { ...COMPROBANTE, abreEn: 'billing-invoices' },
  consulta: {
    grupo: 'comprobante', abreEn: 'billing-invoices', abreComo: 'invoice', lote: { corriendo: 'Consultando' },
    hechas: (n) => `${cuantos(n, 'consultada', 'consultadas')} en SUNAT`,
    textos: { generating: 'Consultando en SUNAT', cancelling: 'Cancelando...' },
  },
}

// Un bloque del panel por grupo, siempre en este orden: un bloque no se mueve cuando vas a tocarlo.
const BLOQUES = [
  { grupo: 'conversion', nombre: 'Excel', porReintentar: (n) => `Reintentar los ${n}` },
  { grupo: 'firma', nombre: 'Firma QR', porReintentar: (n) => `Reintentar las ${n}` },
  { grupo: 'baja', nombre: 'Sacar de la nube', porReintentar: (n) => `Reintentar las ${n}` },
  { grupo: 'comprobante', nombre: 'Facturación' },
]

const tipoDe = (tarea) => TIPOS[tarea.type] || {}

// Los que pintan un icono en la fila del certificado.
export const TIPOS_DE_FILA = Object.keys(TIPOS).filter((tipo) => TIPOS[tipo].fila)

export const enCurso   = (tarea) => EN_CURSO.includes(tarea.status)
// Aprobar el PDF revisado: lo corre la pestaña de quien revisa, con su propio pedido.
const aprobando = (tarea) => tarea.status === 'saving'
// Aprobar no es parte de la tanda.
export const enTanda   = (tarea) => enCurso(tarea) && !aprobando(tarea)
// Lo que se le pregunta al servidor al recargar: aprobar y subir el PDF rescatado los corre la pestaña.
export const enElServidor = (tarea) => enCurso(tarea) && !aprobando(tarea) && tarea.source !== 'manual'
export const fallida   = (tarea) => FALLIDA.includes(tarea.status)
export const terminada = (tarea) => TERMINADA.includes(tarea.status)
const detenida  = (tarea) => DETENIDA.includes(tarea.status)
// Termino, con algo que decir.
export const conAviso  = (tarea) => tarea.status === 'warning'

export const esConversion = (tarea) => tipoDe(tarea).grupo === 'conversion'
// Al terminar pide su fila. La firma no: guardar el certificado ya la avisa.
export const refrescaSuFila = (tarea) => !!tipoDe(tarea).refrescaSuFila
// El PDF no pertenece a ningun certificado: se lleva y listo.
export const seDescarga = (tarea) => !!tipoDe(tarea).seDescarga
// Lo de Facturacion se mira en su pestaña: lo que falla se corrige o se consulta alla, no se reintenta.
const esComprobante = (tarea) => tipoDe(tarea).grupo === 'comprobante'

// Los tipos con `lote` corren en tandas: una barra por tanda y una linea para lo hecho.
const loteDe = (tarea) => tipoDe(tarea).lote || null
// Lo que la tanda ya termino, salga como salga despues.
const listasDe = (corrida) => corrida.filter((t) => !enTanda(t) && !fallida(t)).length
// Lo que se mira en su pestaña entra solo si fallo. Lo cancelado o descartado lo decidio el usuario: sale.
export const enElPanel = (tarea) => !tarea.oculta && !detenida(tarea) && (!tipoDe(tarea).soloSiFalla || fallida(tarea))

// El envio a SUNAT no se frena: la factura ya tiene su numero.
const cancelable = (tarea) => enCurso(tarea) && !SIN_VUELTA.includes(tarea.status) && !tipoDe(tarea).noSeCancela

// Una conversion en 'success' tiene el PDF hecho y todavia sin guardar: lo que
// sigue no es cerrarla, es que alguien lo revise.
export const esperandoRevision = (tarea) =>
  esConversion(tarea) && tarea.status === 'success'
// La cola del visor: lo que espera y lo que se esta aprobando.
export const porRevisar = (tarea) => esperandoRevision(tarea) || aprobando(tarea)

// Aprobada o descartada: su PDF temporal ya no existe.
export const yaRevisada = (tarea) => ['saved', 'discarded'].includes(tarea.status)

// Un archivo subido del navegador no se puede repetir: solo viajo una vez.
export const reintentable = (tarea) => fallida(tarea) && tarea.source !== 'manual' && !esComprobante(tarea)

// Donde se corrige: su pestaña de Facturacion, que lo abre en su panel (useOpenFromQuery). La consulta abre su factura.
export const rutaDe = (tarea) => {
  const { abreEn, abreComo = tarea.type } = tipoDe(tarea)
  return abreEn ? { name: abreEn, query: { abrir: `${abreComo}-${tarea.id}` } } : null
}

// Las tareas que se resuelven en el panel de un comprobante: la suya y las que se abren como el.
export const tiposQueAbre = (tipo) => Object.keys(TIPOS).filter((t) => t === tipo || TIPOS[t].abreComo === tipo)

export function textoDe(tarea) {
  if (fallida(tarea)) return tarea.error_msg || 'Error de conexión / servidor'
  if (tarea.step) return tarea.step
  const texto = tipoDe(tarea).textos?.[tarea.status]
  return (typeof texto === 'function' ? texto(tarea) : texto) || ''
}

// Salio bien y no espera nada: va en la linea de su tipo, no en una fila.
export const hecha = (tarea) => terminada(tarea) && !conAviso(tarea) && !esperandoRevision(tarea)

// La tanda que corre de un tipo por lote: las tareas que entraron a la tanda de las que siguen corriendo.
function corridaDe(tareas, tipo) {
  const delTipo = tareas.filter((t) => t.type === tipo)
  const corriendo = delTipo.filter(enTanda)
  if (!loteDe({ type: tipo }) || !corriendo.length) return []
  const desde = Math.min(...corriendo.map((t) => t.tanda || 0))
  return delTipo.filter((t) => (t.tanda || 0) >= desde)
}

// Lo hecho que va en la linea de su tipo: lo de la tanda que corre se cuenta en su barra.
export const hechasFueraDeCorrida = (tareas, tipo) => {
  const corrida = corridaDe(tareas, tipo)
  return tareas.filter((t) => t.type === tipo && hecha(t) && !corrida.includes(t))
}

export const textoDeHechas = (tipo, n) => TIPOS[tipo]?.hechas?.(n) || ''

// El titulo de la barra de una tanda: «3 de 15 convertidos».
export const textoDeCorrida = (tipo, corrida) => {
  const lote = loteDe({ type: tipo })
  return `${listasDe(corrida)} de ${(lote.listas || TIPOS[tipo].hechas)(corrida.length)}`
}

// Los bloques con algo que mostrar, en su orden. Dentro, de lo que mas te pide a lo que menos: corre, por revisar, fallo, hecho.
export function bloquesDe(tareas) {
  return BLOQUES.map((bloque) => {
    const delBloque = tareas.filter((t) => tipoDe(t).grupo === bloque.grupo)
    const tipos = [...new Set(delBloque.map((t) => t.type))]
    const corridas = tipos.map((tipo) => ({ tipo, tareas: corridaDe(delBloque, tipo) })).filter((c) => c.tareas.length)
    const hechas = tipos.map((tipo) => ({ tipo, n: hechasFueraDeCorrida(delBloque, tipo).length })).filter((h) => h.n)
    const enBarra = corridas.flatMap((c) => c.tareas.filter((t) => enTanda(t) || hecha(t)))
    const filas = delBloque.filter((t) => !hecha(t) && !enBarra.includes(t))
    const fallidas = filas.filter(fallida)
    const reintentables = fallidas.filter(reintentable)
    const n = reintentables.length
    const reintentar = n === 1 ? 'Reintentar' : n ? bloque.porReintentar(n) : ''
    return {
      ...bloque, corridas, hechas, fallidas, reintentables, reintentar,
      porRevisar: filas.filter(porRevisar),
      pendientes: filas.filter((t) => !fallida(t) && !porRevisar(t)),
      cancelables: delBloque.filter(cancelable),
    }
  }).filter((b) => b.corridas.length || b.hechas.length || b.porRevisar.length || b.pendientes.length || b.fallidas.length)
}

// Cancelada y descartada no entran al panel. Un PDF sin revisar todavia no esta listo.
export function cuentasDe(tareas) {
  const cuantas = (condicion) => tareas.filter(condicion).length
  return {
    enCurso: cuantas(enCurso),
    porRevisar: cuantas(porRevisar),
    fallidas: cuantas(fallida),
  }
}

// Una sola frase, lo que mas te toca: lo fallido, lo por revisar, lo que corre.
export function encabezadoDe(tareas) {
  const c = cuentasDe(tareas)
  if (c.fallidas) return `${c.fallidas} con error`
  if (c.porRevisar) return `${c.porRevisar} por revisar`
  const corriendo = tareas.find(enTanda)
  if (!corriendo) return 'Todo listo'
  const lote = loteDe(corriendo)
  if (!lote) return `${c.enCurso} en proceso`
  const corrida = corridaDe(tareas, corriendo.type)
  return `${lote.corriendo} ${listasDe(corrida)} de ${corrida.length}`
}
