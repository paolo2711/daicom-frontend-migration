<template>
  <v-dialog v-model="abierto" class="dialog-premium" fullscreen persistent>
    <v-card class="d-flex flex-column" style="height: 100%;">
      <base-modal-header :title="editando ? 'Editar factura' : 'Subir de KeyFacil'" icon="mdi-file-upload-outline"
                         @close="cerrar">
        <span>{{ subtitulo }}</span>
      </base-modal-header>

      <pdf-drop-zone :multiple="!editando"
                     :label="editando ? 'Suelta el PDF que reemplaza el actual' : 'Suelta los PDF de KeyFacil'"
                     @files="agregar" @invalid="avisarSoloPdf" class="d-flex flex-column flex-grow-1" style="min-height: 0;">
        <v-card-text class="pt-4 d-flex flex-column pantalla-de-trabajo"
                     style="flex-grow: 1; min-height: 0; overflow-y: hidden;">
          <div class="d-flex flex-column flex-grow-1 columna-de-trabajo" style="min-height: 0;">
            <workspace-layout :detalle-abierto="Boolean(elegida) && datosAbiertos" @cerrar="datosAbiertos = false">
              <template #apoyo>
                <div class="titulo-de-hoja ga-2">
                  <span class="mr-auto">
                    PDF <span class="text-medium-emphasis font-weight-regular">({{ filas.length }})</span>
                  </span>
                  <add-new-button v-if="editando" texto="Cambiar PDF" icono="mdi-file-replace-outline"
                                  @click="selector.click()" />
                  <add-new-button v-else-if="filas.length" texto="Agregar PDF" @click="selector.click()" />
                </div>
                <div class="d-flex flex-column ga-2 px-3 pb-3">
                  <div v-for="fila in filas" :key="fila.clave" class="fila-que-abre" :class="{ abierta: fila === elegida }"
                       role="button" tabindex="0" @click="elegir(fila)" @keydown.enter="elegir(fila)">
                    <div class="flex-grow-1" style="min-width: 0;">
                      <div class="d-flex justify-space-between ga-2">
                        <span class="font-weight-bold text-truncate">{{ numeroDe(fila) }}</span>
                        <span class="text-caption text-right" :class="{ 'text-warning': estadoDe(fila).problema }">
                          {{ estadoDe(fila).texto }}
                        </span>
                      </div>
                      <div class="text-caption text-medium-emphasis text-truncate">{{ resumenDe(fila) }}</div>
                    </div>
                  </div>
                  <div v-if="!filas.length" class="text-body-2 text-medium-emphasis px-1">Todavía no hay PDF.</div>
                </div>
              </template>

              <template #lista>
                <pdf-preview v-if="elegida" :url="elegida.url" :titulo="elegida.nombre" al-ancho class="flex-grow-1" />
                <div v-else class="zona-de-archivos rounded-lg ma-3 flex-grow-1 d-flex flex-column align-center
                     justify-center ga-2 text-medium-emphasis text-center pa-4">
                  <v-icon size="56">mdi-file-pdf-box</v-icon>
                  <div class="text-subtitle-1 text-high-emphasis">Suelta aquí los PDF de KeyFacil</div>
                  <div class="text-body-2">Uno o varios. Se leen solos: serie, número, cliente, montos y detracción.</div>
                  <v-btn variant="tonal" class="font-weight-bold mt-2" prepend-icon="mdi-folder-open-outline"
                         @click="selector.click()">Elegir PDF</v-btn>
                </div>
              </template>

              <template #detalle>
                <detail-panel :titulo="numeroDe(elegida)" @cerrar="datosAbiertos = false">
                  <div v-if="avisosDe(elegida).length" class="d-flex flex-column ga-1 text-body-2 text-warning">
                    <span v-for="aviso in avisosDe(elegida)" :key="aviso">{{ aviso }}</span>
                  </div>
                  <section class="seccion">
                    <div class="titulo-de-seccion">Cliente</div>
                    <template v-if="desdeOrden">
                      <client-select :model-value="clienteDeLaOrden?.id" :seed="clienteDeLaOrden" label="Cliente"
                                     disabled v-bind="CAMPO" />
                      <div class="text-body-2 text-medium-emphasis mt-2">Es el cliente de la orden {{ numerosDeOrden }}.</div>
                    </template>
                    <template v-else>
                      <client-lookup-bar v-model="elegida.datos.cliente" :seed="elegida.datos.clienteSeed"
                                         :documento="elegida.datos.ruc" forma="apilada" :campo="CAMPO"
                                         @client-selected="c => (elegida.datos.clienteSeed = c)" />
                      <div v-if="avisoDeCliente(elegida.datos)" class="text-body-2 text-warning mt-2">
                        {{ avisoDeCliente(elegida.datos) }}
                      </div>
                    </template>
                  </section>

                  <section class="seccion">
                    <div class="titulo-de-seccion">Comprobante</div>
                    <v-row dense>
                      <v-col cols="4">
                        <v-text-field v-model="elegida.datos.serie" label="Serie" maxlength="4" v-bind="CAMPO" />
                      </v-col>
                      <v-col cols="8">
                        <v-text-field v-model="elegida.datos.correlativo" label="Número" inputmode="numeric"
                                      v-bind="CAMPO" />
                      </v-col>
                      <v-col cols="12">
                        <date-picker label="Emisión" :date="elegida.datos.invoice_date" :campo="CAMPO"
                                     @setPickedDate="v => (elegida.datos.invoice_date = v)" />
                      </v-col>
                    </v-row>
                  </section>

                  <section class="seccion">
                    <div class="titulo-de-seccion">Montos</div>
                    <segmented-field v-model="elegida.datos.currency" :opciones="monedas" />
                    <div v-if="editando" class="text-body-2 text-medium-emphasis mt-2">La moneda se elige al subirla.</div>
                    <v-row dense class="mt-2">
                      <v-col cols="6">
                        <v-text-field v-model="elegida.datos.amount" :label="elegida.datos.currency ? `Total (${simboloDe(elegida.datos.currency)})` : 'Total'"
                                      type="number" step="0.01" v-bind="CAMPO" />
                      </v-col>
                      <v-col cols="6">
                        <v-text-field v-model="elegida.datos.exchange_rate" label="Tipo de cambio" type="number"
                                      step="0.001" :disabled="elegida.datos.currency !== 'USD'" v-bind="CAMPO" />
                      </v-col>
                    </v-row>
                    <div v-if="elegida.datos.currency !== 'USD'" class="text-body-2 text-medium-emphasis">
                      Tipo de cambio: solo en dólares.
                    </div>
                  </section>

                  <section class="seccion">
                    <div class="titulo-de-seccion">Cobro</div>
                    <v-row dense>
                      <v-col cols="6">
                        <segmented-field v-model="elegida.datos.es_credito" :opciones="CONDICIONES" />
                      </v-col>
                      <v-col cols="6">
                        <date-picker label="Vence" :date="elegida.datos.due_date"
                                     :min="elegida.datos.invoice_date || undefined"
                                     :campo="{ ...CAMPO, disabled: !elegida.datos.es_credito }"
                                     @setPickedDate="v => (elegida.datos.due_date = v)" />
                      </v-col>
                    </v-row>
                    <div v-if="!elegida.datos.es_credito" class="text-body-2 text-medium-emphasis">
                      Vence: solo a crédito.
                    </div>
                    <v-select v-model="elegida.datos.detraccion" :items="codigos" :item-title="nombreDeDetraccion"
                              item-value="codigo" label="Detracción" class="mt-2" v-bind="CAMPO" />
                    <div class="d-flex justify-space-between text-body-2 mt-2">
                      <span class="text-medium-emphasis">Monto de la detracción</span>
                      <b>{{ textoDeDetraccion }}</b>
                    </div>
                  </section>

                  <template v-if="!editando" #pie>
                    <item-actions @quitar="quitar(elegida)" />
                  </template>
                </detail-panel>
              </template>

              <template #sin-detalle>
                <detail-empty titulo="Factura" icono="mdi-file-document-outline"
                              texto="Elige un PDF de la lista para revisar sus datos." />
              </template>
            </workspace-layout>
          </div>
        </v-card-text>
      </pdf-drop-zone>
      <input ref="selector" type="file" accept="application/pdf" :multiple="!editando" hidden @change="alElegir">

      <form-footer :accion="textoDeGuardar" icono="mdi-content-save-outline" listo :ocupado="guardando"
                   @cancelar="cerrar" @confirmar="guardar">
        <template #inicio>
          <v-btn v-if="editando" color="error" variant="text" prepend-icon="mdi-delete" @click="eliminarEsta">
            Eliminar
          </v-btn>
          <span class="text-body-2 text-medium-emphasis">{{ pendientes }}</span>
        </template>
      </form-footer>
    </v-card>
  </v-dialog>
