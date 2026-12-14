<template>
  <v-dialog v-model="dialog" width="850" class="dialog-premium" persistent>
    <v-card>
      <base-modal-header :title="titulo" icon="mdi-certificate-outline" @close="close">
        <template v-if="!isEdit && codigoNuevo">
          Correlativo: <span class="font-weight-bold ml-1">{{ codigoNuevo }}</span>
        </template>
      </base-modal-header>

      <v-progress-linear v-if="cargando" indeterminate color="primary" height="3" />

      <v-card-text class="pt-5">
        <v-row v-if="!isEdit" justify="center" class="mb-4">
          <v-btn-toggle v-model="tipoNuevo" color="primary" selected-class="bg-primary text-white" rounded="lg" density="compact" mandatory @update:model-value="pedirCorrelativo">
            <v-btn v-for="tipo in TIPOS_CERTIFICADO" :key="tipo.value" :value="tipo.value"
                   class="font-weight-bold px-4">{{ tipo.title }}</v-btn>
          </v-btn-toggle>
        </v-row>

        <v-sheet v-if="isEdit && !cargando" border rounded="lg" class="pa-3 mb-5 text-body-2">
          <v-row dense align="center">
            <v-col cols="12" sm="6">
              <span class="text-medium-emphasis">Tipo:</span>
              <span class="font-weight-bold ml-1">{{ nombreDelTipo(ficha.certificate_type) }}</span>
              <v-btn v-if="puedeCorregir" variant="text" color="primary" size="small" density="compact" class="ml-1" @click="corregirTipo">
                Corregir
              </v-btn>
            </v-col>
            <v-col cols="12" sm="6">
              <span class="text-medium-emphasis">Estado:</span>
              <span class="font-weight-bold ml-1">{{ estado }}</span>
            </v-col>
            <v-col cols="12" sm="6">
              <span class="text-medium-emphasis">Orden:</span>
              <span class="ml-1">{{ ficha.order_number || 'Sin orden' }}</span>
            </v-col>
            <v-col cols="12" sm="6">
              <span class="text-medium-emphasis">Creado:</span>
              <span class="ml-1">{{ creado }}</span>
            </v-col>
            <v-col v-if="anteriores" cols="12">
              <span class="text-medium-emphasis">Números anteriores:</span>
              <span class="ml-1">{{ anteriores }}</span>
            </v-col>
          </v-row>
        </v-sheet>

        <v-form :disabled="cargando || soloLectura" @submit.prevent>
          <v-row dense>
            <v-col cols="12">
              <ClientLookupBar v-model="form.client" :seed="ficha.client_data" :creatable="!soloLectura" />
            </v-col>

            <v-col cols="12" :class="{ 'sin-boton': !puedeCrearEquipo }">
              <paginated-autocomplete
                ref="equipCatalogRef"
                v-model="form.equipment"
                lista="equipos"
                :return-object="false" item-title="name" item-value="id"
                :seed="equipSeed" @selected="conSuLaboratorio"
                label="Equipo" :disabled="soloLectura || publicado"
                density="compact" variant="outlined" hide-details="auto"
                prepend-inner-icon="mdi-toolbox-outline"
                clearable
              >
                <template v-if="puedeCrearEquipo" #append>
                  <add-new-button texto="Nuevo equipo en el catálogo" @click="equipoMaestroModalRef?.open()" />
                </template>
              </paginated-autocomplete>
            </v-col>

            <v-col cols="12">
              <paginated-autocomplete ref="labComboRef" v-model="form.lab"
                                      lista="laboratorios" :seed="labPropuesto || ficha.lab_data"
                                      :return-object="false" item-title="name" item-value="id"
                                      density="compact" hide-details="auto"
                                      prepend-inner-icon="mdi-flask-outline"
                                      clearable variant="outlined" label="Laboratorio" :disabled="soloLectura || publicado">
                <template v-if="puedeCrearLaboratorio" #append>
                  <add-new-button texto="Nuevo laboratorio" @click="labDialogOpen = true" />
                </template>
              </paginated-autocomplete>
            </v-col>

            <v-col cols="12" class="sin-boton">
              <v-row dense>
                <v-col v-for="campo in DEL_EQUIPO" :key="campo.clave" cols="12" md="4">
                  <v-text-field v-model="form[campo.clave]" :label="campo.etiqueta" :prepend-inner-icon="campo.icono"
                                maxlength="256" :disabled="soloLectura || publicado" density="compact" variant="outlined"
                                hide-details="auto" />
                </v-col>
                <v-col v-if="publicado" cols="12" class="text-caption text-medium-emphasis pt-0">
                  Está en la nube: equipo, laboratorio, marca, modelo y serie ya no cambian.
                </v-col>
              </v-row>
            </v-col>

            <v-col cols="12" class="sin-boton">
              <v-row dense>
                <v-col cols="12" md="4">
                  <date-picker :date="form.emission_date" label="Fecha de emisión" @setPickedDate="(value) => form.emission_date = value" />
                </v-col>
                <v-col cols="12" md="8">
                  <v-textarea v-model="form.observations" label="Observaciones internas" maxlength="256"
                              density="compact" variant="outlined" hide-details="auto" rows="1" auto-grow
                              prepend-inner-icon="mdi-comment-text-outline" @keypress="isValidCharacter"/>
                </v-col>
              </v-row>
            </v-col>
          </v-row>
        </v-form>
      </v-card-text>

      <v-card-actions v-if="soloLectura" class="px-6 pb-4 pt-2">
        <v-spacer/>
        <span class="text-body-2 text-medium-emphasis mr-3">
          Solo para ver: lo cambia quien tenga «Editar certificados», en Administración › Permisos.
        </span>
        <v-btn variant="flat" class="font-weight-bold rounded-lg px-6" @click="close">Cerrar</v-btn>
      </v-card-actions>
      <v-card-actions v-else class="px-6 pb-4 pt-2">
        <v-spacer/>
        <v-btn variant="flat" class="font-weight-bold rounded-lg mr-3 px-6" @click="close">Cancelar</v-btn>
        <v-btn color="primary" variant="flat" elevation="2" class="text-white font-weight-bold rounded-lg px-6" @click="save"
               :disabled="cargando || !form.client || !form.lab || !form.equipment"
               :loading="guardando">
          {{ isEdit ? 'Guardar Cambios' : 'Registrar' }}
        </v-btn>
      </v-card-actions>
    </v-card>

    <lab-form-dialog v-model="labDialogOpen" @reloadListComponent="labComboRef?.reload()" />

    <equipo-maestro-modal ref="equipoMaestroModalRef" @reload="equipCatalogRef?.reload()" />

    <batch-action-modal ref="batchActionModalRef" @corregido="recargarFicha" />
  </v-dialog>
