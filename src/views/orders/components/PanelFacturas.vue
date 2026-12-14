<template>
  <v-card class="panel-cobro d-flex flex-column" elevation="0" rounded="lg" border>
    <detail-empty v-if="!aCobrar.length" titulo="Cobro" icono="mdi-cash-multiple"
                  texto="Elige «Cobro…» en el menú de una orden o haz clic en su semáforo." />

    <template v-else>
      <div class="pa-3 border-b-thin flex-shrink-0 position-relative">
        <div class="d-flex align-center ga-2">
          <v-icon color="primary">mdi-cash-multiple</v-icon>
          <span class="text-subtitle-2 font-weight-bold">{{ titulo }}</span>
          <v-spacer />
          <v-btn icon="mdi-close" variant="text" size="small" density="comfortable"
                 :title="vinculando ? 'Soltar las órdenes' : 'Cerrar'"
                 @click="emit(vinculando ? 'limpiar-seleccion' : 'limpiar-foco')" />
        </div>
        <div v-if="subtitulo" class="text-caption text-medium-emphasis">{{ subtitulo }}</div>
        <v-progress-linear :active="cargando" indeterminate absolute location="bottom" height="2" color="primary" />
      </div>

      <div class="cuerpo d-flex flex-column ga-3 pa-3 flex-grow-1" :class="{ cargando }">
        <amount-breakdown v-for="t in totales" :key="t.currency" class="total-de-la-orden"
                          v-bind="desgloseDeOrden(t, varias ? 'Total de las órdenes' : 'Total de la orden')" />

        <div>
          <div v-if="facturas.length" class="text-caption text-medium-emphasis mb-2">
            {{ facturas.length === 1 ? '1 comprobante' : `${facturas.length} comprobantes` }}
          </div>
          <div v-if="!facturas.length && !cargando" class="py-6 text-center text-caption text-medium-emphasis">
            {{ varias ? 'Estas órdenes todavía no tienen comprobante.' : 'Esta orden todavía no tiene comprobante.' }}
          </div>

          <div v-for="factura in facturas" :key="factura.id" class="comprobante"
               :class="{ abierta: abierta === factura.id }">
            <div class="cabeza pa-3" @click="abierta = abierta === factura.id ? null : factura.id">
              <div class="d-flex align-center ga-2 text-body-2">
                <v-icon size="small" class="text-medium-emphasis" :title="tipoDe(factura).texto">
                  {{ tipoDe(factura).icono }}</v-icon>
                <span class="font-weight-bold">{{ nombreDe(factura) }}</span>
                <v-spacer />
                <span class="text-no-wrap">
                  {{ montoDe(factura) ? monto(factura.amount, factura.currency) : '—' }}</span>
              </div>
              <div class="d-flex justify-space-between ga-2 text-caption text-medium-emphasis">
                <span>{{ detalleDe(factura) }}</span>
                <span :class="estadoDe(factura).color && `text-${estadoDe(factura).color}`">
                  {{ estadoDe(factura).texto }}</span>
              </div>
            </div>

            <v-expand-transition>
              <div v-if="abierta === factura.id" class="detalle mx-3 pb-3">
                <amount-breakdown v-bind="desgloseDeFactura(factura, factura.payments)" />

                <div class="botones mt-3">
                  <v-btn color="primary" variant="flat" size="small" class="text-none" prepend-icon="mdi-cash-plus"
                         @click="panel.ejecutar('invoice', 'abonos', factura)">Abonar</v-btn>
                  <v-btn v-if="factura.pdf_url" variant="tonal" size="small" class="text-none"
                         prepend-icon="mdi-file-pdf-box" @click="abrirEnOtraPestana(factura.pdf_url)">PDF</v-btn>
                  <v-btn v-if="factura.es_fiscal && panel.puedeVer" variant="tonal" size="small" class="text-none"
                         prepend-icon="mdi-information" @click="panel.abrir('invoice', factura)">
                    {{ VER_INFORMACION }}</v-btn>
                  <v-btn v-if="!factura.es_fiscal && factura.se_edita" variant="tonal" size="small" class="text-none"
                         prepend-icon="mdi-pencil" @click="editarInterna(factura)">Editar</v-btn>
                </div>
              </div>
            </v-expand-transition>
          </div>
        </div>

        <div v-if="motivoDeNoVincular" class="text-caption text-medium-emphasis">{{ motivoDeNoVincular }}</div>
        <paginated-autocomplete v-else :key="buscador" :model-value="null" v-bind="CAMPO"
                                :fetch="buscarFacturas" :cache="false"
                                :mapper="InvoiceMappers.getMap" :exclude-ids="yaVinculadas"
                                item-title="invoice_number" label="Vincular a una factura que ya existe"
                                prepend-inner-icon="mdi-link-variant" @selected="vincularA">
          <template #item="{ props: fila, item }">
            <v-list-item v-bind="fila" :title="item.raw.invoice_number || 'Sin número'"
                         :subtitle="[monto(item.raw.amount, item.raw.currency), item.raw.cliente || 'Suelta',
                                     fechaCorta(item.raw.invoice_date)].filter(Boolean).join(' · ')" />
          </template>
        </paginated-autocomplete>
      </div>

      <div v-if="acciones.length" class="acciones pa-3 border-t-thin flex-shrink-0">
        <v-btn v-for="(a, i) in acciones" :key="a.clave" class="text-none" :prepend-icon="a.icono"
               :color="i === 0 ? 'primary' : undefined" :variant="i === 0 ? 'flat' : 'tonal'"
               @click="hacer(a.clave)">{{ a.texto }}</v-btn>
      </div>
    </template>

    <dialog-upload-invoices v-model="subiendo" :orders="aCobrar" @guardadas="recargar" />
    <dialog-sin-comprobante v-model="marcando" :orders="aCobrar" @marcada="cobrarYa" />
    <dialog-sin-comprobante v-model="editandoInterna" :invoice-to-edit="enEdicion" @guardada="recargar" />
  </v-card>
