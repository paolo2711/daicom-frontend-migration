<template>
  <v-card-actions class="px-6 pb-4 pt-2 border-t-thin flex-shrink-0">
    <div class="d-flex flex-wrap align-center ga-2 columna-de-trabajo">
      <slot name="inicio" />
      <v-spacer />
      <template v-if="soloLectura">
        <span class="text-body-2 text-medium-emphasis">{{ soloLectura }}</span>
        <v-btn variant="flat" class="font-weight-bold px-4" @click="emit('cancelar')">Cerrar</v-btn>
      </template>
      <template v-else>
        <v-btn variant="flat" class="font-weight-bold px-4" @click="emit('cancelar')">Cancelar</v-btn>
        <v-btn v-if="vista" variant="tonal" class="font-weight-bold px-4" prepend-icon="mdi-file-eye-outline"
               :loading="vista.armando" :disabled="!listo" @click="vista.ver">Vista previa</v-btn>
        <slot name="extra" />
        <v-btn color="primary" variant="flat" class="font-weight-bold px-4" :prepend-icon="icono"
               :loading="ocupado" :disabled="!listo" @click="emit('confirmar')">{{ accion }}</v-btn>
      </template>
    </div>
  </v-card-actions>

  <pdf-preview-dialog v-if="vista" :model-value="vista.abierta" :url="vista.url" :acciones="enVista"
                      :cerrar-apagado="ocupado" @accion="hacerEnVista" @cerrar="vista.cerrar()">
    <template #encabezado>
      <span class="text-subtitle-1 font-weight-bold text-truncate">Vista previa · {{ titulo }}</span>
    </template>
  </pdf-preview-dialog>
</template>

<script setup>
// El pie de un formulario: cancelar, vista previa y su accion principal, tambien desde la vista previa.
// `vista` es usePdfPreview en un reactive; sin ella no hay vista previa.
import { computed } from 'vue'
import PdfPreviewDialog from '@/components/shared/PdfPreviewDialog.vue'

const props = defineProps({
  accion: { type: String, required: true },
  icono: { type: String, default: 'mdi-content-save' },
  listo: { type: Boolean, default: false },
  ocupado: { type: Boolean, default: false },
  vista: { type: Object, default: null },
  titulo: { type: String, default: '' },
  // Cuando desde la vista previa se confirma otra cosa que desde el pie.
  accionEnVista: { type: String, default: '' },
  iconoEnVista: { type: String, default: '' },
  // Abierto solo para ver: por que y donde se cambia, en lugar de guardar.
  soloLectura: { type: String, default: '' },
})
const emit = defineEmits(['cancelar', 'confirmar', 'confirmar-en-vista'])

const enVista = computed(() => [
  { clave: 'editar', texto: 'Seguir editando', icono: 'mdi-pencil', disabled: props.ocupado },
  { clave: props.accionEnVista ? 'confirmar-en-vista' : 'confirmar', texto: props.accionEnVista || props.accion,
    icono: props.iconoEnVista || props.icono, principal: true, cargando: props.ocupado },
])
const hacerEnVista = (clave) => (clave === 'editar' ? props.vista.cerrar() : emit(clave))
</script>
