<template>
  <v-dialog v-model="abierto" width="90%" max-width="30rem" persistent class="dialog-premium">
    <v-card>
      <base-modal-header title="Sin comprobante" icon="mdi-file-remove-outline" @close="cerrar">
        {{ subtitulo }}
      </base-modal-header>
      <v-card-text class="pt-4 d-flex flex-column ga-3">
        <div>
          <segmented-field v-model="moneda" :opciones="monedas" />
          <div v-if="editando" class="text-caption text-medium-emphasis mt-1">La moneda se elige al marcarla.</div>
        </div>
        <v-text-field v-model="importe" :label="`Monto (${simboloDe(moneda)})`" type="number" step="0.01"
                      prepend-inner-icon="mdi-cash" v-bind="CAMPO" />
      </v-card-text>
      <v-card-actions class="px-6 pb-4 pt-2 border-t-thin">
        <v-spacer />
        <v-btn variant="flat" class="font-weight-bold px-4" @click="cerrar">Cancelar</v-btn>
        <v-btn color="primary" variant="flat" class="font-weight-bold px-4" :loading="guardando" @click="guardar">
          {{ editando ? 'Guardar cambios' : 'Marcar sin comprobante' }}
        </v-btn>
      </v-card-actions>
    </v-card>
  </v-dialog>
</template>

<script setup>
// Una orden que se cobra sin factura: solo su moneda y su monto. Marcarla o cambiarle el monto.
import { computed, ref, watch } from 'vue'
import Swal from 'sweetalert2'
import BaseModalHeader from '@/components/commonComponents/BaseModalHeader.vue'
import SegmentedField from '@/components/shared/SegmentedField.vue'
import BillingDataService from '@/services/billing/billingDataService'
import { avisarHecho } from '@/utils/documents/avisos'
import { mensajeDeError } from '@/utils/errors'
import { CAMPO } from '@/utils/fields'
import { MONEDAS, simboloDe } from '@/utils/money'
import { marcarSinComprobante } from '@/utils/orders/sinFactura'

const props = defineProps({
  orders: { type: Array, default: () => [] },  // al marcar: las ordenes que se cobran sin factura
  invoiceToEdit: { type: Object, default: null },  // al editar: la interna de la orden
})
const abierto = defineModel({ type: Boolean, default: false })
const emit = defineEmits(['marcada', 'guardada'])

const moneda = ref('PEN')
const importe = ref('')
const guardando = ref(false)

const editando = computed(() => Boolean(props.invoiceToEdit))
const monedas = computed(() => MONEDAS.map(m => ({ valor: m.value, texto: m.title, desactivada: editando.value })))
const subtitulo = computed(() => {
  const ordenes = (editando.value ? props.invoiceToEdit.ordenes_vinculadas : props.orders).map(o => o.order_number)
  return `${ordenes.length === 1 ? 'Orden' : `${ordenes.length} órdenes`}: ${ordenes.join(', ')}`
})

watch(abierto, (si) => {
  if (!si) return
  moneda.value = props.invoiceToEdit?.currency || 'PEN'
  importe.value = props.invoiceToEdit?.amount || ''
})

async function guardar () {
  if (!(Number(importe.value) > 0)) return Swal.fire('Falta el monto', 'El monto debe ser mayor a cero.', 'warning')
  guardando.value = true
  try {
    if (!editando.value) {
      if (await marcarSinComprobante(props.orders[0], moneda.value, importe.value)) {
        emit('marcada')
        cerrar()
      }
      return null
    }
    const { data } = await BillingDataService.updateInvoice(props.invoiceToEdit.id, { amount: importe.value })
    avisarHecho('Monto actualizado', data)
    emit('guardada')
    cerrar()
  } catch (error) {
    Swal.fire('Operación rechazada', mensajeDeError(error, 'No se pudo guardar el monto.'), 'error')
  } finally {
    guardando.value = false
  }
  return null
}

function cerrar () {
  abierto.value = false
}
</script>