</template>

<script setup>
import AmountBreakdown from '@/components/shared/AmountBreakdown.vue'
import { desgloseDeFactura, desgloseDeOrden } from '@/utils/billing/desglose'
import { computed, onMounted, onUnmounted, ref, watch } from 'vue'
import PaginatedAutocomplete from '@/components/commonComponents/PaginatedAutocomplete.vue'
import DetailEmpty from '@/components/shared/DetailEmpty.vue'
import { useBillingPanel } from '@/composables/useBillingPanel'
import { useOpenRow } from '@/composables/useCurrentRows'
import { useLatestRequest } from '@/composables/useLatestRequest'
import InvoiceMappers from '@/mappers/invoiceMappers'
import BillingDataService from '@/services/billing/billingDataService'
import OrderDataService from '@/services/orders/orderDataService'
import { VER_INFORMACION } from '@/utils/billing/acciones'
import { estadoDe, montoDe, nombreDe, tipoDe, vincular } from '@/utils/billing/facturas'
import { fechaCorta } from '@/utils/dates'
import { CAMPO } from '@/utils/fields'
import { monto } from '@/utils/money'
import { viva } from '@/utils/orders/estado'
import { SIN_COMPROBANTE, marcaDe } from '@/utils/orders/sinFactura'
import { abrirEnOtraPestana } from '@/utils/pdf'
import DialogSinComprobante from '@/views/billing/components/DialogSinComprobante.vue'
import DialogUploadInvoices from '@/views/billing/components/DialogUploadInvoices.vue'
import { SUBIR } from '@/utils/orders/acciones'
import { leerPagina, porPagina } from '@/utils/pagination'

// El cobro de la orden elegida, o de las marcadas: sus comprobantes, vincular, emitir o cobrar sin comprobante.
const props = defineProps({
  order_type: { type: Number, required: true },
  orden: { type: Object, default: null },
  ordenes_seleccionadas: { type: Array, default: () => [] },
  accionesDe: { type: Function, required: true },
  ejecutarAccion: { type: Function, required: true },
})
const emit = defineEmits(['limpiar-seleccion', 'limpiar-foco'])

const VISIBLES = 5
const vinculando = computed(() => props.ordenes_seleccionadas.length > 0)
const aCobrar = computed(() => {
  if (vinculando.value) return props.ordenes_seleccionadas
  return props.orden ? [props.orden] : []
})
const varias = computed(() => aCobrar.value.length > 1)
const clientes = computed(() => [...new Set(aCobrar.value.map(o => o.client_data?.name).filter(Boolean))])
const clienteUnico = computed(() => {
  const ids = new Set(aCobrar.value.map(o => o.client_data?.id))
  return ids.size === 1 ? [...ids][0] ?? null : null
})
const motivoDeNoVincular = computed(() => {
  if (!aCobrar.value.every(viva)) {
    return varias.value ? 'Entre las órdenes marcadas hay anuladas: a esas no se les vincula ninguna factura.'
      : 'La orden está anulada: no se le vincula ninguna factura.'
  }
  return clienteUnico.value ? '' : 'Las órdenes marcadas son de clientes distintos: no pueden ir en la misma factura.'
})
const acciones = computed(() => props.accionesDe(aCobrar.value).filter(a => !a.disabled))

const titulo = computed(() => {
  const n = aCobrar.value.length
  return varias.value ? `Cobro de ${n} órdenes` : `Cobro de ${aCobrar.value[0].order_number}`
})
const subtitulo = computed(() => {
  if (!varias.value) return clientes.value.join(', ')
  const numeros = aCobrar.value.map(o => o.order_number)
  const resto = numeros.length - VISIBLES
  return numeros.slice(0, VISIBLES).join(', ') + (resto > 0 ? ` y ${resto} más` : '')
})