</template>

<script setup>
// Subir uno o varios PDF de KeyFacil, o editar una factura subida: cada PDF se lee solo y se corrige al lado del PDF.
import { computed, reactive, ref, watch } from 'vue'
import Swal from 'sweetalert2'
import AddNewButton from '@/components/commonComponents/AddNewButton.vue'
import BaseModalHeader from '@/components/commonComponents/BaseModalHeader.vue'
import DatePicker from '@/components/commonComponents/DatePicker.vue'
import PdfDropZone from '@/components/commonComponents/PdfDropZone.vue'
import ClientLookupBar from '@/components/shared/ClientLookupBar.vue'
import ClientSelect from '@/components/shared/ClientSelect.vue'
import DetailEmpty from '@/components/shared/DetailEmpty.vue'
import DetailPanel from '@/components/shared/DetailPanel.vue'
import FormFooter from '@/components/shared/FormFooter.vue'
import ItemActions from '@/components/shared/ItemActions.vue'
import PdfPreview from '@/components/shared/PdfPreview.vue'
import SegmentedField from '@/components/shared/SegmentedField.vue'
import WorkspaceLayout from '@/components/shared/WorkspaceLayout.vue'
import { useLatestRequest } from '@/composables/useLatestRequest'
import BillingDataService from '@/services/billing/billingDataService'
import { eliminar, nombreDeDetraccion } from '@/utils/billing/facturas'
import {
  avisoDeCliente, avisosDe, conLoLeido, estaLista, estadoDe, filaDeFactura, filaNueva, formularioDe, noSePudo, numeroDe,
  resumenDe,
} from '@/utils/billing/subida'
import { debounce } from '@/utils/debounce'
import { avisarHecho } from '@/utils/documents/avisos'
import { mensajeDeError } from '@/utils/errors'
import { CAMPO } from '@/utils/fields'
import { MONEDAS, monto, simboloDe } from '@/utils/money'
import { avisarSoloPdf } from '@/utils/pdf'

