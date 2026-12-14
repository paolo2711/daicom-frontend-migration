<template>
  <workspace-layout :detalle-abierto="Boolean(elegida || opcionAbierta)" @cerrar="cerrarPanel">
    <template v-if="$slots.orden" #apoyo="{ apilado }">
      <workspace-tabs v-model="pestana" v-model:abiertos="datosAbiertos" :pestanas="pestanas" :apilado="apilado">
        <slot v-if="pestana === 'info'" name="orden" :apilado="apilado" />
        <option-rows v-else :opciones="opcionesDelPanel" :abierta="opcionAbierta" @abrir="abrirOpcion" />
      </workspace-tabs>
    </template>

    <template #lista>
      <div class="titulo-de-hoja titulo-principal flex-wrap ga-2 py-2">
        <span class="mr-auto">Equipos <span class="text-medium-emphasis font-weight-regular">({{ equipments.length }})</span></span>
        <paginated-autocomplete v-if="!soloLectura" ref="buscador" v-model="buscado" lista="equipos" label="Agregar equipo del catálogo" :return-object="false"
                                item-title="name" item-value="id" prepend-inner-icon="mdi-magnify"
                                density="compact" variant="outlined" hide-details class="buscador-de-equipo"
                                @selected="agregar" />
        <v-text-field v-if="!soloLectura" v-model="correlativo" label="Certificado existente" type="number" class="campo-corto"
                      density="compact" variant="outlined" hide-details @keyup.enter="vincular">
          <template #append-inner>
            <v-btn icon size="small" variant="text" color="primary" :loading="buscandoCertificado" @click="vincular">
              <v-icon>mdi-magnify</v-icon>
            </v-btn>
          </template>
          <template v-if="puedeCrearEquipo" #append>
            <add-new-button texto="Nuevo equipo en el catálogo" @click="equipoMaestroModalRef?.open()" />
          </template>
        </v-text-field>
      </div>

      <div class="flex-grow-1 overflow-y-auto" style="min-height: 0;">
        <v-table v-if="equipments.length > 0" density="compact" class="lista-de-tarjetas" fixed-header>
          <thead>
            <tr>
              <th style="width: 9rem;">N° estimado</th>
              <th style="width: 26%;">Equipo</th>
              <th style="width: 4.5rem;">Lab</th>
              <th>Marca</th>
              <th>Modelo</th>
              <th>Serie / Código</th>
              <th>Servicio</th>
              <th></th>
            </tr>
          </thead>
          <tbody>
            <row-order-service v-for="(eq, index) in equipments" :key="clave(eq)"
                               v-bind="arrastrable(index)" :class="claseDe(index)" :eq="eq" :indice="index"
                               :estimado="numerosEstimados[index]" :error="errores[index]" :asa="asa(index)"
                               :cliente="cliente" :elegida="eq === elegida" @elegir="elegida = eq" @borrar="borrarFila" />
          </tbody>
        </v-table>
        <div v-else class="d-flex flex-column align-center justify-center fill-height ga-2 pa-8 text-medium-emphasis">
          <v-icon size="x-large">mdi-toolbox-outline</v-icon>
          {{ soloLectura ? 'Sin equipos.' : 'Agrega un equipo con el buscador de arriba.' }}
        </div>
      </div>
      <equipo-maestro-modal ref="equipoMaestroModalRef" @reload="buscador?.reload()" />
    </template>

    <template #detalle>
      <panel-order-service v-if="elegida" :eq="elegida" :indice="indiceElegida" :estimado="numerosEstimados[indiceElegida]"
                           :error="errores[indiceElegida]" :cliente="cliente" @cerrar="cerrarPanel" @otro-igual="otroIgual"
                           @borrar="borrarFila" />
      <detail-panel v-else :titulo="tituloDeOpcion" @cerrar="cerrarPanel">
        <slot name="opcion" :clave="opcionAbierta" />
      </detail-panel>
    </template>

    <template #sin-detalle>
      <detail-empty titulo="Equipo" icono="mdi-toolbox-outline" :texto="soloLectura ? 'Elige un equipo de la lista para ver sus datos.' : 'Elige un equipo de la lista para ver y llenar sus datos.'" />
    </template>
  </workspace-layout>
</template>

