import Swal from 'sweetalert2'
import BillingDataService from '@/services/billing/billingDataService'
import { avisarHecho } from '@/utils/documents/avisos'
import { mensajeDeError } from '@/utils/errors'
import { importe, monto } from '@/utils/money'
import { vencimiento } from '@/utils/orders/cobro'
import {
  ABONADO, ALQUILER, ANULADA, CREDITO, DEUDA, ESTADOS, EXCEDIDO, PAGADO, POR_DEPOSITAR, SERVICIO, tonoDe,
} from '@/utils/orders/estado'
import { ACEPTADA as ACEPTADA_SUNAT, ESTADOS as ESTADOS_SUNAT, POR_ENVIAR, RECHAZADA, REVISAR } from '@/utils/billing/sunat'

// Lo de una factura que comparten la pestaña Facturas y el panel de la orden.

// De donde salio, el `origen` del back.
export const ORIGEN = { APP: 'app', KEYFACIL: 'keyfacil', INTERNA: 'interna' }

// Un codigo de detraccion del back (`codigos_de_detraccion`), como se elige en una lista.
export const nombreDeDetraccion = (c) => `(${c.codigo}) ${c.nombre} · ${Number(c.porcentaje)} %`

export function estadoDe (factura) {
  const estado = ESTADOS[factura.estado] ? factura.estado : DEUDA
  return { ...tonoDe(estado), texto: ESTADOS[estado].texto }
}

// El icono de la pildora: de donde salio la factura. Lleva una alerta si falta algo con SUNAT.
export const TIPOS = {
  emitida: { texto: 'Emitida en la plataforma', icono: 'mdi-send-outline' },
  keyfacil: { texto: 'Subida de KeyFacil', icono: 'mdi-file-upload-outline' },
  alerta: { texto: 'Falta algo con SUNAT', icono: 'mdi-alert' },
}
// La nota de credito que SUNAT todavia no acepto, si hay.
export const notaPendiente = (factura) => factura.notas?.find(n => n.estado !== ACEPTADA_SUNAT)

const SIN_COMPROBANTE = { texto: 'Sin comprobante', icono: 'mdi-file-remove-outline' }

export function tipoDe (factura) {
  if (!factura.es_fiscal) return SIN_COMPROBANTE
  if (factura.origen === ORIGEN.KEYFACIL) return TIPOS.keyfacil
  if ([POR_ENVIAR, RECHAZADA, REVISAR].includes(factura.estado_sunat)) {
    return { ...TIPOS.alerta, texto: ESTADOS_SUNAT[factura.estado_sunat].texto }
  }
  if (factura.baja_en_proceso) return { ...TIPOS.alerta, texto: 'Baja sin respuesta de SUNAT' }
  const nota = notaPendiente(factura)
  if (nota) return { ...TIPOS.alerta, texto: `Nota ${nota.numero}: ${ESTADOS_SUNAT[nota.estado].texto}` }
  return TIPOS.emitida
}

export const EMITIR = 'emitir'
export const SUBIR = 'subir'
export const CONSTANCIAS = 'constancias'
// El boton de la pestaña Facturas: la de la app, una hecha en KeyFacil o las constancias de detraccion de SUNAT.
export const OPCIONES_NUEVA_FACTURA = [
  {
    valor: EMITIR, texto: 'Emitir factura', detalle: 'Con la serie de la app, ante SUNAT', icono: 'mdi-send-outline',
    permiso: 'facturas.emitir',
  },
  {
    valor: SUBIR, texto: 'Subir de KeyFacil', detalle: 'Su PDF, para cobrarla', icono: 'mdi-file-upload-outline',
    permiso: 'facturas.subir',
  },
  {
    valor: CONSTANCIAS, texto: 'Subir constancias de detracción', detalle: 'Las de SUNAT, para cerrar la detracción',
    icono: 'mdi-bank-outline', permiso: 'facturas.cobrar',
  },
]

