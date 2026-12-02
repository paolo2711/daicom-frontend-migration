<template>
  <v-dialog v-model="dialogModel" class="dialog-premium" width="60rem" height="35rem" persistent>
    <v-card class="abonos d-flex flex-column">
      <base-modal-header title="Abonos" icon="mdi-cash-register" @close="closeDialog">
        <span v-if="invoice" class="text-truncate">{{ subtitulo }}</span>
      </base-modal-header>

      <div class="cuerpo">
        <section class="hoja hoja-de-apoyo zona">
          <div class="titulo-de-hoja">Cuenta</div>
          <div class="d-flex flex-column ga-3 px-4 pb-4">
            <amount-breakdown v-if="desglose" v-bind="desglose" />
            <div class="subtitulo">Historial</div>
            <div v-if="!historial.length" class="text-body-2 text-medium-emphasis">Todavía no hay abonos.</div>
            <div v-for="fila in historial" :key="fila.clave" class="fila-que-abre abono"
                 :class="{ abierta: fila.clave === claveEnEdicion }">
              <div class="flex-grow-1" style="min-width: 0;">
                <div class="font-weight-bold">{{ monto(fila.monto, fila.moneda) }}</div>
                <div class="text-caption text-medium-emphasis">{{ fila.texto }}</div>
                <div v-if="fila.notas" class="text-caption text-medium-emphasis font-italic">"{{ fila.notas }}"</div>
              </div>
              <v-btn v-if="fila.comprobante" v-bind="BOTON" color="primary" :href="fila.comprobante"
                     target="_blank" :aria-label="fila.verArchivo">
                <v-icon>mdi-file-eye</v-icon><v-tooltip activator="parent" location="bottom">{{ fila.verArchivo }}</v-tooltip>
              </v-btn>
              <v-btn v-if="!esAnulada" v-bind="BOTON" color="primary" aria-label="Editar" @click="fila.editar">
                <v-icon>mdi-pencil</v-icon><v-tooltip activator="parent" location="bottom">Editar</v-tooltip>
              </v-btn>
              <v-btn v-bind="BOTON" color="error" aria-label="Eliminar" @click="fila.eliminar">
                <v-icon>mdi-delete</v-icon><v-tooltip activator="parent" location="bottom">Eliminar</v-tooltip>
              </v-btn>
            </div>
          </div>
        </section>

        <pdf-drop-zone class="hoja con-zona" :accept="ARCHIVOS" label="Suelta el PDF o la imagen aquí"
                       :disabled="esAnulada" @file="(soltado) => (file = soltado)" @invalid="avisarPdfOImagen">
          <div class="zona">
            <div class="titulo-de-hoja">
              {{ tituloDelFormulario }}
              <v-btn v-if="claveEnEdicion" variant="text" size="small" prepend-icon="mdi-close" class="ms-auto"
                     @click="resetLocalForm">
                Cancelar
              </v-btn>
            </div>
            <v-form ref="liquidarFormRef" class="d-flex flex-column ga-3 px-4 pb-4" @submit.prevent>
              <v-select v-model="payment_data.payment_method" label="Forma de pago" :items="formas"
                        :item-props="propsDeForma" v-bind="CAMPO" :disabled="esAnulada" />
              <button type="button" class="sugerido con-marca" :disabled="!seSugiere"
                      @click="payment_data.amount = sugerido.valor">
                <span class="que">
                  <span class="text-caption text-medium-emphasis">{{ sugerido.texto }}</span>
                  <strong>
                    {{ sugerido.monto }}
                    <span v-if="sugerido.cambio" class="cambio text-caption text-medium-emphasis">{{ sugerido.cambio }}</span>
                  </strong>
                </span>
                <span v-if="seSugiere" class="usar">
                  <v-icon size="16" start>mdi-arrow-down-bold-circle-outline</v-icon>Usar este monto
                </span>
              </button>
              <div class="dos-campos">
                <v-text-field v-model="payment_data.amount" :label="esAutodetraccion ? 'Monto depositado' : 'Monto pagado'"
                              :prefix="simboloDe(monedaDelFormulario)" type="number" step="0.01" v-bind="CAMPO"
                              :disabled="esAnulada" :rules="[v => !!v || 'Falta el monto.']" :hide-details="false" />
                <date-picker :label="esAutodetraccion ? 'Fecha del depósito' : 'Fecha de pago'"
                             :date="payment_data.payment_date" :campo="{ disabled: esAnulada }"
                             @setPickedDate="(value) => (payment_data.payment_date = value)" />
              </div>
              <v-file-input v-model="file" :label="nombreDelArchivo" prepend-icon="" prepend-inner-icon="mdi-paperclip"
                            show-size :accept="ARCHIVOS" v-bind="CAMPO" :disabled="esAnulada" />
              <v-textarea v-model="payment_data.notes" label="Comentario" placeholder="Opcional" rows="2" auto-grow
                          v-bind="CAMPO" :disabled="esAnulada" />
            </v-form>
          </div>
        </pdf-drop-zone>
      </div>

      <v-card-actions class="pie">
        <span v-if="esAnulada" class="text-body-2 text-medium-emphasis">Anulada: solo se puede ver</span>
        <v-spacer />
        <v-btn variant="tonal" class="font-weight-bold px-5" @click="closeDialog">Cerrar</v-btn>
        <v-btn v-if="!esAnulada" color="primary" variant="flat" class="font-weight-bold px-5"
               :loading="is_on_sending_process" @click="save">
          {{ textoDelBoton }}
        </v-btn>
      </v-card-actions>
    </v-card>
  </v-dialog>
