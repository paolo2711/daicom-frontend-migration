<template>
  <v-dialog v-model="dialog" class="dialog-premium" fullscreen persistent>
    <v-card class="d-flex flex-column" style="height: 100%;">
      <base-modal-header :title="titulo" icon="mdi-file-document-plus" @close="salir">
        <span v-if="!editando && next_order_number">
          Sig. Orden: <span class="font-weight-bold ml-1">{{ next_order_number }}</span>
        </span>
      </base-modal-header>

      <v-card-text class="pt-4 d-flex flex-column pantalla-de-trabajo"
                   style="flex-grow: 1; min-height: 0; overflow-y: hidden;">
        <v-form ref="addOrderForm" v-model="is_valid" :disabled="soloLectura"
                class="d-flex flex-column flex-grow-1 columna-de-trabajo"
                style="min-height: 0;" @submit.prevent>

          <component :is="esDeServicio(order) ? FormOrderService : FormOrderRental" ref="formRef"
                     :key="`${order.order_type}-${dialog}`"
                     v-bind="esDeServicio(order) ? { cliente: clienteOrden } : {}" :opciones-del-panel="opcionesDelPanel"
                     @update-list="list => items_to_save = list">
            <template #orden="{ apilado }">
              <div class="d-flex flex-column ga-3">
                <ClientLookupBar v-model="order.client" :creatable="!soloLectura" :seed="clienteOrden" :campo="CAMPO"
                                 :forma="apilado ? 'apilada' : 'ajustada'"
                                 @client-selected="c => (clienteOrden = { id: c.id, name: c.name })" />
                <div v-if="sinPasar.length" class="text-caption text-medium-emphasis">
                  No pasaron a la orden: {{ sinPasar.join(', ') }}
                </div>
                <v-text-field v-if="esAlquiler(order)" v-model="order.client_order_reference" label="Ref. OC del cliente"
                              v-bind="CAMPO" />
                <v-textarea v-model="observaciones" label="Observaciones" :maxlength="largoDeObservacion" rows="3"
                            auto-grow v-bind="CAMPO" />
              </div>
            </template>
            <template #opcion="{ clave }">
              <documents-order v-if="clave === 'documentos'" v-model:pendientes="documentos" :orden="editando"
                               :alquiler="esAlquiler(order)" :cliente-id="order.client" />
              <versions-order-service v-else-if="clave === 'versiones'" :orden-id="editando.id" />
            </template>
          </component>

        </v-form>
      </v-card-text>

      <form-footer accion="Guardar orden" :listo="sePuedeGuardar" :ocupado="is_on_sending_process"
                   :solo-lectura="motivoSoloLectura"
                   :vista="esDeServicio(order) ? vista : null" :titulo="titulo"
                   :accion-en-vista="SE_IMPRIME_AQUI ? 'Guardar e imprimir' : ''" icono-en-vista="mdi-printer"
                   @cancelar="salir" @confirmar="save()" @confirmar-en-vista="save(true)">
        <template #inicio>
          <resumen-equipos :filas="items_to_save" :por-tipo="esDeServicio(order)" />
        </template>
        <template v-if="esDeServicio(order)" #extra>
          <v-btn variant="tonal" class="font-weight-bold px-4" prepend-icon="mdi-printer"
                 :disabled="!sePuedeGuardar || is_on_sending_process || !SE_IMPRIME_AQUI" @click="save(true)">
            Guardar e imprimir
          </v-btn>
        </template>
      </form-footer>
    </v-card>
    <dialog-certificate-owners :cambio="cambioDeCliente" @volver="volverAlCliente" @aplicado="aceptarCliente" />
  </v-dialog>
</template>