</template>

<script setup>
import { Toast } from '@/plugins/alerts'
import { ref, computed, defineAsyncComponent } from 'vue'
import DatePicker from '@/components/commonComponents/DatePicker.vue'
import PaginatedAutocomplete from '@/components/commonComponents/PaginatedAutocomplete.vue'
import AddNewButton from '@/components/commonComponents/AddNewButton.vue'
import ClientLookupBar from '@/components/shared/ClientLookupBar.vue'
import EquipoMaestroModal from '@/views/equipments/components/EquipoMaestroModal.vue'
import { usePermissions } from '@/composables/usePermissions'
import { provideReadOnly } from '@/composables/useReadOnly'
import CertificateDataService from '@/services/certificates/certificateDataService.js'
import CertificateMappers from '@/mappers/certificateMappers.js'
import CorrelativeDataService from '@/services/correlative/correlativeDataService.js'
import Characters from '@/validators/commonValidators/characters.js'
import { TIPOS_CERTIFICADO, nombreDelTipo } from '@/utils/certificates/tipos'
import { ANULADO, estaFirmado, estaPublicado, estadoDe } from '@/utils/certificates/estado'
import { estaEntregado } from '@/utils/certificates/entrega'
import { fechaCorta, hoyISO } from '@/utils/dates'
import { mensajeDeError } from '@/utils/errors'
import { useAppStore } from '@/stores/appStore'

const LabFormDialog = defineAsyncComponent(() => import('@/views/labs/components/LabFormDialog.vue'))
const BatchActionModal = defineAsyncComponent(() => import('./BatchActionModal.vue'))

const appStore = useAppStore()

const dialog = ref(false)
const labDialogOpen = ref(false)
const isEdit = ref(false)
const cargando = ref(false)
const guardando = ref(false)

// `ficha` es el certificado como lo mando el server; `form`, lo que se edita.
const ficha = ref({})
const form = ref({})
const tipoNuevo = ref(1)
const correlativoNuevo = ref('')

const equipoMaestroModalRef = ref(null)
// Un equipo nuevo en el catalogo es parte de editarlo: sin el permiso, se pide a quien lo tenga.
const { puede } = usePermissions()
const puedeCrearEquipo = computed(() => puede('catalogo.editar') && !soloLectura.value)
const puedeCrearLaboratorio = computed(() => puede('laboratorios.crear') && !soloLectura.value)
const batchActionModalRef = ref(null)
const equipCatalogRef = ref(null)
const labComboRef = ref(null)
// El equipo se guarda como texto, no como id del catalogo.
const equipSeed = computed(() => ficha.value.equipment ? { id: ficha.value.equipment, name: ficha.value.equipment } : null)

// El equipo trae el laboratorio que lo calibra; sin uno, queda el ya elegido.
const labPropuesto = ref(null)
function conSuLaboratorio(equipo) {
  if (!equipo?.laboratorio) return
  form.value.lab = equipo.laboratorio.id
  labPropuesto.value = equipo.laboratorio
}

