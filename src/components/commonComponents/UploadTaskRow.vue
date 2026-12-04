<template>
  <div class="fila-subida" :class="{ 'fila-subida--abre': ruta }" @click="ruta && router.push(ruta)">
    <div class="flex-grow-1" style="min-width: 0;">
      <div class="text-truncate">{{ tarea.code }}</div>
      <div class="fila-subida__estado text-truncate" :class="fallida(tarea) ? 'text-error' : 'text-medium-emphasis'" :title="texto">
        {{ texto }}
      </div>
    </div>

    <v-tooltip v-if="tarea.is_cloud_error && tarea.offline_url" location="bottom" text="Bajar PDF de rescate">
      <template v-slot:activator="{ props: tooltipProps }">
        <v-btn v-bind="tooltipProps" icon="mdi-download" variant="text" size="small" density="comfortable" class="text-medium-emphasis" @click.stop="bajarRescate(tarea)" />
      </template>
    </v-tooltip>
    <v-tooltip v-if="!ruta" location="bottom" text="Quitar">
      <template v-slot:activator="{ props: tooltipProps }">
        <v-btn v-bind="tooltipProps" icon="mdi-close" variant="text" size="small" density="comfortable" class="text-medium-emphasis" @click.stop="quitar(tarea)" />
      </template>
    </v-tooltip>
    <v-icon v-else icon="mdi-chevron-right" size="18" class="fila-subida__abrir text-medium-emphasis" />
  </div>
</template>

<script setup>
import { computed } from 'vue'
import { useRouter } from 'vue-router'
import { useUploadActions } from '@/composables/useUploadActions'
import { fallida, rutaDe, textoDe } from '@/utils/uploadTasks'

// Una tarea fallida o con aviso. La factura con error no se quita aca: sale al abrirla en Facturacion, donde se corrige.
const props = defineProps({ tarea: { type: Object, required: true } })

const router = useRouter()
const { quitar, bajarRescate } = useUploadActions()

const texto = computed(() => textoDe(props.tarea))
const ruta = computed(() => fallida(props.tarea) && rutaDe(props.tarea))
</script>