</template>

<script setup>
import AmountBreakdown from '@/components/shared/AmountBreakdown.vue'
import { desgloseDeFactura } from '@/utils/billing/desglose'
import { Toast } from '@/plugins/alerts'
import { computed, nextTick, reactive, ref, watch } from 'vue'
import Swal from 'sweetalert2'
import BillingDataService from '@/services/billing/billingDataService'
import DatePicker from '@/components/commonComponents/DatePicker.vue'
import BaseModalHeader from '@/components/commonComponents/BaseModalHeader.vue'
import { fechaCorta, hoyISO } from '@/utils/dates'
import { AUTODETRACCION, DETRACCION, FORMAS_DE_PAGO, anulada, formaDePago, nombreDe } from '@/utils/billing/facturas'
import { monedaYCambio, monto, simboloDe } from '@/utils/money'
import { avisarHecho } from '@/utils/documents/avisos'
import PdfDropZone from '@/components/commonComponents/PdfDropZone.vue'
import { avisarPdfOImagen } from '@/utils/pdf'
import { mensajeDeError } from '@/utils/errors'

const props = defineProps({
  modelValue: { type: Boolean, default: false },
  invoice: { type: Object, default: null }
})

const emit = defineEmits(['update:modelValue', 'close'])

const BOTON = { icon: true, size: 'small', variant: 'text', density: 'comfortable' }
const CAMPO = { variant: 'outlined', density: 'compact', hideDetails: 'auto' }
const ARCHIVOS = 'image/*,application/pdf'

const dialogModel = computed({
  get: () => props.modelValue,
  set: (val) => emit('update:modelValue', val)
})

const monedaActual = computed(() => props.invoice?.currency || 'PEN')
const esAnulada = computed(() => anulada(props.invoice || {}))
const subtitulo = computed(() => {
  const f = props.invoice
  return [nombreDe(f), f.cliente, monedaYCambio(f.currency, f.exchange_rate?.toFixed(3))].filter(Boolean).join(' · ')
})

// Se piden al abrir, con por que no va cada detraccion: la fila de la tabla solo trae cuantos abonos son.
const sinLeer = (texto) => ({ por_que_sin_detraccion: texto, por_que_sin_autodetraccion: texto })
const abonosDeLaFactura = ref([])
const motivos = ref(sinLeer('Cargando…'))
async function cargarAbonos () {
  if (!props.invoice) return
  motivos.value = sinLeer('Cargando…')
  try {
    const { abonos, ...porQue } = (await BillingDataService.listInvoicePayments(props.invoice.id)).data
    abonosDeLaFactura.value = abonos
    motivos.value = porQue
  } catch (error) {
    motivos.value = sinLeer('No se pudo leer: vuelva a abrir Abonos.')
    Swal.fire('No se cargaron los abonos', mensajeDeError(error, 'No se pudieron leer los abonos.'), 'error')
  }
}

const saldo = computed(() => Math.max(Number(props.invoice?.saldo_pendiente) || 0, 0))
const desglose = computed(() => (props.invoice ? desgloseDeFactura(props.invoice) : null))

