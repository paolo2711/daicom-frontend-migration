import BillingDataService from '@/services/billing/billingDataService'
import DocumentsDataService from '@/services/documents/documentsDataService'
import OrderDataService from '@/services/orders/orderDataService'
import { ESTADOS } from '@/utils/billing/guias'
import { fechaCorta } from '@/utils/dates'
import { DOCUMENTOS, TIPOS_DE_COTIZACION } from '@/utils/documents/quoteDefaults'
import { COTIZACION as DE_COTIZACION, VALORIZACION as DE_VALORIZACION } from '@/utils/documents/tipos'
import { mensajeDeError } from '@/utils/errors'
import { monto } from '@/utils/money'
import { porPagina } from '@/utils/pagination'

// OrderDocument.Tipo en el back.
const ORDEN_DE_COMPRA = 1
const VALORIZACION = 2
const COTIZACION = 4
const GUIA_REMISION = 5
const GUIA_DE_RETORNO = 6

// Un documento de Documentos (cotizacion o valorizacion) que se vincula; el hecho fuera se sube en Documentos.
function deDocumentos (tipo, documento, campo, dominio) {
  return {
    tipo, documento, campo, dominio, nombre: DOCUMENTOS[documento].nombre, plural: DOCUMENTOS[documento].plural,
    sinResultados: (kind) => `El cliente no tiene ${DOCUMENTOS[documento].plural.toLowerCase()} de ${kind} emitidas`,
    buscar: ({ cliente, kind, query, page, size }) => DocumentsDataService.getAll({
      document_type: documento, kind, status: 'EMITIDO', client: cliente,
      document_number: query || undefined, ...porPagina(page, size),
    }),
    aOpcion: (d) => ({
      id: d.id, name: d.document_number, pdf: d.pdf_file, tipo: TIPOS_DE_COTIZACION[d.kind]?.texto,
      detalle: `${fechaCorta(d.issue_date)} · ${monto(d.total_amount, d.currency)}`,
    }),
  }
}

// Las secciones que vinculan algo del sistema. `campo`: el del pedido al guardar la orden y el de los pendientes. La
// guia hecha fuera se sube en PDF (`enPdf`). Sin el «Ver» de su `dominio` la seccion no va.
export const VINCULABLES = [
  deDocumentos(COTIZACION, DE_COTIZACION, 'cotizaciones', 'cotizaciones'),
  deDocumentos(VALORIZACION, DE_VALORIZACION, 'valorizaciones', 'valorizaciones'),
  {
    tipo: GUIA_REMISION, campo: 'guias', dominio: 'guias', nombre: 'guía', plural: 'Guías de remisión', enPdf: true,
    sinResultados: () => 'El cliente no tiene guías de remisión vigentes',
    buscar: ({ cliente, query, page, size }) => BillingDataService.listDispatchGuides({
      cliente, q: query || undefined, vigentes: true, ...porPagina(page, size),
    }),
    aOpcion: (g) => ({ id: g.id, name: g.numero, pdf: g.pdf, tipo: ESTADOS[g.estado].texto,
                       detalle: fechaCorta(g.fecha_emision) }),
  },
]

// Las que solo se suben en PDF, con su numero. La guia de retorno es de alquiler.
export const SUBIBLES = [
  { tipo: GUIA_DE_RETORNO, nombre: 'guía de retorno', plural: 'Guías de retorno', enPdf: true, alquiler: true },
  { tipo: ORDEN_DE_COMPRA, nombre: 'orden de compra', plural: 'Órdenes de compra', enPdf: true },
]

// Lo que se guarda con la orden: lo que se vincula, los PDF que se suben y los ids de OrderDocument que se quitan.
export const sinPendientes = () => ({
  cotizaciones: [], valorizaciones: [], guias: [], archivos: [], quitar_documentos: [],
})

// Lo que lleva el pedido de la orden: los ids que vincula y los que quita. Los PDF se suben despues.
export const documentosDelPedido = (pendientes) => ({
  ...Object.fromEntries(VINCULABLES.map(v => [v.campo, pendientes[v.campo].map(d => d.id)])),
  quitar_documentos: pendientes.quitar_documentos,
})

function subirArchivo(ordenId, { destino, numero, archivo }) {
  const datos = new FormData()
  datos.append('tipo', destino)
  datos.append('numero', numero.trim())
  datos.append('pdf', archivo)
  return OrderDataService.addDocument(ordenId, datos)
}

// Los PDF en espera, ya guardada la orden: los que no subieron, con su motivo, y el aviso de su copia en la red.
export async function subirPendientes(ordenId, archivos) {
  const fallaron = []
  let warning = ''
  for (const pendiente of archivos) {
    try {
      const { data } = await subirArchivo(ordenId, pendiente)
      warning = warning || data.warning
    } catch (error) {
      fallaron.push(`${pendiente.archivo.name}: ${mensajeDeError(error, 'no se pudo subir.')}`)
    }
  }
  return { fallaron, warning }
}