export const DETRACCION = 'DETRACCION'
export const FORMAS_DE_PAGO = {
  TRANSFERENCIA: { texto: 'Transferencia', icono: 'mdi-bank-transfer' },
  EFECTIVO: { texto: 'Efectivo', icono: 'mdi-cash' },
  BILLETERA: { texto: 'Billetera', icono: 'mdi-cellphone-nfc' },
  [DETRACCION]: { texto: 'Detracción', icono: 'mdi-bank-outline' },
}
export const formaDePago = (abono) => FORMAS_DE_PAGO[abono.payment_method] || { texto: '', icono: 'mdi-cash-register' }
// La detraccion que deposito DAICOM porque el cliente pago el total: no es un abono.
export const AUTODETRACCION = 'AUTODETRACCION'
// `estado_de_la_detraccion` del back.
export const DETRACCION_SIN_CONSTANCIA = 'sin_constancia'
export const DETRACCION_POR_DEPOSITAR = 'por_depositar'
export const DETRACCION_DEPOSITADA = 'depositada'

// Facturas lista solo las fiscales: el origen es de la app o de KeyFacil, con los nombres de la leyenda.
export const FILTRO_DE_ORIGEN = [{ title: TIPOS.emitida.texto, value: ORIGEN.APP },
                                 { title: TIPOS.keyfacil.texto, value: ORIGEN.KEYFACIL }]
// Por sus ordenes vinculadas; cada factura cae en una sola (`orden` del back).
export const FILTRO_DE_ORDEN = [{ title: 'Servicio', value: SERVICIO }, { title: 'Alquiler', value: ALQUILER },
                                { title: 'Sin orden', value: 'sin_orden' }]
export const FILTRO_DE_ESTADO = [DEUDA, CREDITO, ABONADO, PAGADO, POR_DEPOSITAR, EXCEDIDO, ANULADA]
  .map(id => ({ id, name: ESTADOS[id].texto }))
export const TONOS_DE_FACTURA = Object.fromEntries([DEUDA, CREDITO, PAGADO, EXCEDIDO, ANULADA].map(tonoDe)
  .map(tono => [tono.texto, tono]))

export const montoDe = (factura) => (factura.amount > 0 ? factura.amount : null)

export const nombreDe = (factura) =>
  (factura.es_fiscal ? factura.invoice_number || 'Sin número' : SIN_COMPROBANTE.texto)

export const anulada = (factura) => factura.estado === ANULADA

export const LEYENDA_DE_LA_BARRA = {
  sin_depositar: { texto: 'Detracción sin depositar' },
  depositada: { texto: 'Detracción depositada', color: 'info' },
  abonado: { texto: 'Abonado', color: 'success' },
}

// La barra vale el total de la factura y la detraccion tiene su tramo: lo depositado y lo que falta depositar.
// Con autodetraccion el cliente pago todo a DAICOM: va entero en lo abonado.
function tramosDe (factura) {
  const deDaicom = [DETRACCION_POR_DEPOSITAR, DETRACCION_DEPOSITADA].includes(factura.estado_de_la_detraccion)
  const tramos = [{ clase: 'abonado', valor: factura.abonado }]
  if (!deDaicom) {
    const depositada = Math.min(factura.detraccion_con_constancia, factura.detraccion_amount)
    tramos.unshift({ clase: 'depositada', valor: depositada },
                   { clase: 'sin-depositar', valor: factura.detraccion_sin_depositar })
  }
  const total = factura.a_recibir + factura.detraccion_sin_constancia
  let libre = 100
  return tramos.filter(tramo => tramo.valor > 0 && total > 0).map((tramo) => {
    const ancho = Math.min(libre, (tramo.valor / total) * 100)
    libre -= ancho
    return { clase: tramo.clase, ancho }
  })
}

// El ajuste de cobro es positivo si faltó y negativo si sobró.
export const nombreDelAjuste = (ajuste) => (ajuste > 0 ? 'Faltó' : 'Sobró')

const detalleDelAjuste = ({ ajuste, currency }) =>
  (ajuste ? `${nombreDelAjuste(ajuste)} ${monto(Math.abs(ajuste), currency)}` : '')

