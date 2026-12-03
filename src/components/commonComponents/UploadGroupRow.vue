<template>
  <div class="fila-subida">
    <div class="flex-grow-1" style="min-width: 0;">
      <div class="text-truncate" role="status">{{ textoDeCorrida(tipo, tareas) }}</div>
      <v-progress-linear :model-value="avance" color="primary" rounded height="3" class="mt-1" />
    </div>
  </div>
</template>

<script setup>
import { computed } from 'vue'
import { enTanda, textoDeCorrida } from '@/utils/uploadTasks'

// La tanda que corre de un tipo por lote: lo que fallo va aparte, en sus filas.
const props = defineProps({ tipo: { type: String, required: true }, tareas: { type: Array, required: true } })

const avance = computed(() =>
  props.tareas.reduce((suma, t) => suma + (enTanda(t) ? t.progress || 0 : 100), 0) / props.tareas.length)
</script>
