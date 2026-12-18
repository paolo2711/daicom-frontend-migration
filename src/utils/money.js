const SIMBOLOS = { PEN: 'S/', USD: '$' }

// Para elegirla en un formulario o filtrar por ella.
export const MONEDAS = [{ title: 'Soles (S/)', value: 'PEN' }, { title: 'Dólares ($)', value: 'USD' }]

// Si el precio de un item ya trae el IGV o se le suma.
export const IGV = [{ valor: false, texto: 'Más IGV' }, { valor: true, texto: 'Incluye IGV' }]

export const simboloDe = (moneda) => SIMBOLOS[moneda] || 'S/'

export const nombreDe = (moneda) => (MONEDAS.find(m => m.value === moneda) || MONEDAS[0]).title

// 'Dólares ($) · 1 = 3.750 soles'; en soles, solo su nombre.
export const monedaYCambio = (moneda, tipoDeCambio) =>
  (moneda === 'PEN' ? nombreDe('PEN') : `${nombreDe(moneda)} · 1 = ${tipoDeCambio || '?'} soles`)

// '1,040.76': el numero sin la moneda.
export const importe = (valor) =>
  (Number(valor) || 0).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })

// 'S/ 1,040.76', como sale en los PDF.
export const monto = (valor, moneda = 'PEN') => `${simboloDe(moneda)} ${importe(valor)}`

// 'IGV 18 %', con el porcentaje de la cuenta del back; 'IGV' mientras no llega.
export const tituloDelIgv = (cuenta) => (cuenta.igv_por_ciento ? `IGV ${Number(cuenta.igv_por_ciento)} %` : 'IGV')