const DEL_EQUIPO = [
  { clave: 'brand', etiqueta: 'Marca', icono: 'mdi-tag-outline' },
  { clave: 'model', etiqueta: 'Modelo', icono: 'mdi-shape-outline' },
  { clave: 'serie', etiqueta: 'Serie / Código', icono: 'mdi-barcode' },
]
const publicado = computed(() => estaPublicado(ficha.value))

const NOMBRES = {
  client: 'Cliente', lab: 'Laboratorio', equipment: 'Equipo', brand: 'Marca', model: 'Modelo', serie: 'Serie',
  emission_date: 'Fecha de emisión', observations: 'Observaciones',
}

const titulo = computed(() => {
  if (!isEdit.value) return 'Nuevo Certificado'
  return ficha.value.numero ? `Certificado ${ficha.value.numero} · ${ficha.value.registry_code}` : 'Certificado'
})

const codigoNuevo = computed(() => {
  if (!correlativoNuevo.value) return ''
  return `${(form.value.emission_date || '').slice(0, 4)}-${String(correlativoNuevo.value).padStart(8, '0')}`
})

const puedeCorregir = computed(() => ficha.value.status !== ANULADO && puede('certificados.editar'))
// Uno guardado, para quien no lo puede editar: se ve igual y dice quien lo cambia (R9).
const soloLectura = computed(() => isEdit.value && !puede('certificados.editar'))
provideReadOnly(soloLectura)

const estado = computed(() => {
  const cert = ficha.value
  const texto = estadoDe(cert).texto
  if (cert.status === ANULADO) return texto

  const partes = [texto]
  if (cert.signature_requested && !estaFirmado(cert)) partes.push('firma solicitada')
  if (estaEntregado(cert)) partes.push(`entregado el ${fechaCorta(cert.sent_date)}`)
  return partes.join(' · ')
})

const creado = computed(() =>
  [fechaCorta(ficha.value.created_at), ficha.value.created_by].filter(Boolean).join(' · ')
)

const anteriores = computed(() => (ficha.value.previous_numbers || [])
  .map(n => `${n.numero} (${fechaCorta(n.created_at)} · ${n.created_by})`)
  .join(', '))

// La fila no trae el certificado entero: se pide al abrir.
const open = async (item = null) => {
  isEdit.value = Boolean(item)
  ficha.value = {}
  labPropuesto.value = null
  form.value = { client: null, lab: null, equipment: null, brand: '', model: '', serie: '', emission_date: hoyISO(),
                 observations: '' }
  dialog.value = true

  if (!item) {
    tipoNuevo.value = 1
    pedirCorrelativo()
    return
  }

  cargando.value = true
  try {
    const { data } = await CertificateDataService.get(item.id)
    ficha.value = data
    form.value = CertificateMappers.putMap(data)
  } catch (e) {
    dialog.value = false
    Toast.fire({ ...appStore.toastErrorRed, title: mensajeDeError(e, 'No se pudo abrir el certificado.') })
  } finally {
    cargando.value = false
  }
}

const close = () => { dialog.value = false }

const pedirCorrelativo = () => {
  correlativoNuevo.value = ''
  CorrelativeDataService.get(tipoNuevo.value).then(({ data }) => {
    correlativoNuevo.value = data.correlative
  })
}

const corregirTipo = () => batchActionModalRef.value?.open('tipo', [ficha.value])

// Solo la ficha: lo que se estaba editando sigue en el formulario.
const recargarFicha = async () => {
  try {
    const { data } = await CertificateDataService.get(ficha.value.id)
    ficha.value = data
  } catch (e) {
    Toast.fire({ ...appStore.toastErrorRed, title: mensajeDeError(e, 'No se pudo recargar el certificado.') })
  }
}

const isValidCharacter = (e) => Characters.checkCharacterDigitsAndSymbols(e, true)

// Solo viaja lo que el modal edita: el estado, la firma o la entrega pudieron
// cambiar mientras estaba abierto.
const save = async () => {
  if (guardando.value) return
  guardando.value = true
  try {
    if (isEdit.value) await CertificateDataService.patch(ficha.value.id, form.value)
    else await CertificateDataService.create({ ...form.value, certificate_type: tipoNuevo.value })
    close()
    Toast.fire(appStore.toastGuardadoExito)
  } catch (e) {
    Toast.fire({ ...appStore.toastErrorRed, title: 'No se guardó', text: mensajeDeError(e, 'No se pudo guardar el certificado.', NOMBRES) })
  } finally {
    guardando.value = false
  }
}

defineExpose({ open })
</script>

<style scoped>
/* Las filas sin "+" dejan su lugar (el boton y su margen): todos los campos terminan en el mismo borde. */
.sin-boton { padding-inline-end: 3.75rem !important; }
</style>
