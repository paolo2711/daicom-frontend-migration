<template>
  <panel-info-invoice v-model="factura" :corregible="corregible(emision, factura)"
                      :acciones="factura ? accionesDeFactura([factura]) : []"
                      @corregir="corregirFactura" @accion="clave => ejecutar(clave, factura)" />
  <panel-sunat :abierto="Boolean(nota)" tipo="creditnote" :id="nota?.id" nombre="Nota de crédito" :numero="nota?.numero"
               :estado-sunat="nota?.estado" :se-reintenta="Boolean(nota?.se_reintenta)" :respuesta="nota?.respuesta"
               :filas="filasDeNota" :acciones="accionesDeNota"
               :corregible="corregible(formularioDeNota, nota)" @cerrar="nota = null" @accion="accionDeNota" />

  <dialog-upload-invoices v-model="editando" :invoice-to-edit="enEdicion" />
  <dialog-invoice-payments v-model="enAbonos" :invoice="conAbonos" @close="enAbonos = false" />
  <dialog-emit-invoice ref="emision" @emitida="alEmitir" />
  <dialog-credit-note ref="formularioDeNota" @emitida="alEmitirNota" />
  <dialog-cancel-invoice v-model="enBaja" @enviada="alAnular" />
</template>

<script setup>
// La factura o la nota abierta en su panel y lo que se hace con ellas, para cualquier pantalla (useBillingPanel).
// Lo que cambia lo avisa el back por WS, a las listas y a este panel.
import { computed, nextTick, onMounted, onUnmounted, ref, watch } from 'vue'
import { useBillingPanel } from '@/composables/useBillingPanel'
import { CLAVES_DEL_PDF, usePdfActions } from '@/composables/usePdfActions'
import { useSwal } from '@/composables/useSwal'
import InvoiceMappers from '@/mappers/invoiceMappers'
import BillingDataService from '@/services/billing/billingDataService'
import { accionesDeFactura } from '@/utils/billing/acciones'
import { desvincular, eliminar } from '@/utils/billing/facturas'
import { preguntarFactura, reintentarFactura } from '@/utils/billing/pendientes'
import { mensajeDeError } from '@/utils/errors'
import { monto } from '@/utils/money'
import { leerPagina } from '@/utils/pagination'
import { OTRA_PESTANA, abrirEnOtraPestana } from '@/utils/pdf'
import DialogCancelInvoice from './DialogCancelInvoice.vue'
import DialogCreditNote from './DialogCreditNote.vue'
import DialogEmitInvoice from './DialogEmitInvoice.vue'
import DialogInvoicePayments from './DialogInvoicePayments.vue'
import DialogUploadInvoices from './DialogUploadInvoices.vue'
import PanelInfoInvoice from './PanelInfoInvoice.vue'
import PanelSunat from './PanelSunat.vue'

const swal = useSwal()
const delPdf = usePdfActions()

const factura = ref(null)
const nota = ref(null)
const conAbonos = ref(null)
const enAbonos = ref(false)
const enEdicion = ref(null)
const editando = ref(false)
const enBaja = ref(null)
const emision = ref(null)
const formularioDeNota = ref(null)

// Los formularios guardan lo escrito del ultimo que emitieron: «Corregir» lo vuelve a abrir.
const corregible = (formulario, fila) => Boolean(fila && formulario?.corregible(fila.id))
function corregirFactura () {
  factura.value = null
  emision.value.corregir()
}
function corregirNota () {
  nota.value = null
  formularioDeNota.value.corregir()
}

const filasDeNota = computed(() => nota.value ? [
  ['Cliente', nota.value.cliente], ['Factura', nota.value.factura_numero],
  ['Total', monto(nota.value.total, nota.value.moneda)],
] : [])
const accionesDeNota = computed(() => nota.value?.pdf_url
  ? [{ clave: 'pdf', grupo: 'ver', texto: OTRA_PESTANA, icono: 'mdi-open-in-new' }] : [])
const accionDeNota = (clave) => (clave === 'corregir' ? corregirNota() : abrirEnOtraPestana(nota.value.pdf_url))

// La fila como la trae la lista de Facturas; la nota viene dentro de su factura.
async function leerFactura (filtro) {
  const fila = leerPagina((await BillingDataService.listInvoices(filtro)).data).filas[0]
  return fila ? InvoiceMappers.getMap(fila) : null
}
const leerNota = async (id) => (await leerFactura({ nota_id: id }))?.notas.find(n => n.id === id) || null