// La columna Cobro: cuanto falta y la barra. Debajo, solo lo que se aparta de lo normal.
export function cobroDe (factura) {
  const { abonado: pagado, saldo_pendiente: saldo, currency } = factura
  const neto = factura.a_recibir - factura.detraccion_con_constancia
  const abonos = `${factura.cantidad_de_abonos} ${factura.cantidad_de_abonos === 1 ? 'abono' : 'abonos'}`
  if (anulada(factura)) return { texto: 'Anulada', detalle: pagado > 0 ? abonos : '', tramos: null }
  const tramos = tramosDe(factura)
  if (factura.estado === POR_DEPOSITAR) {
    return { texto: `Por depositar ${monto(factura.detraccion_en_soles, 'PEN')}`, tramos, tono: 'warning',
             detalle: saldo < 0 ? `Pagado de más ${monto(-saldo, currency)}` : detalleDelAjuste(factura) }
  }
  if (factura.estado === EXCEDIDO) return { texto: `Excedido ${monto(-saldo, currency)}`, tramos, tono: 'warning' }
  if (factura.estado === PAGADO) return { texto: 'Pagada', tramos, tono: 'success', detalle: detalleDelAjuste(factura) }
  return { texto: `Falta ${monto(saldo, currency)}`, tramos,
           detalle: pagado > 0 ? `Abonado ${importe(pagado)} de ${importe(neto)}` : '' }
}

// Debajo de la fecha, solo a credito: cuando vence o cuantos dias lleva vencida.
export function condicionDe (factura) {
  if (factura.dias_de_atraso) {
    const dias = factura.dias_de_atraso
    return { texto: `${vencimiento(factura)} · ${dias} ${dias === 1 ? 'día' : 'días'}`, vencida: true }
  }
  return { texto: factura.es_credito ? vencimiento(factura) : '' }
}

// Las pildoras de la tabla; se prende una a la vez.
export const PILDORAS_DE_FACTURAS = [
  { valor: 'falta_pago', texto: 'Falta pago', color: 'error', icono: 'mdi-cash-remove',
    detalle: 'Facturas sin pagar del todo que ya hay que cobrar' },
  { valor: 'a_credito', texto: 'A crédito', color: 'teal', icono: 'mdi-calendar-clock',
    detalle: 'Facturas a crédito que todavía no vencen' },
  { valor: 'sunat', texto: 'Pendiente en SUNAT', color: 'warning', icono: 'mdi-alert-outline',
    detalle: 'No enviadas, por revisar en SOL, con la baja sin respuesta o una nota sin aceptar' },
]

const fallo = (titulo, porDefecto) => (error) => {
  Swal.fire({ icon: 'error', title: titulo, text: mensajeDeError(error, porDefecto) })
  return false
}

// Quita una orden ({ id, order_number }) de la factura. True si se hizo.
export async function desvincular (factura, orden) {
  const { isConfirmed } = await Swal.fire({
    title: '¿Desvincular esta orden?', icon: 'question', showCancelButton: true,
    html: `Se quitará <b>${orden.order_number}</b> de la factura <b>${factura.invoice_number || 'sin número'}</b>.`
      + '<br>La factura y sus abonos se conservan.',
    confirmButtonText: 'Sí, desvincular', cancelButtonText: 'Cancelar',
  })
  if (!isConfirmed) return false
  return BillingDataService.unlinkInvoice(factura.id, orden.id).then(() => {
    avisarHecho(`${orden.order_number} desvinculada`)
    return true
  }, fallo('No se desvinculó', 'No se pudo desvincular.'))
}

// Borra la factura con su PDF y sus abonos. True si se hizo.
export async function eliminar (factura) {
  const vinculadas = factura.ordenes_vinculadas.length
  const { isConfirmed } = await Swal.fire({
    title: '¿Eliminar esta factura?', icon: 'warning', showCancelButton: true,
    html: `<b>${factura.invoice_number || 'Sin número'}</b><br>`
      + (vinculadas ? `Está vinculada a ${vinculadas} ${vinculadas === 1 ? 'orden' : 'órdenes'}. ` : '')
      + 'Se eliminará la factura y todos sus abonos.',
    confirmButtonText: 'Sí, eliminar', cancelButtonText: 'Cancelar',
  })
  if (!isConfirmed) return false
  return BillingDataService.deleteInvoice(factura.id).then(() => {
    avisarHecho('Factura eliminada')
    return true
  }, fallo('No se eliminó', 'No se pudo eliminar.'))
}

// Vincula las ordenes a la factura, sin monto. True si se hizo.
export function vincular (factura, ordenes) {
  return BillingDataService.linkInvoice(factura.id, ordenes.map(o => o.id)).then(() => {
    avisarHecho(`${factura.invoice_number || 'Factura'} vinculada`)
    return true
  }, fallo('No se vinculó', 'No se pudo vincular.'))
}