<script setup>
import ClientLookupBar from '@/components/shared/ClientLookupBar.vue'
import { ref, computed, watch, nextTick, getCurrentInstance, reactive } from 'vue'
import { useLocalDraft } from '@/composables/useLocalDraft'
import { usePermissions } from '@/composables/usePermissions'
import { provideReadOnly } from '@/composables/useReadOnly'
import { usePdfPreview } from '@/composables/usePdfPreview'
import { useSavedNumbers } from '@/composables/useSavedNumbers'
import { mensajeDeError } from '@/utils/errors'
import { CAMPO } from '@/utils/fields'
import { SERVICIO, esAlquiler, esDeServicio } from '@/utils/orders/estado'
import OrderDataService from '@/services/orders/orderDataService'
import FormOrderService from './services/FormOrderService.vue'
import FormOrderRental from './rentals/FormOrderRental.vue'
import DocumentsOrder from './DocumentsOrder.vue'
import { documentosDelPedido, sinPendientes, subirPendientes } from '@/utils/orders/documentos'
import { CURRENT_ORDER_SCHEMA, ordenDe } from '@/utils/orders/orderDefaults'
import ResumenEquipos from './ResumenEquipos.vue'
import DialogCertificateOwners from './services/DialogCertificateOwners.vue'
import VersionsOrderService from './services/VersionsOrderService.vue'
import FormFooter from '@/components/shared/FormFooter.vue'
import { imprimirIngreso } from '@/utils/orders/ingreso'
import { SE_IMPRIME_AQUI } from '@/utils/pdf'
import ClientDataService from '@/services/clients/clientDataService'
import { sinServicio, useOrderServices } from '@/composables/useOrderServices'


const { appContext } = getCurrentInstance()
const $swal = appContext.config.globalProperties.$swal
const avisarNumeros = useSavedNumbers()
const emit = defineEmits(['guardada'])

const dialog                = ref(false)
const is_on_sending_process = ref(false)
const is_valid              = ref(false)
const next_order_number     = ref('')
const order                 = ref({ client: null, order_type: SERVICIO })
// Solo las de servicio.
const observaciones         = ref('')
const { largoDeObservacion } = useOrderServices()
const items_to_save         = ref([])
const sePuedeGuardar = computed(() => is_valid.value && items_to_save.value.length > 0
  && !(esDeServicio(order.value) && sinServicio(items_to_save.value)))
const addOrderForm          = ref(null)

const formRef               = ref(null)
// Los items de la cotizacion de la que sale que no pasan a la orden.
const sinPasar              = ref([])
// La orden de servicio que se edita; null al crear una.
const editando              = ref(null)
// Una guardada, para quien no la puede editar: se ve igual y dice quien la cambia (R9).
const { puede } = usePermissions()
const soloLectura = computed(() => Boolean(editando.value)
  && !puede(esAlquiler(order.value) ? 'alquileres.editar' : 'servicios.editar'))
const motivoSoloLectura = computed(() => (soloLectura.value
  ? `Solo para ver: la cambia quien tenga «Editar órdenes de ${esAlquiler(order.value) ? 'alquiler' : 'servicio'}», `
    + 'en Administración › Permisos.'
  : ''))
provideReadOnly(soloLectura)
const titulo = computed(() => (editando.value
  ? `Orden ${editando.value.order_number}`
  : `Generar Orden de ${esDeServicio(order.value) ? 'Servicio' : 'Alquiler'}`))

// El cliente de la orden con su nombre: el panel lo muestra como titular de los certificados.
const clienteOrden          = ref(null)
watch(() => order.value.client, async (id) => {
  if (!id || clienteOrden.value?.id === id) return
  const { data } = await ClientDataService.get(id)
  if (order.value.client === id && clienteOrden.value?.id !== id) clienteOrden.value = { id, name: data.name }
})

// Editando, cambiar el cliente pregunta a nombre de quien queda cada certificado ya guardado.
const clienteAceptado       = ref(null)
const cambioDeCliente       = ref(null)
watch(clienteOrden, (nuevo) => {
  if (!editando.value || !nuevo || [clienteAceptado.value?.id, cambioDeCliente.value?.nuevo.id].includes(nuevo.id)) return
  const filas = items_to_save.value.filter(f => f.modo === 'linea' && f.cert_id)
  if (filas.length) cambioDeCliente.value = { anterior: clienteAceptado.value, nuevo, filas }
  else clienteAceptado.value = nuevo
})