<script setup>
import { ref, computed, watch, nextTick, onMounted, getCurrentInstance } from 'vue'
import { useReadOnly } from '@/composables/useReadOnly'
import PaginatedAutocomplete from '@/components/commonComponents/PaginatedAutocomplete.vue'
import AddNewButton from '@/components/commonComponents/AddNewButton.vue'
import DetailEmpty from '@/components/shared/DetailEmpty.vue'
import WorkspaceLayout from '@/components/shared/WorkspaceLayout.vue'
import DetailPanel from '@/components/shared/DetailPanel.vue'
import OptionRows from '@/components/shared/OptionRows.vue'
import WorkspaceTabs from '@/components/shared/WorkspaceTabs.vue'
import { useDetailOptions } from '@/composables/useDetailOptions'
import RowOrderService from './RowOrderService.vue'
import PanelOrderService from './PanelOrderService.vue'
import CertificateDataService from '@/services/certificates/certificateDataService'
import EquipoMaestroModal from '@/views/equipments/components/EquipoMaestroModal.vue'
import CorrelativeDataService from '@/services/correlative/correlativeDataService'
import { useOrderServices } from '@/composables/useOrderServices'
import { estaPublicado, vivo } from '@/utils/certificates/estado'
import { numeroEstimado } from '@/utils/certificates/tipos'
import { useRowErrors } from '@/composables/useRowErrors'
import { useRowDrag } from '@/composables/useRowDrag'
import { copiarDebajo } from '@/utils/lists'
import { usePermissions } from '@/composables/usePermissions'
import { leerPagina, porPagina } from '@/utils/pagination'
import { equipoDeServicio } from '@/utils/orders/orderDefaults'

const props = defineProps({
  // El cliente de la orden, {id, name}: el titular de los certificados que no dicen otro.
  cliente: { type: Object, default: null },
  // Las de la pestaña Opciones, [{ clave, titulo, icono, valor }]; se abren a la derecha con el slot `opcion`.
  opcionesDelPanel: { type: Array, default: () => [] },
})
const emit = defineEmits(['update-list'])
const soloLectura = useReadOnly()

const { appContext } = getCurrentInstance()
const $swal = appContext.config.globalProperties.$swal

const { opciones } = useOrderServices()
const base_correlatives = ref({ 1: null, 2: null, 3: null })
const equipments = ref([])
const { errores, marcarErrores } = useRowErrors(equipments)
const { asa, arrastrable, claseDe, clave } = useRowDrag(equipments)

// La fila abierta en el panel.
const elegida = ref(null)
const indiceElegida = computed(() => equipments.value.indexOf(elegida.value))

const pestana = ref('info')
const datosAbiertos = ref(true)
const pestanas = computed(() => [
  { valor: 'info', texto: 'Información', icono: 'mdi-card-account-details-outline' },
  ...(props.opcionesDelPanel.length ? [{ valor: 'opciones', texto: 'Opciones', icono: 'mdi-format-list-bulleted' }] : []),
])
const { opcionAbierta, abrirOpcion, tituloDeOpcion } = useDetailOptions(elegida, () => props.opcionesDelPanel)

const buscador = ref(null)
const buscado = ref(null)
const equipoMaestroModalRef = ref(null)
// Un equipo nuevo en el catalogo es parte de editarlo: sin el permiso, se pide a quien lo tenga.
const puedeCrearEquipo = usePermissions().puede('catalogo.editar')

watch(equipments, (val) => { emit('update-list', val) }, { deep: true })

onMounted(initCorrelatives)

async function initCorrelatives() {
  try {
    const { data } = await CorrelativeDataService.getTodos()
    base_correlatives.value = data
  } catch (e) {
    console.error('No se pudieron cargar los correlativos base', e)
  }
}

// El numero que tomaria una fila nueva si nadie mas toma numeros antes de guardar.
function estimadoDe(index) {
  const fila = equipments.value[index]
  const base = base_correlatives.value[fila.certificate_type]
  if (!base) return null
  const antes = equipments.value.slice(0, index).filter(e => e.modo === 'nuevo' && e.certificate_type === fila.certificate_type)
  return Number(base) + antes.length
}

const estimados = () => equipments.value.map((e, i) => (e.modo === 'nuevo' ? estimadoDe(i) : null))
const numerosEstimados = computed(() => estimados().map((n, i) => numeroEstimado(equipments.value[i].certificate_type, n)))

function abrir(fila, despuesDe = equipments.value.length - 1) {
  equipments.value.splice(despuesDe + 1, 0, fila)
  elegida.value = fila
}

