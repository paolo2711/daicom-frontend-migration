import { SIN_CARGO, SIN_COMPROBANTE, marcaDe, puedeMarcarse } from '@/utils/orders/sinFactura'
import { imprimir } from '@/utils/actions'
import { COTIZACION, VALORIZACION } from '@/utils/documents/tipos'
import { esAlquiler, esDeServicio, viva } from '@/utils/orders/estado'

// Lo que se puede hacer con ordenes. El menu y la barra de seleccion llevan las de la orden; las del cobro van en
// el panel de cobro (ACCIONES_COBRO). Los campos de cada una, en utils/actions.js. Una anulada no tiene ninguna.

const algunaViva = (ordenes) => ordenes.some(viva)
const deServicio = (ordenes) => algunaViva(ordenes) && ordenes.every(esDeServicio)
const conIngreso = (ordenes) => ordenes.length === 1 && Boolean(ordenes[0].ingreso)
// Un documento tiene un solo cliente: con varios, el back tambien lo rechaza.
const deUnCliente = (ordenes) => new Set(ordenes.filter(viva).map(o => o.client_data?.id)).size === 1
const motivoDeClientes = (ordenes) => (deUnCliente(ordenes) ? '' : 'Son de clientes distintos')
// Servicios y alquileres son dominios aparte; una lista tiene ordenes de uno solo.
const deSuTipo = (verbo) => ([orden]) => `${esAlquiler(orden) ? 'alquileres' : 'servicios'}.${verbo}`
const quitaOPone = (marca, texto) => (ordenes) => (marcaDe(ordenes) === marca ? `Quitar ${texto.toLowerCase()}` : texto)

export const COBRO = 'cobro'
export const SUBIR = 'subir'

export const GUIA = 'guia'

export const ACCIONES_ORDEN = [
  {
    clave: 'editar', grupo: 'orden', varios: false, permiso: deSuTipo('ver'),
    icono: (ordenes, puede) => (puede(deSuTipo('editar')(ordenes)) ? 'mdi-pencil' : 'mdi-eye'),
    texto: (ordenes, puede) => (puede(deSuTipo('editar')(ordenes)) ? 'Ver y editar' : 'Ver'),
    visible: algunaViva,
  },
  // Una sin ingreso lo genera; una con ingreso lo imprime, como un PDF de cualquier lista.
  {
    clave: 'generar-ingreso', grupo: 'orden', varios: false, permiso: 'servicios.editar',
    icono: 'mdi-file-document-plus-outline', texto: 'Generar ingreso',
    visible: (ordenes) => deServicio(ordenes) && !conIngreso(ordenes),
  },
  { ...imprimir(orden => orden.ingreso, 'orden'), visible: (ordenes) => deServicio(ordenes) && conIngreso(ordenes) },
  // Con varias, un solo documento con los equipos de todas.
  {
    clave: COTIZACION, grupo: 'orden', varios: true, permiso: 'cotizaciones.crear',
    icono: 'mdi-file-document-edit-outline', texto: 'Cotizar', detalle: motivoDeClientes,
    visible: algunaViva, disponible: deUnCliente,
  },
  {
    clave: VALORIZACION, grupo: 'orden', varios: true, permiso: 'valorizaciones.crear',
    icono: 'mdi-receipt-text-outline', texto: 'Valorizar', detalle: motivoDeClientes,
    visible: algunaViva, disponible: deUnCliente,
  },
  {
    clave: GUIA, grupo: 'orden', varios: true, permiso: 'guias.emitir',
    icono: 'mdi-truck-delivery-outline', texto: 'Guía de remisión', detalle: motivoDeClientes,
    visible: algunaViva, disponible: deUnCliente,
  },
  {
    clave: COBRO, grupo: 'cobro', varios: true, permiso: 'facturas.ver',
    icono: 'mdi-cash-multiple', texto: 'Cobro…',
    visible: algunaViva,
  },
  {
    clave: 'anular', grupo: 'peligro', varios: true, permiso: deSuTipo('anular'),
    icono: 'mdi-delete', texto: 'Anular',
    visible: algunaViva,
  },
]

// Las del panel de cobro, para la orden elegida o las marcadas. Con factura fiscal, sin comprobante y sin cargo van
// en gris: primero se desvincula esa factura.
export const ACCIONES_COBRO = [
  {
    clave: 'facturar', grupo: 'cobro', varios: true, permiso: 'facturas.emitir',
    icono: 'mdi-file-document-plus', texto: 'Emitir factura', detalle: motivoDeClientes,
    visible: algunaViva,
    disponible: (ordenes) => ordenes.every(viva) && deUnCliente(ordenes),
  },
  // La hecha en KeyFacil: se sube el PDF y queda vinculada a estas ordenes.
  {
    clave: SUBIR, grupo: 'cobro', varios: true, permiso: 'facturas.subir',
    icono: 'mdi-file-upload-outline', texto: 'Subir de KeyFacil', detalle: motivoDeClientes,
    visible: algunaViva,
    disponible: (ordenes) => ordenes.every(viva) && deUnCliente(ordenes),
  },
  {
    clave: SIN_COMPROBANTE, grupo: 'cobro', varios: false, permiso: 'facturas.cobrar',
    icono: 'mdi-file-remove-outline', texto: quitaOPone(SIN_COMPROBANTE, 'Sin comprobante'),
    visible: algunaViva,
    disponible: (ordenes) => ordenes.some(o => viva(o) && puedeMarcarse(o)),
  },
  {
    clave: SIN_CARGO, grupo: 'cobro', varios: true, permiso: 'facturas.cobrar',
    icono: 'mdi-cash-off', texto: quitaOPone(SIN_CARGO, 'Sin cargo'),
    visible: algunaViva,
    disponible: (ordenes) => ordenes.some(o => viva(o) && puedeMarcarse(o)),
  },
]
