<template>
  <pdf-preview-dialog v-model="abierto" :url="url" :error="error">
    <template #encabezado>
      <v-tooltip location="bottom" text="Cerrar">
        <template v-slot:activator="{ props: tooltipProps }">
          <v-btn v-bind="tooltipProps" icon="mdi-close" variant="text" :disabled="guardando" @click="abierto = false" />
        </template>
      </v-tooltip>
      <v-tooltip location="bottom" text="Anterior">
        <template v-slot:activator="{ props: tooltipProps }">
          <v-btn v-bind="tooltipProps" icon="mdi-chevron-left" variant="text" :disabled="cola.length < 2 || guardando" @click="mover(-1)" />
        </template>
      </v-tooltip>
      <span class="text-body-2 text-no-wrap">{{ indice + 1 }} de {{ cola.length }}</span>
      <v-tooltip location="bottom" text="Siguiente">
        <template v-slot:activator="{ props: tooltipProps }">
          <v-btn v-bind="tooltipProps" icon="mdi-chevron-right" variant="text" :disabled="cola.length < 2 || guardando" class="mr-4" @click="mover(1)" />
        </template>
      </v-tooltip>
      <v-icon class="mr-2 d-none d-md-flex">mdi-file-pdf-box</v-icon>
      <span class="text-subtitle-1 font-weight-bold mr-4 d-none d-md-flex">Nombre:</span>
      <v-text-field v-model="nombre" density="compact" variant="outlined" hide-details
                    prepend-inner-icon="mdi-pencil" suffix=".pdf"
                    class="font-weight-bold" style="max-width: 43.75rem; width: 100%;"/>
    </template>
    <template #acciones>
      <v-btn variant="text" @click="descartar" class="mr-2 font-weight-bold"
             :color="isDark ? 'white' : 'grey-darken-3'" :disabled="guardando">
        <v-icon start>mdi-close</v-icon> Descartar
      </v-btn>

      <v-btn v-if="tarea && seDescarga(tarea)" color="primary" variant="flat" @click="descargar" class="font-weight-bold px-4">
        <v-icon start>mdi-download</v-icon> Descargar
      </v-btn>
      <v-btn v-else color="success" variant="flat" @click="aprobar" class="font-weight-bold px-4"
             :loading="guardando">
        <v-icon start>mdi-check-bold</v-icon> Aprobar y Guardar
      </v-btn>
    </template>
  </pdf-preview-dialog>
</template>

<script setup>
import { ref, computed, watch } from 'vue'
import { useTheme } from 'vuetify'
import { Toast } from '@/plugins/alerts'
import PdfPreviewDialog from '@/components/shared/PdfPreviewDialog.vue'
import { useAppStore } from '@/stores/appStore'
import { useUploadStore } from '@/stores/uploadStore'
import { useUploadActions } from '@/composables/useUploadActions'
import CertificateDataService from '@/services/certificates/certificateDataService'
import { avisarProgreso } from '@/services/websockets/panelChannel'
import { mensajeDeError } from '@/utils/errors'
import { guardarArchivo } from '@/utils/files'
import { seDescarga, yaRevisada } from '@/utils/uploadTasks'

const appStore = useAppStore()
const uploads = useUploadStore()
const { quitar } = useUploadActions()
const theme = useTheme()
const isDark = computed(() => theme.global.current.value.dark)

const abierto   = ref(false)
// { id, type, code, url } de la tarea en el visor.
const tarea     = ref(null)
const url       = ref(null)
const nombre    = ref('')
const error     = ref('')
const guardando = ref(false)

// La tarea sigue viva mientras se revisa: es lo que mantiene la fila del listado al dia hasta que se guarde.
function abrir(t) {
  tarea.value  = { id: t.id, type: t.type, code: t.code, url: t.url }
  // El ?v= evita que el navegador muestre el PDF anterior del mismo nombre.
  url.value    = `${t.url}?v=${new Date().getTime()}`
  nombre.value = t.url.split('/').pop().replace('.pdf', '')
  error.value  = ''
  abierto.value = true
}

// Como la bandeja de un correo: las flechas dan la vuelta y al decidir uno se abre el que le seguia.
const cola = computed(() => uploads.porRevisar)
const indice = computed(() => cola.value.findIndex((t) => t.id === tarea.value?.id && t.type === tarea.value?.type))

const mover = (paso) => abrir(cola.value[(indice.value + paso + cola.value.length) % cola.value.length])

// Cerrar sin decidir deja la cola donde estaba.
const abrirCola = () => abrir(cola.value[Math.max(indice.value, 0)])

// `desde` es su lugar antes de decidir: el que le seguia ocupa ese lugar.
function siguiente(desde) {
  if (cola.value.length) abrir(cola.value[desde % cola.value.length])
  else abierto.value = false
}

// El temporal lo suelta el que termina de usarlo: aprobar lo borra en el servidor; descargar y descartar, desde aca.
const soltarTemporal = () => CertificateDataService.soltarTemporal(tarea.value.url).catch(() => {})

// Descartar deja el rastro a la vista; las otras pestañas se enteran por el servidor.
function descartar() {
  const { id, type } = tarea.value
  const desde = indice.value
  soltarTemporal()
  uploads.actualizar(id, type, { status: 'discarded', progress: 0, step: '', url: '' })
  avisarProgreso(tarea.value, { status: 'discarded' })
  siguiente(desde)
}

// Si otra pestaña lo aprobo o lo descarto mientras aca estaba abierto, no queda nada que revisar.
const tareaEnElVisor = computed(() => tarea.value && uploads.tarea(tarea.value.type, tarea.value.id))
watch(() => tareaEnElVisor.value && yaRevisada(tareaEnElVisor.value), (revisada) => {
  if (revisada && abierto.value && !guardando.value) abierto.value = false
})

async function descargar() {
  const desde = indice.value
  try {
    const respuesta = await fetch(url.value)
    guardarArchivo(await respuesta.blob(), nombre.value + '.pdf')
  } catch {
    window.open(url.value, '_blank')
  }
  soltarTemporal()
  quitar(tarea.value)
  siguiente(desde)
}

// El visor se cierra cuando el guardado confirma: si falla, el PDF y el temporal siguen.
async function aprobar() {
  if (guardando.value) return
  const { id, type } = tarea.value
  const desde = indice.value
  guardando.value = true
  error.value = ''
  uploads.actualizar(id, type, { status: 'saving', step: 'Guardando en red local...', error_msg: '' })

  try {
    await CertificateDataService.patch(id, {
      final_name: nombre.value + '.pdf',
      temp_url: tarea.value.url,
    })
    uploads.actualizar(id, type, { status: 'saved', step: 'Guardado en el sistema' })
    Toast.fire({ ...appStore.toastGuardadoExito, title: '¡Excel guardado!' })
    siguiente(desde)
  } catch (e) {
    const mensaje = mensajeDeError(e, 'El disco de red no respondió.')

    // El PDF ya no esta: la tarea cae a error, donde el panel ofrece volver a convertir el Excel.
    if (e.response?.data?.regenerar) {
      uploads.actualizar(id, type, { status: 'error', step: '', url: '', error_msg: mensaje })
      abierto.value = false
      return
    }

    // El temporal sigue: se puede reintentar. El motivo queda en la fila, para que no se pierda al cerrar.
    uploads.actualizar(id, type, { status: 'success', step: `No se guardó: ${mensaje}` })
    error.value = mensaje
  } finally {
    guardando.value = false
  }
}

defineExpose({ abrirCola })
</script>