function volverAlCliente() {
  cambioDeCliente.value = null
  clienteOrden.value = clienteAceptado.value
  order.value.client = clienteAceptado.value.id
}

function aceptarCliente() {
  clienteAceptado.value = cambioDeCliente.value.nuevo
  cambioDeCliente.value = null
}

watch(() => order.value.order_type, () => { calculateNextNumber() })

// Lo que se vincula, se sube o se quita en Documentos: se guarda con la orden.
const documentos = ref(sinPendientes())

// La orden sin guardar: la nueva de cada tipo o la que sale de una cotizacion. La ya guardada se abre como esta.
const origen = ref('')
const borrador = useLocalDraft({
  clave: () => !editando.value && `orden_${order.value.order_type}_${origen.value}`,
  version: CURRENT_ORDER_SCHEMA,
  datos: () => {
    const { client, client_order_reference } = order.value
    const { cotizaciones, valorizaciones, guias } = documentos.value
    return { client, client_order_reference, observaciones: observaciones.value, items: items_to_save.value,
             vinculos: { cotizaciones, valorizaciones, guias } }
  },
  fuera: () => [...documentos.value.archivos.map(a => a.archivo.name), ...documentos.value.quitar_documentos],
  llenar,
  resumen: ({ items }) => items.length && `Hay una orden de ${esDeServicio(order.value) ? 'servicio' : 'alquiler'} sin `
    + `guardar con ${items.length} ${items.length === 1 ? 'equipo' : 'equipos'}`,
})

async function llenar(guardada) {
  const { vinculos, items, observaciones: texto, ...datos } = ordenDe(guardada, order.value.order_type)
  order.value = { ...order.value, ...datos }
  observaciones.value = texto
  documentos.value = { ...sinPendientes(), ...vinculos }
  await nextTick()
  formRef.value?.cargarFilas({ items })
}
// La pestaña Opciones: los documentos de la orden y, al editar una de servicio, las versiones de su ingreso.
const opcionesDelPanel = computed(() => [
  { clave: 'documentos', titulo: 'Documentos', icono: 'mdi-paperclip' },
  ...(editando.value && esDeServicio(order.value)
    ? [{ clave: 'versiones', titulo: 'Versiones del ingreso', icono: 'mdi-history' }] : []),
])

// `cotizacion`, la orden que el back arma desde una (documents/<id>/orden): queda vinculada a ella.
async function open(tipo, cotizacion = null) {
  editando.value = null
  clienteOrden.value = null
  order.value = { order_type: tipo }
  sinPasar.value = cotizacion?.sin_pasar ?? []
  origen.value = cotizacion ? `cotizacion_${cotizacion.documento.id}` : 'nueva'
  dialog.value = true
  calculateNextNumber()
  await llenar(cotizacion ? { client: cotizacion.client, items: cotizacion.filas,
                              vinculos: { cotizaciones: [cotizacion.documento] } } : {})
  await borrador.abrir()
}

// Una orden guardada, como la manda su fila, con sus equipos. `opcion`: la que se abre de entrada.
async function editar(orden, opcion = null) {
  const { data: lineas } = await OrderDataService.getEquipos(orden.id)
  editando.value = orden
  clienteOrden.value = clienteAceptado.value = { id: orden.client_data.id, name: orden.client_data.name }
  observaciones.value = orden.observaciones || ''
  order.value = { client: orden.client_data.id, order_type: orden.order_type,
                  client_order_reference: orden.client_order_reference || '' }
  documentos.value = sinPendientes()
  dialog.value = true
  await nextTick()
  formRef.value?.cargarLineas(lineas)
  if (opcion) formRef.value?.mostrarOpcion(opcion)
  await borrador.abrir()
}

