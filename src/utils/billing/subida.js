// Las filas de la pantalla Subir de KeyFacil: un PDF, lo que se leyo y como esta. `problemas` (del back: ya existe,
// otro cliente) impiden guardarla; `error` (no se pudo leer o guardar) se muestra y deja volver a intentar.

import { monto } from '@/utils/money'

let siguiente = 0

const datosVacios = () => ({
  serie: '', correlativo: '', invoice_date: '', amount: '', currency: '', exchange_rate: '',
  es_credito: false, due_date: '', cliente: null, clienteSeed: null, ruc: '', detraccion: null,
})

// `conOrdenes`: subida desde una orden, que pone el cliente.
export const filaNueva = (archivo, conOrdenes) => ({
  clave: ++siguiente, archivo, url: URL.createObjectURL(archivo), nombre: archivo.name, conOrdenes,
  leyendo: true, guardando: false, datos: datosVacios(), problemas: [], error: null, id: null,
})

// La que ya esta guardada, para editarla: su PDF es el del servidor.
export const filaDeFactura = (factura) => ({
  clave: ++siguiente, archivo: null, url: factura.pdf_url || '', nombre: factura.nombre_pdf || factura.invoice_number,
  conOrdenes: factura.ordenes_vinculadas.length > 0, leyendo: false, guardando: false, problemas: [], error: null,
  id: factura.id,
  datos: {
    ...datosVacios(), serie: factura.serie, correlativo: factura.correlativo, invoice_date: factura.invoice_date,
    amount: factura.amount, currency: factura.currency, exchange_rate: factura.exchange_rate || '',
    es_credito: factura.es_credito, due_date: factura.due_date || '', cliente: factura.cliente_id,
    clienteSeed: factura.cliente_id ? { id: factura.cliente_id, name: factura.cliente } : null,
    detraccion: factura.codigo_de_detraccion || null,
  },
})

// Lo que el lector dejo listo; lo que no leyo queda como estaba.
export function conLoLeido (fila, leido) {
  const d = fila.datos
  Object.assign(d, {
    serie: leido.serie || d.serie, correlativo: leido.correlativo || d.correlativo,
    invoice_date: leido.invoice_date || d.invoice_date, amount: leido.amount || d.amount,
    currency: leido.currency || d.currency, exchange_rate: leido.exchange_rate || d.exchange_rate,
    es_credito: Boolean(leido.es_credito), due_date: leido.due_date || '', detraccion: leido.detraccion || d.detraccion,
  })
  if (leido.cliente) Object.assign(d, { cliente: leido.cliente.id, clienteSeed: leido.cliente })
  d.ruc = leido.ruc_del_cliente || ''
  fila.problemas = leido.problemas || []
}

const texto = (valor) => String(valor ?? '').trim()

export const numeroDe = (fila) => (fila.datos.serie && fila.datos.correlativo
  ? `${fila.datos.serie}-${fila.datos.correlativo}` : fila.nombre)

export const resumenDe = ({ datos }) => [datos.clienteSeed?.name,
  datos.amount && datos.currency && monto(datos.amount, datos.currency)].filter(Boolean).join(' · ') || 'Sin datos todavía'

// El RUC leido que todavia no es un cliente de la app: se trae de SUNAT con la lupa.
export const avisoDeCliente = (datos) => (datos.ruc && !datos.cliente
  ? `Ningún cliente tiene el RUC ${datos.ruc}: elíjalo de la lista o búsquelo en SUNAT con la lupa.` : '')

export function faltan (datos, conOrdenes) {
  return [
    ['cliente', conOrdenes || datos.cliente],
    ['serie', texto(datos.serie)], ['número', texto(datos.correlativo)], ['emisión', datos.invoice_date],
    ['moneda', datos.currency], ['total', Number(datos.amount) > 0], ['tipo de cambio', datos.currency !== 'USD' || Number(datos.exchange_rate) > 0],
    ['vencimiento', !datos.es_credito || datos.due_date],
  ].filter(([, hay]) => !hay).map(([nombre]) => nombre)
}

export const estaLista = (fila) => !fila.leyendo && !fila.problemas.length && !faltan(fila.datos, fila.conOrdenes).length

// Lo que salio mal, en { corto, texto } como los problemas del back.
export const noSePudo = (corto, texto) => ({ corto, texto })

const problemasDe = (fila) => [...fila.problemas, fila.error].filter(Boolean)

// Las oraciones completas, con que hacer, para el panel de la fila elegida.
export const avisosDe = (fila) => problemasDe(fila).map(p => p.texto)

export function estadoDe (fila) {
  if (fila.leyendo) return { texto: 'Leyendo…' }
  if (fila.guardando) return { texto: 'Guardando…' }
  const [primero, ...otros] = problemasDe(fila)
  if (primero) return { texto: otros.length ? `${primero.corto} y ${otros.length} más` : primero.corto, problema: true }
  const falta = faltan(fila.datos, fila.conOrdenes)
  return falta.length ? { texto: `Falta: ${falta.join(', ')}`, problema: true } : { texto: 'Lista' }
}

// Lo que va al back al guardarla; el PDF solo si es nuevo.
export function formularioDe (fila, ordenes) {
  const d = fila.datos
  const datos = new FormData()
  datos.append('serie', texto(d.serie))
  datos.append('correlativo', texto(d.correlativo))
  datos.append('invoice_date', d.invoice_date)
  datos.append('amount', d.amount)
  datos.append('currency', d.currency)
  if (d.currency === 'USD') datos.append('exchange_rate', d.exchange_rate)
  datos.append('es_credito', d.es_credito)
  if (d.es_credito) datos.append('due_date', d.due_date)
  if (d.cliente) datos.append('cliente', d.cliente)
  if (d.detraccion) datos.append('detraccion', d.detraccion)
  if (fila.archivo) datos.append('pdf', fila.archivo)
  if (ordenes.length) datos.append('ordenes', ordenes.map(o => o.id).join(','))
  return datos
}
