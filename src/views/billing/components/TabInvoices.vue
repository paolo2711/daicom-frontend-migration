<template>
  <pdf-drop-zone label="Suelta los PDF para subirlos" multiple @files="subir" @invalid="avisarSoloPdf">
    <filter-bar>
      <v-text-field v-model="filtros.q" hide-details density="compact" prepend-inner-icon="mdi-magnify"
                    variant="outlined" label="Buscar N.° de factura" clearable />
      <template #pildoras>
        <filter-pill v-for="p in PILDORAS_DE_FACTURAS" :key="p.valor" :active="filtros.pildora === p.valor"
                     :color="p.color" :icon="p.icono" :tooltip="p.detalle" @click="alternarPildora(p.valor)">
          {{ p.texto }}
        </filter-pill>
      </template>
      <template #acciones>
        <v-btn v-if="puede('facturas.exportar')" variant="tonal" class="font-weight-bold"
               prepend-icon="mdi-file-download-outline" @click="exportando = true">
          Exportar a Excel
        </v-btn>
      </template>
      <template #avanzados>
        <v-col cols="12" sm="6" md="3">
          <date-range-filter v-model:desde="rango.desde" v-model:hasta="rango.hasta" label="Fecha de emisión"
                             clearable @apply="aplicarRango" @clear="limpiarRango" />
        </v-col>
        <v-col cols="12" sm="6" md="3">
          <client-select v-model="filtros.cliente" />
        </v-col>
        <v-col cols="12" sm="6" md="3">
          <v-select v-model="filtros.estado" :items="FILTRO_DE_ESTADO" item-title="name" item-value="id"
                    prepend-inner-icon="mdi-list-status" label="Estado" clearable
                    density="compact" variant="outlined" hide-details />
        </v-col>
        <v-col cols="12" sm="6" md="3">
          <v-select v-model="filtros.currency" :items="MONEDAS" prepend-inner-icon="mdi-currency-usd" label="Moneda"
                    clearable density="compact" variant="outlined" hide-details />
        </v-col>
        <v-col cols="12" sm="6" md="3">
          <v-select v-model="filtros.detraccion" :items="DETRACCION" prepend-inner-icon="mdi-percent-outline"
                    label="Detracción" clearable density="compact" variant="outlined" hide-details />
        </v-col>
        <v-col cols="12" sm="6" md="3">
          <v-select v-model="filtros.orden" :items="FILTRO_DE_ORDEN" prepend-inner-icon="mdi-briefcase-outline"
                    label="Órdenes de" clearable density="compact" variant="outlined" hide-details />
        </v-col>
        <v-col cols="12" sm="6" md="3">
          <v-select v-model="filtros.origen" :items="FILTRO_DE_ORIGEN" prepend-inner-icon="mdi-import"
                    label="Origen" clearable density="compact" variant="outlined" hide-details />
        </v-col>
      </template>
    </filter-bar>

    <pdf-split-view v-model="vista" :items="facturas" :pdf-de="f => f.pdf_url" :titulo-de="tituloDe" clave="facturas">
      <table-loading-overlay :loading="cargando" :isEmpty="facturas.length === 0">
        <v-data-table-server :key="claveDeColumnas(columnas)" :headers="columnas" :items="facturas"
                             :items-length="total" :loading="cargando" :no-data-text="textoSinDatos"
                             item-value="id" class="elevation-0 rounded-lg tabla-mejorada bg-surface"
                             v-model:page="opciones.page" v-model:items-per-page="opciones.itemsPerPage"
                             hide-default-footer
                             @click:row="(_, { item }) => abrir(item)"
                             @contextmenu:row="alClickDerecho"
                             :row-props="({ item }) => ({ class: {
                               'fila-en-menu': estaEnElMenu(item), 'fila-con-pdf': Boolean(item.pdf_url),
                               'fila-en-vista': item.id === vista,
                             } })">
          <template #bottom>
            <fluent-pagination v-model:page="opciones.page" v-model:itemsPerPage="opciones.itemsPerPage"
                               :totalItems="total" />
          </template>
          <!-- El color de la pildora es el estado; la leyenda va debajo de la tabla. -->
          <template #item.numero="{ item }">
            <v-chip :color="estadoDe(item).color"
                    :class="{ 'text-medium-emphasis': estadoDe(item).tenue }" class="font-weight-bold"
                    :title="tipoDe(item).texto">
              <v-icon start :icon="tipoDe(item).icono" />
              {{ item.invoice_number || 'Sin número' }}
            </v-chip>
          </template>
          <template #item.cliente="{ item }">
            <div>{{ item.cliente || '—' }}</div>
            <div v-if="item.ordenes_vinculadas.length" class="text-caption text-medium-emphasis">
              {{ item.ordenes_vinculadas.map(o => o.order_number).join(' · ') }}
            </div>
          </template>
          <template #item.fecha="{ item }">
            <div class="text-no-wrap">{{ fechaCorta(item.invoice_date) || '—' }}</div>
            <div v-if="condicionDe(item).texto" class="text-caption text-no-wrap"
                 :class="condicionDe(item).vencida ? 'text-error' : 'text-medium-emphasis'">
              {{ condicionDe(item).texto }}
            </div>
          </template>
          <template #item.total="{ item }">
            <div class="font-weight-medium text-no-wrap">{{ montoDe(item) ? monto(item.amount, item.currency) : '—' }}</div>
            <div v-if="item.detraccion_applies" class="text-caption text-no-wrap text-medium-emphasis">
              Detracción {{ importe(item.detraccion_amount) }}
            </div>
            <div v-for="nota in item.notas" :key="nota.id" class="text-caption text-no-wrap"
                 :class="nota.estado === ACEPTADA ? 'text-medium-emphasis' : `text-${ESTADOS_SUNAT[nota.estado].color}`">
              {{ nota.estado === ACEPTADA ? 'Con nota' : 'Nota' }} {{ nota.numero }}
              {{ Number(nota.total) ? ` · − ${monto(nota.total, item.currency)}` : '' }}
              <template v-if="nota.estado !== ACEPTADA"> · {{ ESTADOS_SUNAT[nota.estado].texto }}</template>
            </div>
          </template>
          <template #item.cobro="{ item }">
            <div class="font-weight-medium text-no-wrap" :class="cobroDe(item).tono && `text-${cobroDe(item).tono}`">
              {{ cobroDe(item).texto }}
            </div>
            <div v-if="cobroDe(item).tramos" class="barra-de-cobro my-1">
              <div v-for="tramo in cobroDe(item).tramos" :key="tramo.clase" :class="tramo.clase"
                   :style="{ width: `${tramo.ancho}%` }" />
            </div>
            <div v-if="cobroDe(item).detalle" class="text-caption text-no-wrap text-medium-emphasis">
              {{ cobroDe(item).detalle }}
            </div>
          </template>
          <template #item.acciones="{ item }">
            <v-btn icon="mdi-dots-vertical" variant="text" density="comfortable" color="grey-darken-1"
                   @click.stop="alBotonDeFila($event, item)" />
          </template>
        </v-data-table-server>
      </table-loading-overlay>
    </pdf-split-view>

    <state-legend titulo="Cobro:" :estados="TONOS_DE_FACTURA" />
    <state-legend titulo="Barra:" :estados="LEYENDA_DE_LA_BARRA" />
    <state-legend titulo="Tipos:" :estados="TIPOS" />

    <action-menu v-model:menu="menu" :acciones="accionesDeFactura(menu.filas)"
                 @accion="clave => panel.ejecutar('invoice', clave, menu.filas[0])" />
    <dialog-upload-invoices v-model="creando" :pdfs="pdfsSoltados" @guardadas="recargar" />
    <dialog-upload-constancias v-model="subiendoConstancias" @guardadas="recargar" />
    <dialog-export-invoices v-model="exportando" />
  </pdf-drop-zone>