// Un panel a la vez: mostrar la nota cierra el de la factura, y al reves.
function mostrar (tipo, fila) {
  nota.value = tipo === 'creditnote' ? fila : null
  factura.value = tipo === 'creditnote' ? null : fila
}
const cerrar = () => mostrar('invoice', null)
const coordinador = useBillingPanel()
watch(() => factura.value || nota.value, (abierta) => abierta && coordinador.alMostrar('facturas'))

async function abrir (tipo, fila) {
  if (typeof fila === 'object') {
    mostrar(tipo, fila)
    return null
  }
  try {
    const leida = await (tipo === 'creditnote' ? leerNota(fila) : leerFactura({ invoice_id: fila }))
    if (!leida) return swal.fire({ icon: 'info', title: 'No se abrió', text: 'Ya no está en Facturación.' })
    mostrar(tipo, leida)
  } catch (error) {
    swal.fire({ icon: 'error', title: 'No se abrió', text: mensajeDeError(error, 'No se pudo leer.') })
  }
  return null
}

// Las filas abiertas aca se releen cuando cambia su factura; la nota viene dentro de la suya.
async function releer (event) {
  const id = event.detail
  const abiertas = [factura, conAbonos].filter(f => f.value && (!id || f.value.id === id))
  await Promise.all(abiertas.map(async (f) => {
    const fresca = await leerFactura({ invoice_id: f.value.id }).catch(() => null)
    if (fresca && fresca.id === f.value?.id) f.value = fresca
  }))
  if (nota.value && (!id || nota.value.factura === id)) {
    nota.value = (await leerNota(nota.value.id).catch(() => null)) || nota.value
  }
}

const alEmitir = (fila) => mostrar('invoice', InvoiceMappers.getMap(fila))
const alEmitirNota = (fila) => mostrar('creditnote', fila)
const alAnular = (fila) => mostrar('invoice', InvoiceMappers.getMap(fila))

async function abrirNota (deLaFactura) {
  try {
    formularioDeNota.value.open((await BillingDataService.newCreditNote(deLaFactura.id)).data)
  } catch (error) {
    swal.fire({ icon: 'error', title: 'No se abrió la nota', text: mensajeDeError(error, 'No se pudieron leer los datos.') })
  }
}
// `plantilla`: otra factura emitida, que llena el formulario con sus items y condiciones.
async function emitir (ordenIds = [], plantilla = null) {
  try {
    const [{ data: nueva }, base] = await Promise.all([BillingDataService.newInvoice(ordenIds),
      plantilla ? BillingDataService.getInvoiceInfo(plantilla.id) : { data: null }])
    emision.value?.open(nueva, base.data)
  } catch (error) {
    swal.fire({ icon: 'error', title: 'No se abrió la factura', text: mensajeDeError(error, 'No se pudieron leer los datos.') })
  }
}

async function desvincularUna (deLaFactura) {
  const ordenes = deLaFactura.ordenes_vinculadas.map(o => ({ id: o.order_id, order_number: o.order_number }))
  let orden = ordenes[0]
  if (ordenes.length > 1) {
    const { value } = await swal.fire({
      title: '¿De qué orden?', input: 'select', showCancelButton: true, cancelButtonText: 'Cancelar',
      inputOptions: Object.fromEntries(ordenes.map(o => [o.id, o.order_number])),
    })
    orden = ordenes.find(o => String(o.id) === value)
  }
  if (orden) await desvincular(deLaFactura, orden)
}

function ejecutar (clave, fila) {
  if (CLAVES_DEL_PDF.includes(clave)) return delPdf(clave, fila.pdf_url, fila.nombre_pdf)
  switch (clave) {
    case 'xml': return abrirEnOtraPestana(fila.xml)
    case 'cdr': return abrirEnOtraPestana(fila.cdr)
    case 'info': return abrir('invoice', fila)
    case 'consultar': return preguntarFactura(fila.id, fila.invoice_number)
    case 'plantilla': return emitir([], fila)
    case 'reintentar': return reintentarFactura(fila.id, fila.invoice_number)
    case 'abonos':
      conAbonos.value = fila
      enAbonos.value = true
      return null
    case 'editar':
      enEdicion.value = fila
      return nextTick(() => { editando.value = true })
    case 'desvincular': return desvincularUna(fila)
    case 'nota': return abrirNota(fila)
    case 'anular':
      enBaja.value = fila
      return null
    case 'eliminar': return eliminar(fila)
  }
  return null
}

onMounted(() => {
  window.addEventListener('wss-update-invoice-row', releer)
  window.addEventListener('wss-reload-invoices', releer)
})
onUnmounted(() => {
  window.removeEventListener('wss-update-invoice-row', releer)
  window.removeEventListener('wss-reload-invoices', releer)
})

defineExpose({ abrir, ejecutar, emitir, cerrar })
</script>
