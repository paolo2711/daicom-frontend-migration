<template>
  <v-dialog v-model="abierto" class="dialog-premium" fullscreen persistent>
    <v-card class="d-flex flex-column" style="height: 100%;">
      <base-modal-header title="Subir constancias de detracción" icon="mdi-bank-outline" @close="cerrar">
        <span>{{ subtitulo }}</span>
      </base-modal-header>

      <pdf-drop-zone multiple label="Suelta las constancias de SUNAT" @files="agregar" @invalid="avisarSoloPdf"
                     class="d-flex flex-column flex-grow-1" style="min-height: 0;">
        <v-card-text class="pt-4 d-flex flex-column pantalla-de-trabajo"
                     style="flex-grow: 1; min-height: 0; overflow-y: hidden;">
          <div class="d-flex flex-column flex-grow-1 columna-de-trabajo" style="min-height: 0;">
            <workspace-layout :detalle-abierto="Boolean(elegida) && datosAbiertos" @cerrar="datosAbiertos = false">
              <template #apoyo>
                <div class="titulo-de-hoja ga-2">
                  <span class="mr-auto">
                    PDF <span class="text-medium-emphasis font-weight-regular">({{ filas.length }})</span>
                  </span>
                  <add-new-button v-if="filas.length" texto="Agregar PDF" @click="selector.click()" />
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
                  <div class="text-subtitle-1 text-high-emphasis">Suelta aquí las constancias de SUNAT</div>
                  <div class="text-body-2">
                    Las de SOL → Consulta de Pago de Detracciones → Descargar. Cada una se busca en su factura.
                  </div>
                  <v-btn variant="tonal" class="font-weight-bold mt-2" prepend-icon="mdi-folder-open-outline"
                         @click="selector.click()">Elegir PDF</v-btn>
                </div>
              </template>

              <template #detalle>
                <detail-panel :titulo="numeroDe(elegida)" @cerrar="datosAbiertos = false">
                  <div v-if="problemaDe(elegida)" class="text-body-2 text-warning">{{ problemaDe(elegida) }}</div>

                  <template v-if="elegida.leida?.constancia">
                    <section class="seccion">
                      <div class="titulo-de-seccion">Factura</div>
                      <div v-for="[nombre, valor] in datosDeLaFactura" :key="nombre"
                           class="d-flex justify-space-between ga-4 text-body-2 mt-1">
                        <span class="text-medium-emphasis">{{ nombre }}</span><b class="text-right">{{ valor }}</b>
                      </div>
                    </section>

                    <section class="seccion">
                      <div class="titulo-de-seccion">Constancia</div>
                      <div v-for="[nombre, valor] in datosDeLaConstancia" :key="nombre"
                           class="d-flex justify-space-between ga-4 text-body-2 mt-1">
                        <span class="text-medium-emphasis">{{ nombre }}</span><b class="text-right">{{ valor }}</b>
                      </div>
                    </section>

                    <section v-if="!elegida.leida.problema" class="seccion">
                      <div class="titulo-de-seccion">Se registra como</div>
                      <segmented-field v-model="elegida.registrarComo" :opciones="opcionesDe(elegida)" />
                      <div v-for="motivo in motivosDe(elegida)" :key="motivo" class="text-body-2 text-medium-emphasis mt-2">
                        {{ motivo }}
                      </div>
                      <div class="d-flex justify-space-between text-body-2 mt-3">
                        <span class="text-medium-emphasis">Monto que se registra</span>
                        <b class="text-right">
                          {{ registro.monto }}
                          <span v-if="registro.cambio" class="d-block text-caption text-medium-emphasis">
                            {{ registro.cambio }}
                          </span>
                        </b>
                      </div>
                      <div v-if="elegida.leida.aviso" class="text-body-2 text-medium-emphasis mt-2">
                        {{ elegida.leida.aviso }}
                      </div>
                    </section>
                  </template>

                  <template #pie>
                    <item-actions @quitar="quitar(elegida)" />
                  </template>
                </detail-panel>
              </template>

              <template #sin-detalle>
                <detail-empty titulo="Constancia" icono="mdi-file-document-outline"
                              texto="Elige un PDF de la lista para revisar sus datos." />
              </template>
            </workspace-layout>
          </div>
        </v-card-text>
      </pdf-drop-zone>
      <input ref="selector" type="file" accept="application/pdf" multiple hidden @change="alElegir">

      <form-footer :accion="textoDeRegistrar" icono="mdi-content-save-outline" listo :ocupado="guardando"
                   @cancelar="cerrar" @confirmar="registrar">
        <template #inicio>
          <span class="text-body-2 text-medium-emphasis">{{ pendientes }}</span>
        </template>
      </form-footer>
    </v-card>
  </v-dialog>
</template>