// Con varias ordenes, cada comprobante dice a cuales va.
const detalleDe = (factura) => [varias.value ? factura.ordenes_vinculadas.map(o => o.order_number).join(', ') : '',
  fechaCorta(factura.invoice_date)].filter(Boolean).join(' · ')

const facturas = ref([])
const totales = ref([])
const cargando = ref(false)
const abierta = ref(null)
const buscador = ref(0)
const yaVinculadas = computed(() => facturas.value.map(f => f.id))

const { begin, isLatest } = useLatestRequest()

// Los comprobantes y el total de las ordenes del panel, una o varias.
async function recargar () {
  const ids = aCobrar.value.map(o => o.id)
  if (!ids.length) return
  cargando.value = true
  const turno = begin()
  try {
    const [lista, resumen] = await Promise.all([
      BillingDataService.listInvoices({ order_ids: ids.join(','), ...porPagina(1, 100), con_abonos: true }),
      OrderDataService.getTotales(ids),
    ])
    if (!isLatest(turno)) return
    facturas.value = leerPagina(lista.data).filas.map(InvoiceMappers.getMap)
    totales.value = resumen.data.totales
  } catch {
    if (!isLatest(turno)) return
    facturas.value = []
    totales.value = []
  } finally {
    if (isLatest(turno)) cargando.value = false
  }
}

// Las del cliente y las sueltas, que se le pueden vincular.
const buscarFacturas = (page, size, q) => BillingDataService.listInvoices({
  ...porPagina(page, size), q: q || undefined, tipo: 'fiscal', order_type: props.order_type,
  para_cliente: clienteUnico.value,
})

async function vincularA (factura) {
  buscador.value++
  if (!factura || !await vincular(factura, aCobrar.value)) return
  if (vinculando.value) emit('limpiar-seleccion')
  else recargar()
}

// Abonos y lo demas de una factura van por su panel; la de sin comprobante solo edita su monto aca.
const panel = useBillingPanel()
const editandoInterna = ref(false)
const enEdicion = useOpenRow(facturas)
function editarInterna (factura) {
  enEdicion.value = factura
  editandoInterna.value = true
}

// Subir la de KeyFacil y marcar sin comprobante abren su formulario aca; lo demas lo hace la pantalla de ordenes.
const subiendo = ref(false)
const marcando = ref(false)
async function hacer (clave) {
  if (clave === SUBIR) subiendo.value = true
  else if (clave === SIN_COMPROBANTE && marcaDe(aCobrar.value) !== SIN_COMPROBANTE) marcando.value = true
  else if (await props.ejecutarAccion(clave, aCobrar.value)) recargar()
}

// Recien marcada, se abre su ventana de abonos; se puede cerrar sin cobrar.
async function cobrarYa () {
  await recargar()
  const interna = facturas.value.find(f => !f.es_fiscal)
  if (interna) panel.ejecutar('invoice', 'abonos', interna)
}

watch(() => aCobrar.value.map(o => o.id).join(','), () => {
  abierta.value = null
  recargar()
})

onMounted(() => {
  recargar()
  window.addEventListener('wss-reload-invoices', recargar)
  window.addEventListener('wss-update-invoice-row', recargar)
})
onUnmounted(() => {
  window.removeEventListener('wss-reload-invoices', recargar)
  window.removeEventListener('wss-update-invoice-row', recargar)
})
</script>

<style scoped>
.panel-cobro { max-height: 85vh; container-type: inline-size; }
.cuerpo { overflow-y: auto; min-height: 0; }
/* Lo de la orden anterior se queda, apagado, hasta que llega lo nuevo: el panel no cambia de alto al cargar. */
.cargando { opacity: 0.5; pointer-events: none; }
.comprobante { border-radius: 0.625rem; background: rgba(var(--v-theme-on-surface), 0.05); overflow: hidden; }
.comprobante + .comprobante { margin-top: 0.5rem; }
.comprobante.abierta { background: rgba(var(--v-theme-primary), 0.1); }
.cabeza { cursor: pointer; }
.cabeza:hover { background: rgba(var(--v-theme-on-surface), 0.04); }
.detalle { border-top: thin solid rgba(var(--v-border-color), var(--v-border-opacity)); padding-top: 0.5rem; }
.botones { display: grid; grid-auto-flow: column; grid-auto-columns: minmax(0, 1fr); gap: 0.5rem; }
.acciones { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 0.5rem; }
.acciones > :last-child:nth-child(odd) { grid-column: 1 / -1; }
/* Desde 34rem entran en fila los tres del comprobante y «Quitar sin comprobante» en media fila. */
@container (max-width: 34rem) {
  .botones, .acciones { grid-auto-flow: row; grid-template-columns: minmax(0, 1fr); }
}
.total-de-la-orden {
  padding-bottom: 0.75rem;
  border-bottom: thin solid rgba(var(--v-border-color), var(--v-border-opacity));
}
</style>