</template>

<script setup>
import { computed, onMounted, onUnmounted, ref, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { usePermissions } from '@/composables/usePermissions'
import TableLoadingOverlay from '@/components/commonComponents/TableLoadingOverlay.vue'
import FluentPagination from '@/components/commonComponents/FluentPagination.vue'
import PdfDropZone from '@/components/commonComponents/PdfDropZone.vue'
import ActionMenu from '@/components/shared/ActionMenu.vue'
import ClientSelect from '@/components/shared/ClientSelect.vue'
import DateRangeFilter from '@/components/shared/DateRangeFilter.vue'
import FilterBar from '@/components/shared/FilterBar.vue'
import FilterPill from '@/components/shared/FilterPill.vue'
import PdfSplitView from '@/components/shared/PdfSplitView.vue'
import StateLegend from '@/components/shared/StateLegend.vue'
import { useBillingPanel } from '@/composables/useBillingPanel'
import { useContextMenu } from '@/composables/useContextMenu'
import { useDateRangeFilter } from '@/composables/useDateRangeFilter'
import { useListLoad } from '@/composables/useListLoad'
import { useOpenFromQuery } from '@/composables/useOpenFromQuery'
import { usePage } from '@/composables/usePage'
import { useRouteFilters } from '@/composables/useRouteFilters'
import InvoiceMappers from '@/mappers/invoiceMappers'
import BillingDataService from '@/services/billing/billingDataService'
import { accionesDeFactura } from '@/utils/billing/acciones'
import {
  CONSTANCIAS, DETRACCION_SIN_CONSTANCIA, EMITIR, FILTRO_DE_ESTADO, FILTRO_DE_ORDEN, FILTRO_DE_ORIGEN, LEYENDA_DE_LA_BARRA, PILDORAS_DE_FACTURAS, SUBIR, TIPOS, TONOS_DE_FACTURA, cobroDe, condicionDe, estadoDe, montoDe, tipoDe,
} from '@/utils/billing/facturas'
import { ACEPTADA, ESTADOS as ESTADOS_SUNAT } from '@/utils/billing/sunat'
import { fechaCorta } from '@/utils/dates'
import { debounce } from '@/utils/debounce'
import { MONEDAS, importe, monto } from '@/utils/money'
import { leerPagina, porPagina } from '@/utils/pagination'
import { avisarSoloPdf } from '@/utils/pdf'
import { claveDeColumnas } from '@/utils/tables'
import DialogExportInvoices from './DialogExportInvoices.vue'
import DialogUploadConstancias from './DialogUploadConstancias.vue'
import DialogUploadInvoices from './DialogUploadInvoices.vue'

const route = useRoute()
const router = useRouter()
const { puede } = usePermissions()
// El panel de la factura y sus acciones (GlobalPanelInvoice) son de toda la app: aca solo se piden.
const panel = useBillingPanel()

const DETRACCION = [{ title: 'Con detracción', value: 'si' }, { title: 'Sin detracción', value: 'no' },
                    { title: 'Falta la constancia', value: DETRACCION_SIN_CONSTANCIA }]

const EN_LA_LISTA_ANGOSTA = ['numero', 'cliente', 'cobro']
const columnas = computed(() => [
  { title: 'Factura', key: 'numero', sortable: false },
  { title: 'Cliente · órdenes', key: 'cliente', sortable: false },
  { title: 'Emisión', key: 'fecha', sortable: false },
  { title: 'Total', key: 'total', align: 'end', sortable: false },
  { title: 'Cobro', key: 'cobro', sortable: false },
  { title: 'Opciones', key: 'acciones', align: 'center', sortable: false },
].filter(c => vista.value === null || EN_LA_LISTA_ANGOSTA.includes(c.key)))

const facturas = ref([])
const total = ref(0)
const { opciones, alInicio } = usePage(() => recargar())
const filtros = ref({ q: '', pildora: null, cliente: null, desde: '', hasta: '', estado: null, currency: null,
                      detraccion: null, orden: null, origen: null })
useRouteFilters(({ q, pildora, estado }) => {
  filtros.value.q = q || ''
  filtros.value.pildora = pildora || null
  filtros.value.estado = estado ? Number(estado) : null
})
const alternarPildora = (valor) => { filtros.value.pildora = filtros.value.pildora === valor ? null : valor }
const { rango, aplicarRango, limpiarRango } = useDateRangeFilter(filtros)
const vista = ref(null)
const tituloDe = (factura) => [factura.invoice_number, factura.cliente].filter(Boolean).join(' · ')

const { cargando, cargar, textoSinDatos } = useListLoad({ filas: facturas, total, porDefecto: 'No se pudo leer la lista de facturas.' })

function recargar () {
  const conValor = Object.fromEntries(Object.entries(filtros.value).filter(([, v]) => v))
  const { page, itemsPerPage } = opciones.value
  return cargar(() => BillingDataService.listInvoices({ ...conValor, tipo: 'fiscal', ...porPagina(page, itemsPerPage) }), ({ data }) => {
    const pagina = leerPagina(data)
    facturas.value = pagina.filas.map(InvoiceMappers.getMap)
    total.value = pagina.total
  })
}

// Una factura cambio (abono, estado, edicion): se trae solo esa; si no esta en la pagina, se recarga.
async function refrescarFila (event) {
  const posicion = facturas.value.findIndex(f => f.id === event.detail)
  if (posicion === -1) return recargar()
  try {
    const fresca = leerPagina((await BillingDataService.listInvoices({ invoice_id: event.detail })).data).filas[0]
    if (!fresca) return recargar()
    facturas.value[posicion] = InvoiceMappers.getMap(fresca)
  } catch {
    recargar()
  }
}

const exportando = ref(false)
const creando = ref(false)
const pdfsSoltados = ref([])
const subiendoConstancias = ref(false)

function subir (pdfs = []) {
  pdfsSoltados.value = pdfs
  creando.value = true
}

// Desde el panel de subidas: la factura o la nota que SUNAT rechazo, en su panel.
useOpenFromQuery((tipo, id) => panel.abrir(tipo, id))

// Con PDF se ve al costado; sin PDF (las sin comprobante) se abren sus abonos.
function abrir (factura) {
  if (factura.pdf_url) vista.value = factura.id
  else panel.ejecutar('invoice', 'abonos', factura)
}

const { menu, alClickDerecho, alBotonDeFila, estaEnElMenu } = useContextMenu(facturas)

watch(filtros, debounce(alInicio), { deep: true })

// Desde Órdenes llega con ?ordenes=1,2: la factura se abre llena con sus equipos.
onMounted(() => {
  window.addEventListener('wss-reload-invoices', recargar)
  window.addEventListener('wss-update-invoice-row', refrescarFila)
  // Despues de la lista: las por enviar y las bajas en proceso van en segundo plano y sus filas se refrescan solas.
  recargar()
  const ids = String(route.query.ordenes || '').split(',').filter(Boolean)
  if (!ids.length) return
  router.replace({ query: {} })
  panel.emitirFactura(ids)
})
onUnmounted(() => {
  window.removeEventListener('wss-reload-invoices', recargar)
  window.removeEventListener('wss-update-invoice-row', refrescarFila)
})

const NUEVO = {
  [EMITIR]: () => panel.emitirFactura(),
  [SUBIR]: () => subir(),
  [CONSTANCIAS]: () => { subiendoConstancias.value = true },
}
defineExpose({ nuevo: (opcion) => NUEVO[opcion]() })
</script>

<style scoped>
.barra-de-cobro { display: flex; gap: 1px; height: 4px; border-radius: 2px; overflow: hidden;
  background: rgba(158, 158, 158, 0.12); }
.depositada { background: rgb(var(--v-theme-info)); }
.sin-constancia { background: rgba(var(--v-theme-on-surface), 0.5); }
.abonado { background: rgb(var(--v-theme-success)); }
</style>