const is_on_sending_process = ref(false)
const file = ref(null)
const liquidarFormRef = ref(null)
// La fila del historial que se edita: el id del abono o AUTODETRACCION.
const claveEnEdicion = ref(null)

// La que deposito DAICOM: va en el historial, pero no es un abono ni suma a lo abonado. Siempre en soles.
const autodetraccion = computed(() => props.invoice?.autodetraccion || null)
const historial = computed(() => [
  ...abonosDeLaFactura.value.map(pago => ({
    clave: pago.id, monto: pago.amount, moneda: monedaActual.value, notas: pago.notes,
    texto: `${formaDePago(pago).texto} · ${fechaCorta(pago.payment_date)}`, comprobante: pago.payment_proof,
    verArchivo: 'Ver comprobante', editar: () => prepararEdicion(pago), eliminar: () => eliminarPago(pago.id),
  })),
  ...(autodetraccion.value ? [{
    clave: AUTODETRACCION, monto: autodetraccion.value.amount, moneda: 'PEN', notas: autodetraccion.value.notes,
    texto: `Autodetracción · la depositó DAICOM · ${fechaCorta(autodetraccion.value.payment_date)}`,
    comprobante: autodetraccion.value.payment_proof, verArchivo: 'Ver constancia',
    editar: prepararEdicionDeAutodetraccion, eliminar: eliminarAutodetraccion,
  }] : []),
])

const payment_data = reactive({
  amount: '',
  payment_method: 'TRANSFERENCIA',
  notes: '',
  payment_date: hoyISO()
})

const esAutodetraccion = computed(() => payment_data.payment_method === AUTODETRACCION)
// Lo que la factura no admite lo dice el back; aca va lo que depende de la fila que se edita.
const porQueNoAutodetraccion = computed(() => {
  if (claveEnEdicion.value === AUTODETRACCION) return ''
  if (claveEnEdicion.value) return 'Un abono no se pasa a autodetracción.'
  if (autodetraccion.value) return 'Ya está registrada: se corrige con el lápiz de su fila.'
  return motivos.value.por_que_sin_autodetraccion
})
const porQueNoAbono = (forma) => {
  if (claveEnEdicion.value === AUTODETRACCION) return 'La autodetracción no se pasa a abono.'
  return forma === DETRACCION ? motivos.value.por_que_sin_detraccion : ''
}
const formas = computed(() => [
  ...Object.entries(FORMAS_DE_PAGO).map(([value, { texto }]) => ({
    value, title: texto, porQueNo: porQueNoAbono(value),
    explica: value === DETRACCION ? 'La depositó el cliente en el Banco de la Nación. Suma a lo abonado.' : '',
  })),
  { value: AUTODETRACCION, title: 'Autodetracción', porQueNo: porQueNoAutodetraccion.value,
    explica: 'La depositó DAICOM porque el cliente pagó el total. Va en soles y no suma a lo abonado.' },
])
const propsDeForma = (forma) => ({ disabled: !!forma.porQueNo, subtitle: forma.porQueNo || forma.explica })
const monedaDelFormulario = computed(() => (esAutodetraccion.value ? 'PEN' : monedaActual.value))
const tituloDelFormulario = computed(() => {
  if (esAutodetraccion.value) return claveEnEdicion.value ? 'Editar autodetracción' : 'Registrar autodetracción'
  return claveEnEdicion.value ? 'Editar abono' : 'Nuevo abono'
})
const textoDelBoton = computed(() => {
  if (claveEnEdicion.value) return 'Guardar cambios'
  return esAutodetraccion.value ? 'Registrar autodetracción' : 'Registrar abono'
})
const nombreDelArchivo = computed(() => {
  if (esAutodetraccion.value) {
    return claveEnEdicion.value ? 'Otra constancia de la autodetracción (opcional)' : 'Constancia de la autodetracción'
  }
  return payment_data.payment_method === DETRACCION ? 'Constancia de detracción (opcional)' : 'Boleta o voucher (opcional)'
})
// La detraccion de una factura en dolares tambien en soles (la del back): su constancia viene en soles.
const sugerido = computed(() => {
  const f = props.invoice
  if (claveEnEdicion.value) return { texto: 'Editando', monto: 'El monto se corrige a mano.', valor: 0 }
  const conMonto = (texto, valor, cambio = '') => ({ texto, valor, cambio, monto: monto(valor, monedaDelFormulario.value) })
  if (esAutodetraccion.value) return conMonto('Detracción por depositar', f?.detraccion_en_soles || 0)
  if (payment_data.payment_method !== DETRACCION) return conMonto('Falta cobrar', saldo.value)
  const valor = f?.detraccion_sin_constancia || 0
  const enSoles = f?.currency === 'USD' && Number(valor) && f.detraccion_en_soles
  return conMonto('Detracción de la factura', valor, enSoles ? `${monto(f.detraccion_en_soles, 'PEN')} en soles` : '')
})
const seSugiere = computed(() => !esAnulada.value && sugerido.value.valor > 0
  && Number(payment_data.amount) !== Number(sugerido.value.valor))