const props = defineProps({
  orders: { type: Array, default: () => [] },  // desde una orden: su cliente va fijo
  invoiceToEdit: { type: Object, default: null },
  pdfs: { type: Array, default: () => [] },  // los soltados sobre la lista de Facturas
})
const abierto = defineModel({ type: Boolean, default: false })
const emit = defineEmits(['guardadas'])

const CONDICIONES = [{ valor: false, texto: 'Contado' }, { valor: true, texto: 'Crédito' }]

const filas = ref([])
const elegida = ref(null)
const codigos = ref([])
const guardando = ref(false)
const selector = ref(null)
// Los datos del elegido, a la derecha; cerrarlos deja su PDF a la vista.
const datosAbiertos = ref(true)

const editando = computed(() => Boolean(props.invoiceToEdit))
const desdeOrden = computed(() => props.orders.length > 0)
const clienteDeLaOrden = computed(() => props.orders[0]?.client_data || null)
const numerosDeOrden = computed(() => props.orders.map(o => o.order_number).join(', '))
const monedas = computed(() => MONEDAS.map(m => ({ valor: m.value, texto: m.title, desactivada: editando.value })))
const listas = computed(() => filas.value.filter(estaLista))
const subtitulo = computed(() => {
  if (editando.value) return props.invoiceToEdit.invoice_number
  return filas.value.length ? `${filas.value.length} PDF · ${listas.value.length} para guardar` : 'Suelta los PDF para empezar'
})
const pendientes = computed(() => {
  const resto = filas.value.length - listas.value.length
  return resto && !editando.value ? `${resto} con algo por revisar: se quedan en la lista.` : ''
})
const textoDeGuardar = computed(() => {
  if (editando.value) return 'Guardar cambios'
  const n = listas.value.length
  return ['Guardar', 'Guardar factura'][n] || `Guardar ${n} facturas`
})

async function leer (fila) {
  const datos = new FormData()
  datos.append('pdf', fila.archivo)
  if (desdeOrden.value) datos.append('ordenes', props.orders.map(o => o.id).join(','))
  try {
    const { data } = await (fila.id ? BillingDataService.extractReplacementPdf(fila.id, datos)
      : BillingDataService.extractInvoiceData(datos))
    conLoLeido(fila, data)
  } catch (error) {
    fila.error = noSePudo('No se pudo leer', mensajeDeError(error, 'No se pudo leer el PDF.'))
  } finally {
    fila.leyendo = false
  }
}

