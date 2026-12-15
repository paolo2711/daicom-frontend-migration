// Las filas de la pantalla Subir constancias de detracción: un PDF, lo que el back vio en él y cómo se registra.

import { fechaCorta } from '@/utils/dates'
import { monto } from '@/utils/money'
import { DETRACCION } from '@/utils/billing/facturas'

export const ABONO = 'abono'
export const AUTODETRACCION = 'autodetraccion'

let siguiente = 0

export const filaNueva = (archivo) => ({
  clave: ++siguiente, archivo, url: URL.createObjectURL(archivo), nombre: archivo.name,
  leyendo: true, guardando: false, leida: null, error: '', registrarComo: '',
})

const porQueNo = (leida, como) => (como === ABONO ? leida.por_que_sin_abono : leida.por_que_sin_autodetraccion)

// Lo que el back vio; la forma elegida se conserva si todavía se puede.
export function conLoLeido (fila, leida) {
  fila.leida = leida
  fila.error = ''
  if (!fila.registrarComo || porQueNo(leida, fila.registrarComo)) fila.registrarComo = leida.se_registra_como
}

export const opcionesDe = ({ leida }) => [
  { valor: ABONO, texto: 'Abono de detracción', desactivada: Boolean(leida.por_que_sin_abono) },
  { valor: AUTODETRACCION, texto: 'Autodetracción', desactivada: Boolean(leida.por_que_sin_autodetraccion) },
]

// Por qué no va cada forma, para leerlo debajo de las opciones.
export const motivosDe = ({ leida }) => opcionesDe({ leida }).filter(o => o.desactivada)
  .map(o => `${o.texto}: ${porQueNo(leida, o.valor).replace(/^./, c => c.toLowerCase())}`)

export function numeroDe ({ leida, nombre }) {
  const c = leida?.constancia
  return leida?.factura?.numero || (c ? `${c.serie}-${c.correlativo}` : nombre)
}

export const resumenDe = ({ leida }) => [
  leida?.factura?.cliente || leida?.constancia?.adquiriente,
  leida?.constancia && monto(leida.constancia.monto, 'PEN'),
].filter(Boolean).join(' · ') || 'Sin datos todavía'

export const estaLista = (fila) => !fila.leyendo && Boolean(fila.leida) && !fila.leida.problema
  && Boolean(fila.registrarComo) && !porQueNo(fila.leida, fila.registrarComo)

export function estadoDe (fila) {
  if (fila.leyendo) return { texto: 'Leyendo…' }
  if (fila.guardando) return { texto: 'Registrando…' }
  if (fila.error) return { texto: fila.leida ? 'No se registró' : 'No se leyó', problema: true }
  if (fila.leida?.problema) return { texto: 'No se registra', problema: true }
  return { texto: 'Lista' }
}

// Lo que se registra, en la moneda en que queda: el abono en la de la factura y la autodetracción en soles.
export function registroDe ({ leida, registrarComo }) {
  const { factura, constancia } = leida
  if (registrarComo === AUTODETRACCION) return { monto: monto(constancia.monto, 'PEN'), cambio: '' }
  const enDolares = factura.moneda === 'USD'
  return {
    monto: monto(leida.monto_del_abono, factura.moneda),
    cambio: enDolares ? `${monto(constancia.monto, 'PEN')} al ${factura.tipo_de_cambio}` : '',
  }
}

export const fechaDe = ({ leida }) => fechaCorta(leida.constancia.fecha)

// Por las mismas rutas que Abonos: el PDF va como su constancia.
export function formularioDe ({ archivo, leida, registrarComo }) {
  const datos = new FormData()
  const esAbono = registrarComo === ABONO
  datos.append('amount', esAbono ? leida.monto_del_abono : leida.constancia.monto)
  if (esAbono) datos.append('payment_method', DETRACCION)
  datos.append('payment_date', leida.constancia.fecha)
  datos.append('payment_proof', archivo)
  return datos
}