<script setup>
// Las constancias de detraccion que se bajan de SUNAT: cada una se busca en su factura y se registra como en Abonos.
import { computed, reactive, ref, watch } from 'vue'
import Swal from 'sweetalert2'
import AddNewButton from '@/components/commonComponents/AddNewButton.vue'
import BaseModalHeader from '@/components/commonComponents/BaseModalHeader.vue'
import PdfDropZone from '@/components/commonComponents/PdfDropZone.vue'
import DetailEmpty from '@/components/shared/DetailEmpty.vue'
import DetailPanel from '@/components/shared/DetailPanel.vue'
import FormFooter from '@/components/shared/FormFooter.vue'
import ItemActions from '@/components/shared/ItemActions.vue'
import PdfPreview from '@/components/shared/PdfPreview.vue'
import SegmentedField from '@/components/shared/SegmentedField.vue'
import WorkspaceLayout from '@/components/shared/WorkspaceLayout.vue'
import { useLatestRequest } from '@/composables/useLatestRequest'
import BillingDataService from '@/services/billing/billingDataService'
import {
  ABONO, conLoLeido, estaLista, estadoDe, fechaDe, filaNueva, formularioDe, motivosDe, numeroDe, opcionesDe,
  registroDe, resumenDe,
} from '@/utils/billing/constancias'
import { avisarHecho } from '@/utils/documents/avisos'
import { mensajeDeError } from '@/utils/errors'
import { monto } from '@/utils/money'
import { avisarSoloPdf } from '@/utils/pdf'

const abierto = defineModel({ type: Boolean, default: false })
const emit = defineEmits(['guardadas'])

const filas = ref([])
const elegida = ref(null)
const guardando = ref(false)
const selector = ref(null)
const datosAbiertos = ref(true)

const listas = computed(() => filas.value.filter(estaLista))
const subtitulo = computed(() => (filas.value.length
  ? `${filas.value.length} PDF · ${listas.value.length} para registrar` : 'Suelta los PDF para empezar'))
const pendientes = computed(() => {
  const resto = filas.value.length - listas.value.length
  return resto ? `${resto} no se registran: se quedan en la lista.` : ''
})
const textoDeRegistrar = computed(() => {
  const n = listas.value.length
  return ['Registrar', 'Registrar 1 constancia'][n] || `Registrar ${n} constancias`
})

const problemaDe = (fila) => fila.error || fila.leida?.problema || ''
const registro = computed(() => registroDe(elegida.value))
const datosDeLaFactura = computed(() => {
  const factura = elegida.value.leida.factura
  if (!factura) return [['Número', 'No está en la app']]
  return [['Número', factura.numero], ['Cliente', factura.cliente || '—']]
})
const datosDeLaConstancia = computed(() => {
  const c = elegida.value.leida.constancia
  return [['Número', c.constancia], ['Fecha de pago', fechaDe(elegida.value)], ['Depositó', c.adquiriente],
    ['RUC', c.ruc_del_adquiriente], ['Monto', monto(c.monto, 'PEN')]]
})

// Todas se leen juntas: el back ve las repetidas entre ellas.
const { begin, isLatest } = useLatestRequest()
async function leerTodas () {
  const turno = begin()
  const aLeer = [...filas.value]
  aLeer.forEach(f => { f.leyendo = true })
  const datos = new FormData()
  aLeer.forEach(f => datos.append('pdfs', f.archivo))
  try {
    const { data } = await BillingDataService.readConstancias(datos)
    if (isLatest(turno)) aLeer.forEach((fila, i) => conLoLeido(fila, data[i]))
  } catch (error) {
    const motivo = mensajeDeError(error, 'No se pudieron leer los PDF.')
    if (isLatest(turno)) aLeer.forEach(f => Object.assign(f, { leida: null, error: motivo }))
  } finally {
    if (isLatest(turno)) aLeer.forEach(f => { f.leyendo = false })
  }
}

function agregar (archivos) {
  for (const archivo of archivos) {
    const fila = reactive(filaNueva(archivo))
    filas.value.push(fila)
    if (!elegida.value) elegida.value = fila
  }
  if (filas.value.length) leerTodas()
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
  URL.revokeObjectURL(fila.url)
  const donde = filas.value.indexOf(fila)
  filas.value.splice(donde, 1)
  elegida.value = filas.value[Math.min(donde, filas.value.length - 1)] || null
}

async function registrar () {
  if (!filas.value.length) return Swal.fire('Falta el PDF', 'Suelte o elija al menos una constancia.', 'warning')
  if (!listas.value.length) return Swal.fire('Ninguna se registra', 'Revise lo que dice cada una en la lista.', 'warning')
  guardando.value = true
  let registradas = 0
  const avisos = []
  for (const fila of listas.value) {
    fila.guardando = true
    fila.error = ''
    try {
      const datos = formularioDe(fila)
      const id = fila.leida.factura.id
      const { data } = await (fila.registrarComo === ABONO ? BillingDataService.createInvoicePayment(id, datos)
        : BillingDataService.saveAutodetraccion(id, datos))
      if (data.warning) avisos.push(data.warning)
      registradas++
      quitar(fila)
    } catch (error) {
      fila.error = mensajeDeError(error, 'No se pudo registrar la constancia.')
    } finally {
      fila.guardando = false
    }
  }
  guardando.value = false
  if (registradas) {
    avisarHecho(`${registradas} ${registradas === 1 ? 'constancia registrada' : 'constancias registradas'}`,
      { warning: avisos.join(' ') })
    emit('guardadas')
  }
  if (!filas.value.length) abierto.value = false
  else if (registradas) leerTodas()
  return null
}

function cerrar () {
  abierto.value = false
}

watch(abierto, (si) => {
  if (si) {
    filas.value = []
    elegida.value = null
    datosAbiertos.value = true
    return
  }
  filas.value.forEach(f => URL.revokeObjectURL(f.url))
})
</script>