// Al editar, el PDF nuevo toma el lugar del guardado y se lee de nuevo.
function reemplazarPdf (archivo) {
  const fila = elegida.value
  if (fila.archivo) URL.revokeObjectURL(fila.url)
  Object.assign(fila, { archivo, url: URL.createObjectURL(archivo), nombre: archivo.name, leyendo: true, error: null })
  datosAbiertos.value = true
  leer(fila)
}

function agregar (archivos) {
  if (editando.value) {
    reemplazarPdf(archivos[0])
    return
  }
  for (const archivo of archivos) {
    const fila = reactive(filaNueva(archivo, desdeOrden.value))
    filas.value.push(fila)
    if (!elegida.value) elegida.value = fila
    leer(fila)
  }
}

function elegir (fila) {
  elegida.value = fila
  datosAbiertos.value = true
}

function alElegir (evento) {
  agregar([...evento.target.files])
  evento.target.value = ''
}

function quitar (fila) {
  if (fila.archivo) URL.revokeObjectURL(fila.url)
  const donde = filas.value.indexOf(fila)
  filas.value.splice(donde, 1)
  elegida.value = filas.value[Math.min(donde, filas.value.length - 1)] || null
}

// La detraccion la calcula el back con la misma regla que al guardar; aca solo se muestra.
const detraccion = ref(null)
const textoDeDetraccion = computed(() => {
  if (!detraccion.value) return '—'
  return detraccion.value.aplica ? monto(detraccion.value.monto, elegida.value.datos.currency)
    : `No supera ${monto(detraccion.value.umbral)}`
})
const { begin, isLatest } = useLatestRequest()
const pedirDetraccion = debounce(async () => {
  const d = elegida.value?.datos
  const turno = begin()
  if (!d || !d.invoice_date || !(Number(d.amount) > 0) || (d.currency === 'USD' && !(Number(d.exchange_rate) > 0))) {
    detraccion.value = null
    return
  }
  try {
    const { data } = await BillingDataService.uploadDetraccion({
      amount: d.amount, invoice_date: d.invoice_date, currency: d.currency, exchange_rate: d.exchange_rate || null,
      order_type: props.orders[0]?.order_type ?? props.invoiceToEdit?.order_type ?? null, detraccion: d.detraccion || '',
    })
    if (isLatest(turno)) detraccion.value = data
  } catch {
    if (isLatest(turno)) detraccion.value = null
  }
})
watch(() => elegida.value && { ...elegida.value.datos }, pedirDetraccion, { deep: true })

async function guardar () {
  if (!filas.value.length) return Swal.fire('Falta el PDF', 'Suelte o elija al menos un PDF.', 'warning')
  if (!listas.value.length) {
    return Swal.fire('Ninguna está lista', 'Revise lo que dice cada una en la lista.', 'warning')
  }
  guardando.value = true
  let guardadas = 0
  for (const fila of listas.value) {
    fila.guardando = true
    fila.error = null
    try {
      const datos = formularioDe(fila, props.orders)
      await (fila.id ? BillingDataService.updateInvoice(fila.id, datos) : BillingDataService.createInvoice(datos))
      guardadas++
      quitar(fila)
    } catch (error) {
      fila.error = noSePudo('No se guardó', mensajeDeError(error, 'No se pudo guardar la factura.'))
    } finally {
      fila.guardando = false
    }
  }
  guardando.value = false
  if (guardadas) {
    avisarHecho(editando.value ? 'Factura actualizada' : `${guardadas} ${guardadas === 1 ? 'factura guardada' : 'facturas guardadas'}`)
    emit('guardadas')
  }
  if (!filas.value.length) abierto.value = false
  return null
}

async function eliminarEsta () {
  if (await eliminar(props.invoiceToEdit)) {
    emit('guardadas')
    abierto.value = false
  }
}

function cerrar () {
  abierto.value = false
}

async function abrir () {
  filas.value = []
  elegida.value = null
  datosAbiertos.value = true
  if (!codigos.value.length) {
    const { data } = await BillingDataService.newUpload()
    codigos.value = data.codigos_de_detraccion
  }
  if (props.invoiceToEdit) {
    const fila = reactive(filaDeFactura(props.invoiceToEdit))
    filas.value = [fila]
    elegida.value = fila
  } else {
    agregar(props.pdfs)
  }
}

watch(abierto, (si) => {
  if (si) return abrir()
  filas.value.forEach(f => f.archivo && URL.revokeObjectURL(f.url))
  return null
})
</script>