// El servicio se repite del ultimo equipo agregado. El laboratorio es el del equipo, o el
// del ultimo si es el mismo equipo.
function agregar(equipo) {
  if (!equipo) return
  const anterior = equipments.value.findLast(e => e.modo === 'nuevo')
  const igual = anterior?.name === equipo.name ? anterior : null
  abrir({
    ...equipoDeServicio(),
    name: equipo.name,
    lab: equipo.laboratorio?.id ?? igual?.lab ?? null,
    lab_data: equipo.laboratorio ?? igual?.lab_data ?? null,
    tipo_servicio: anterior?.tipo_servicio ?? null,
    certificate_type: anterior?.certificate_type ?? null,
  })
  nextTick(() => { buscado.value = null })
}

function otroIgual() {
  elegida.value = copiarDebajo(equipments.value, indiceElegida.value,
    ({ name, lab, lab_data, tipo_servicio, certificate_type, marca, modelo, titular, titular_data }) =>
      ({ modo: 'nuevo', name, lab, lab_data, tipo_servicio, certificate_type, marca, modelo, titular, titular_data }))
}

function cerrarPanel() {
  elegida.value = null
  opcionAbierta.value = null
  nextTick(() => buscador.value?.$el.querySelector('input')?.focus())
}

// Las lineas guardadas que se borran de la lista salen de la orden al guardar.
const quitadas = ref([])

function borrarFila(indice) {
  const fila = equipments.value[indice]
  if (fila === elegida.value) elegida.value = null
  if (fila.modo === 'linea') quitadas.value.push(fila.id)
  equipments.value.splice(indice, 1)
}

const correlativo = ref('')
const buscandoCertificado = ref(false)

async function vincular() {
  if (!correlativo.value) return
  buscandoCertificado.value = true
  try {
    const res = await CertificateDataService.getFiltered({ ...porPagina(1, 50), correlative: Number(correlativo.value) })
    const cert = leerPagina(res.data).filas.find(c => !c.order && vivo(c))
    if (!cert) {
      $swal.fire('No encontrado', 'No se encontró un certificado suelto o válido con ese número.', 'warning')
      return
    }
    if (equipments.value.some(e => e.modo === 'existente' && e.cert_id === cert.id)) {
      $swal.fire('Atención', 'Este certificado ya está en la lista.', 'warning')
      return
    }
    abrir({
      modo: 'existente',
      cert_id: cert.id,
      name: cert.equipment,
      registry_code: cert.registry_code,
      numero: cert.numero,
      lab: cert.lab,
      lab_data: cert.lab_data,
      certificate_type: cert.certificate_type,
      // El servicio de un certificado suelto es el primero que lleva su tipo, como lo decide el back.
      tipo_servicio: opciones.value.find(o => o.certificate_type === cert.certificate_type)?.tipo_servicio,
      marca: cert.brand,
      modelo: cert.model,
      serie: cert.serie,
      titular: cert.client_data.id,
      titular_data: cert.client_data,
    })
    correlativo.value = ''
  } catch {
    $swal.fire('Error', 'Hubo un problema al buscar el certificado.', 'error')
  } finally {
    buscandoCertificado.value = false
  }
}

// Las de un borrador o las de una cotizacion.
function cargarFilas({ items }) {
  equipments.value = [...items]
}

// Las lineas vivas de una orden guardada, para editarla. `titular` queda en null si es el cliente de la orden.
function cargarLineas(lineas) {
  quitadas.value = []
  equipments.value = lineas.filter(l => vivo(l.certificate)).map(({ certificate: cert, ...linea }) => ({
    modo: 'linea',
    id: linea.id,
    cert_id: cert?.id ?? null,
    registry_code: cert?.registry_code,
    numero: cert?.numero,
    name: linea.equipo,
    tipo_servicio: linea.tipo_servicio,
    certificate_type: cert?.certificate_type ?? null,
    tipo_guardado: cert?.certificate_type ?? null,
    lab: linea.lab,
    lab_data: linea.lab_data,
    marca: linea.marca,
    modelo: linea.modelo,
    serie: linea.serie,
    comentario: linea.comentario,
    titular: cert?.client_data?.id ?? null,
    titular_data: cert?.client_data ?? null,
    publicado: estaPublicado(cert),
  }))
}

// Lo que manda la orden editada: de las lineas guardadas solo lo que se corrige.
function paraGuardar() {
  const items = equipments.value.map((fila) => {
    if (fila.modo !== 'linea') return fila
    const { id, name, lab, tipo_servicio, certificate_type, marca, modelo, serie, comentario, titular } = fila
    return { id, name, lab, tipo_servicio, certificate_type, marca, modelo, serie, comentario,
             ...(certificate_type && { titular: titular ?? props.cliente?.id }) }
  })
  return { items, quitar: quitadas.value }
}

defineExpose({ cargarFilas, cargarLineas, paraGuardar, marcarErrores, estimados })
</script>