const resetLocalForm = () => {
  payment_data.amount = ''
  payment_data.payment_method = 'TRANSFERENCIA'
  payment_data.notes = ''
  payment_data.payment_date = hoyISO()
  file.value = null
  claveEnEdicion.value = null
  // Despues de que los campos validen el vaciado: si no, queda «Falta el monto.» al cancelar.
  nextTick(() => liquidarFormRef.value?.resetValidation())
}

watch(() => props.modelValue, (val) => {
  if (val) {
    resetLocalForm()
    abonosDeLaFactura.value = props.invoice?.payments || []
    cargarAbonos()
  }
})

function prepararEdicionDeAutodetraccion () {
  resetLocalForm()
  payment_data.payment_method = AUTODETRACCION
  claveEnEdicion.value = AUTODETRACCION
  payment_data.amount = autodetraccion.value.amount
  payment_data.payment_date = autodetraccion.value.payment_date
  payment_data.notes = autodetraccion.value.notes || ''
}

function prepararEdicion (pago) {
  resetLocalForm()
  claveEnEdicion.value = pago.id
  payment_data.amount = pago.amount
  payment_data.payment_method = pago.payment_method
  payment_data.notes = pago.notes || ''
  payment_data.payment_date = pago.payment_date
}

function guardarAutodetraccion () {
  const data = new FormData()
  data.append('amount', payment_data.amount)
  data.append('payment_date', payment_data.payment_date)
  data.append('notes', payment_data.notes || '')
  if (file.value) data.append('payment_proof', file.value)
  const hecho = claveEnEdicion.value ? 'Autodetracción actualizada' : 'Autodetracción registrada'
  return BillingDataService.saveAutodetraccion(props.invoice.id, data).then(({ data: fila }) => {
    closeDialog()
    avisarHecho(hecho, fila)
  })
}

function guardarAbono () {
  const data = new FormData()
  data.append('amount', payment_data.amount)
  data.append('payment_method', payment_data.payment_method)
  data.append('payment_date', payment_data.payment_date)
  data.append('notes', payment_data.notes || '')
  if (file.value) data.append('payment_proof', file.value)
  const editando = claveEnEdicion.value
  const peticion = editando
    ? BillingDataService.updatePayment(editando, data)
    : BillingDataService.createInvoicePayment(props.invoice.id, data)
  const hecho = editando ? 'Abono actualizado' : 'Abono registrado'
  return peticion.then(({ data: guardado }) => {
    closeDialog()
    avisarHecho(hecho, guardado)
  })
}

async function save () {
  const { valid } = await liquidarFormRef.value.validate()
  if (!valid) return
  is_on_sending_process.value = true
  const que = esAutodetraccion.value ? 'la autodetracción' : 'el abono'
  ;(esAutodetraccion.value ? guardarAutodetraccion() : guardarAbono())
    .catch((err) => Swal.fire('Operación rechazada', mensajeDeError(err, `No se pudo guardar ${que}.`), 'error'))
    .finally(() => { is_on_sending_process.value = false })
}

function closeDialog () {
  resetLocalForm()
  emit('update:modelValue', false)
  emit('close')
}

function eliminarAutodetraccion () {
  Swal.fire({
    title: '¿Eliminar la autodetracción?',
    text: 'Se borrará el registro y su constancia.',
    icon: 'warning',
    showCancelButton: true,
    cancelButtonText: 'Cancelar',
    confirmButtonText: 'Sí, eliminar'
  }).then((result) => {
    if (!result.isConfirmed) return
    BillingDataService.deleteAutodetraccion(props.invoice.id).then(() => {
      closeDialog()
      Toast.fire({ timer: 2200, icon: 'success', title: 'Autodetracción eliminada' })
    }).catch((error) => {
      Swal.fire('No se eliminó', mensajeDeError(error, 'No se pudo eliminar la autodetracción.'), 'error')
    })
  })
}

