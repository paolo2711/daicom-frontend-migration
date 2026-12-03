<template>
  <v-hover>
    <template v-slot:default="{ isHovering, props: hoverProps }">
      <v-list-item class="px-3 py-3" v-bind="hoverProps">

        <template v-slot:prepend>
          <v-avatar size="32" class="mr-3" :color="isDark ? 'grey-darken-3' : 'grey-lighten-4'">
            <v-icon size="small" :color="icono.color">{{ icono.icono }}</v-icon>
          </v-avatar>
        </template>

        <v-list-item-title class="font-weight-medium text-caption">{{ tarea.code }}</v-list-item-title>
        <v-list-item-subtitle
          style="font-size: 10px; max-width: 175px;"
          class="text-truncate"
          :class="fallida(tarea) ? 'text-error font-weight-bold' : 'text-medium-emphasis'"
          :title="texto"
        >
          {{ texto }}
        </v-list-item-subtitle>

        <template v-slot:append>
          <div style="width: 72px; height: 36px; display: flex; justify-content: flex-end; align-items: center;">

            <!-- Una fallida se queda hasta que alguien la resuelve: sus botones se ven siempre, no solo al pasar. -->
            <template v-if="fallida(tarea)">
              <div class="d-flex align-center justify-end" style="gap: 4px;">

                <v-tooltip v-if="tarea.is_cloud_error && tarea.offline_url" location="bottom">
                  <template v-slot:activator="{ props: tooltipProps }">
                    <v-btn v-bind="tooltipProps" icon variant="text" size="small" color="info" @click.stop="bajarRescate(tarea)">
                      <v-icon>mdi-download</v-icon>
                    </v-btn>
                  </template>
                  <span>Descargar Rescate</span>
                </v-tooltip>

                <v-tooltip location="bottom">
                  <template v-slot:activator="{ props: tooltipProps }">
                    <v-btn v-if="reintentable(tarea)" v-bind="tooltipProps" icon variant="text" size="small" color="error" @click.stop="reintentar(tarea)">
                      <v-icon>mdi-refresh</v-icon>
                    </v-btn>
                    <v-btn v-else v-bind="tooltipProps" icon variant="text" size="small" color="grey" @click.stop="quitar(tarea)">
                      <v-icon>mdi-close</v-icon>
                    </v-btn>
                  </template>
                  <span>{{ reintentable(tarea) ? 'Reintentar' : 'Quitar de la lista' }}</span>
                </v-tooltip>

              </div>
            </template>

            <template v-else-if="detenida(tarea)">
              <template v-if="isHovering">
                <v-tooltip location="bottom">
                  <template v-slot:activator="{ props: tooltipProps }">
                    <v-btn v-bind="tooltipProps" icon variant="text" size="small" color="grey" @click.stop="quitar(tarea)">
                      <v-icon>mdi-close</v-icon>
                    </v-btn>
                  </template>
                  <span>Limpiar de la lista</span>
                </v-tooltip>
              </template>
              <v-icon v-else color="grey" size="24">
                {{ tarea.status === 'discarded' ? 'mdi-file-remove-outline' : 'mdi-cancel' }}
              </v-icon>
            </template>

            <!-- Por revisar todavia no esta listo: su boton se ve siempre y no lleva el check de terminada. -->
            <v-tooltip v-else-if="esperandoRevision(tarea)" location="bottom" text="Revisar PDF">
              <template v-slot:activator="{ props: tooltipProps }">
                <v-btn v-bind="tooltipProps" icon variant="tonal" size="small" color="amber-darken-2" @click.stop="emit('revisar', tarea)">
                  <v-icon>mdi-eye</v-icon>
                </v-btn>
              </template>
            </v-tooltip>

            <template v-else-if="terminada(tarea)">
              <v-tooltip v-if="isHovering && enlace" location="bottom">
                <template v-slot:activator="{ props: tooltipProps }">
                  <v-btn v-bind="tooltipProps" icon variant="text" size="small" color="purple" :href="enlace.href" target="_blank" :disabled="!enlace.href">
                    <v-icon>{{ enlace.icono }}</v-icon>
                  </v-btn>
                </template>
                <span>{{ enlace.texto }}</span>
              </v-tooltip>
              <template v-else>
                <v-progress-circular v-if="!conAviso(tarea)" :model-value="100" color="success" size="28" width="3">
                  <v-icon size="small" color="success">mdi-check</v-icon>
                </v-progress-circular>
                <v-icon v-else color="warning" size="28">mdi-alert-circle</v-icon>
              </template>
            </template>

            <template v-else>
              <v-tooltip v-if="isHovering && cancelable(tarea)" location="bottom">
                <template v-slot:activator="{ props: tooltipProps }">
                  <v-btn v-bind="tooltipProps" icon variant="text" size="small" color="grey" @click.stop="cancelar(tarea)">
                    <v-icon>mdi-close</v-icon>
                  </v-btn>
                </template>
                <span>Cancelar</span>
              </v-tooltip>
              <v-progress-circular v-else :model-value="tarea.progress || 0" :color="colorDeProgreso(tarea)" size="28" width="3">
                <span style="font-size: 8px; font-weight: bold;" class="text-medium-emphasis">
                  {{ Math.round(tarea.progress || 0) }}%
                </span>
              </v-progress-circular>
            </template>

          </div>
        </template>

      </v-list-item>
    </template>
  </v-hover>
</template>

<script setup>
import { computed } from 'vue'
import { useTheme } from 'vuetify'
import { useUploadActions } from '@/composables/useUploadActions'
import {
  cancelable, colorDeProgreso, conAviso, detenida, enlaceDe, esperandoRevision, fallida, iconoDe, reintentable,
  terminada, textoDe,
} from '@/utils/uploadTasks'

const props = defineProps({ tarea: { type: Object, required: true } })
const emit = defineEmits(['revisar'])

const theme = useTheme()
const isDark = computed(() => theme.global.current.value.dark)
const { quitar, cancelar, reintentar, bajarRescate } = useUploadActions()

const icono = computed(() => iconoDe(props.tarea))
const texto = computed(() => textoDe(props.tarea))
const enlace = computed(() => enlaceDe(props.tarea))
</script>
