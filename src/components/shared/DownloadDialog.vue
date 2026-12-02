<template>
  <v-dialog v-model="abierto" class="dialog-premium" width="90%" max-width="29rem" persistent>
    <v-card>
      <base-modal-header :title="titulo" icon="mdi-file-download-outline" @close="abierto = false" />
      <v-card-text class="pt-4">
        <slot />
      </v-card-text>
      <v-card-actions class="px-6 pb-4 pt-2 border-t-thin">
        <v-spacer />
        <v-btn variant="flat" class="font-weight-bold px-4" @click="abierto = false">Cancelar</v-btn>
        <v-btn color="primary" variant="flat" class="font-weight-bold px-4" :loading="descargando" @click="descargar">
          Descargar
        </v-btn>
      </v-card-actions>
    </v-card>
  </v-dialog>
</template>

<script setup>
// La ventana de las descargas: `archivo()` devuelve { blob, nombre } y el back dice qué falta si no se puede.
import { ref } from 'vue'
import Swal from 'sweetalert2'
import { guardarArchivo } from '@/utils/files'
import { mensajeDeError } from '@/utils/errors'

const props = defineProps({
  titulo: { type: String, required: true },
  archivo: { type: Function, required: true },
  error: { type: String, default: 'No se pudo armar el archivo.' },
})
const abierto = defineModel({ type: Boolean, default: false })
const descargando = ref(false)

async function descargar () {
  descargando.value = true
  try {
    const { blob, nombre } = await props.archivo()
    guardarArchivo(blob, nombre)
    abierto.value = false
  } catch (e) {
    Swal.fire('No se descargó', mensajeDeError(e, props.error), 'error')
  } finally {
    descargando.value = false
  }
}
</script>