async function calculateNextNumber() {
  try {
    const { data } = await OrderDataService.siguienteNumero(order.value.order_type)
    next_order_number.value = data.numero
  } catch {
    next_order_number.value = ''
  }
}

// Con `imprimir`, despues de guardar manda el ingreso al dia a la impresora.
async function save(imprimir = false) {
  if (items_to_save.value.length === 0) return
  is_on_sending_process.value = true

  try {
    if (editando.value) {
      const id = editando.value.id
      await guardarEdicion()
      if (imprimir) await imprimirGuardada(id)
      return
    }
    const payload_orden = { client: order.value.client, order_type: order.value.order_type }
    if (esAlquiler(order.value) && order.value.client_order_reference) {
      payload_orden.client_order_reference = order.value.client_order_reference
    }
    payload_orden.items = items_to_save.value
    payload_orden.observaciones = observaciones.value

    const filas = items_to_save.value
    const estimados = formRef.value?.estimados?.()
    const { data } = await OrderDataService.create({ ...payload_orden, ...documentosDelPedido(documentos.value) })
    const { fallaron, warning } = await subirPendientes(data.id, documentos.value.archivos)

    close()
    avisarNumeros(`${data.order_number} creada`, filas, data.codigos, estimados, warning)
    avisarSinSubir(fallaron)
    if (imprimir) await imprimirGuardada(data.id)
  } catch (error) {
    const data = error.response?.data
    formRef.value?.marcarErrores(data?.filas)
    $swal.fire('No se guardó la orden', mensajeDeError(error, 'No se pudo guardar la orden.'), 'error')
  } finally {
    is_on_sending_process.value = false
  }
}

async function guardarEdicion() {
  const { items, quitar } = formRef.value.paraGuardar()
  const estimados = formRef.value.estimados()
  const nuevas = items_to_save.value.map((fila, i) => [fila, estimados[i]]).filter(([fila]) => fila.modo !== 'linea')
  const datos = { client: order.value.client, observaciones: observaciones.value, items, quitar,
                  ...documentosDelPedido(documentos.value) }
  if (esAlquiler(order.value)) datos.client_order_reference = order.value.client_order_reference
  const { data } = await OrderDataService.patch(editando.value.id, datos)
  const orden = editando.value
  const { fallaron, warning } = await subirPendientes(orden.id, documentos.value.archivos)
  close()
  avisarNumeros(`${data.order_number} guardada`, nuevas.map(([fila]) => fila), data.codigos,
                nuevas.map(([, estimado]) => estimado), warning)
  avisarSinSubir(fallaron)
  emit('guardada', orden)
}

// La orden ya quedo guardada: lo que no subio se sube de nuevo desde ella.
function avisarSinSubir(fallaron) {
  if (!fallaron.length) return
  $swal.fire({ icon: 'warning', title: 'La orden se guardó, sin estos documentos',
               text: `${fallaron.join(' ')} Súbelos desde «Ver y editar».` })
}

// Ya guardada: si el PDF falla, la orden sigue guardada y el ingreso se genera desde su menu.
const imprimirGuardada = (id) => imprimirIngreso(id).catch(error => $swal.fire('La orden se guardó',
  mensajeDeError(error, 'No se pudo generar el ingreso: genérelo desde el menú de la orden.'), 'warning'))

const vista = reactive(usePdfPreview(
  () => OrderDataService.vistaPreviaIngreso({ client: order.value.client, items: items_to_save.value }),
  error => $swal.fire('No se pudo armar la vista previa', mensajeDeError(error, 'No se pudo armar la vista previa.'), 'error')))

async function salir() {
  if (await borrador.puedeSalir()) close()
}

function close() {
  vista.cerrar()
  borrador.cerrar()
  order.value.client = null
  items_to_save.value = []
  addOrderForm.value?.resetValidation()
  dialog.value = false
}

defineExpose({ open, editar })
</script>