function eliminarPago (id) {
  Swal.fire({
    title: '¿Eliminar este abono?',
    text: 'Se borrará el registro financiero y su comprobante asociado.',
    icon: 'warning',
    showCancelButton: true,
    cancelButtonText: 'Cancelar',
    confirmButtonText: 'Sí, eliminar'
  }).then((result) => {
    if (!result.isConfirmed) return
    BillingDataService.deletePayment(id).then(() => {
      Toast.fire({ timer: 2200, icon: 'success', title: 'Abono eliminado' })
      if (claveEnEdicion.value === id) resetLocalForm()
      cargarAbonos()
    }).catch((error) => {
      Swal.fire('No se eliminó', mensajeDeError(error, 'No se pudo eliminar el abono.'), 'error')
    })
  })
}
</script>

<style scoped>
/* Dos zonas que bajan cada una; si no entran lado a lado, una columna que baja entera. */
.abonos { container-type: inline-size; }
.cuerpo {
  flex: 1;
  min-height: 0;
  display: grid;
  grid-template-columns: minmax(0, 1fr) minmax(0, 1fr);
  gap: 0.75rem;
  padding: 0.75rem 1rem;
}
.zona { min-height: 0; overflow-y: auto; }
/* El marco de soltar va sobre la hoja quieta, no sobre lo que baja. */
.con-zona { display: flex; flex-direction: column; min-height: 0; }
.con-zona > .zona { flex: 1; }
.subtitulo {
  font-size: 0.75rem;
  font-weight: 500;
  letter-spacing: 0.04em;
  text-transform: uppercase;
  color: rgba(var(--v-theme-on-surface), var(--v-medium-emphasis-opacity));
}
/* Se marca la que esta en el formulario; la fila no se abre con un clic. */
.abono { gap: 0.25rem; padding-block: 0.5rem; cursor: default; }
.abono:hover { background: rgba(var(--v-theme-on-surface), 0.05); }
.abono.abierta:hover { background: rgb(var(--v-theme-panel)); }
.dos-campos { display: grid; grid-template-columns: minmax(0, 1fr) minmax(0, 1fr); align-items: start; gap: 0.75rem; }
.pie { border-top: thin solid rgba(var(--v-border-color), var(--v-border-opacity)); padding: 0.625rem 1.5rem 1rem; }
/* Alto fijo: cambiar de forma o editar no corre los campos de abajo. */
.sugerido {
  display: flex;
  flex: none;
  align-items: center;
  gap: 0.75rem;
  width: 100%;
  height: 3.75rem;
  padding: 0.5rem 0.875rem 0.5rem 1rem;
  border-radius: 0.625rem;
  text-align: left;
  font-size: 0.875rem;
  background: rgb(var(--v-theme-panel));
  transition: opacity 0.15s;
}
.sugerido .que { display: flex; flex-direction: column; min-width: 0; }
.sugerido strong { font-size: 1rem; font-variant-numeric: tabular-nums; }
.sugerido .cambio { font-weight: 400; margin-left: 0.5rem; }
.sugerido .usar { margin-left: auto; font-weight: 600; white-space: nowrap; }
.sugerido:hover:not(:disabled) .usar { text-decoration: underline; }
.sugerido:focus-visible { outline: 0.125rem solid rgb(var(--v-theme-seleccion)); outline-offset: 0.125rem; }
.sugerido:disabled { opacity: 0.45; }
/* Al final: pisa las reglas de arriba. Angosto, «Usar este monto» baja para que el monto entre en una linea. */
@container (max-width: 44rem) {
  .cuerpo { grid-template-columns: minmax(0, 1fr); grid-auto-rows: max-content; overflow-y: auto; }
  .zona { overflow: visible; }
  .dos-campos { grid-template-columns: minmax(0, 1fr); }
  .sugerido { flex-direction: column; align-items: stretch; justify-content: center; gap: 0.25rem; height: 5.25rem; }
  .sugerido .usar { margin-left: 0; }
}
</style>
