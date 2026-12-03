<template>
  <div>
    <v-slide-y-reverse-transition>
      <v-card v-if="uploads.delPanel.length > 0"
              class="upload-manager-card panel-flotante"
              :class="{ raised: appStore.selectionActive, 'junto-al-panel': juntoAlPanel }"
              :style="juntoAlPanel && { zIndex: Math.max(...appStore.capasLaterales) + 1 }">

        <v-toolbar density="compact" flat
                   color="transparent"
                   @click="juntoAlPanel || (minimized = !minimized)"
                   :style="{ cursor: juntoAlPanel ? 'default' : 'pointer' }" class="panel-flotante__encabezado pl-3 pr-0">
          <v-progress-circular v-if="cuentas.enCurso > 0" indeterminate size="18" width="2" color="primary" class="mr-3"/>
          <v-icon v-else-if="cuentas.fallidas === uploads.delPanel.length" color="error" class="mr-3">mdi-close-circle</v-icon>
          <v-icon v-else-if="cuentas.listas === uploads.delPanel.length" color="success" class="mr-3">mdi-check-circle</v-icon>
          <v-icon v-else color="warning" class="mr-3">mdi-alert-circle</v-icon>

          <span class="text-subtitle-2 font-weight-bold text-medium-emphasis text-truncate" role="status">{{ encabezado }}</span>
          <v-spacer/>

          <v-menu location="top end" v-if="!juntoAlPanel && (cuentas.reintentables > 0 || cuentas.terminadas > 0)">
            <template v-slot:activator="{ props: mprops }">
              <v-btn v-bind="mprops" icon variant="text" size="small" @click.stop>
                <v-icon>mdi-dots-vertical</v-icon>
              </v-btn>
            </template>
            <v-list density="compact" min-width="220">
              <v-list-item v-if="cuentas.reintentables > 0" @click="reintentarFallidas()">
                <template v-slot:prepend><v-icon size="small" color="error">mdi-refresh</v-icon></template>
                <v-list-item-title class="text-body-2">Reintentar fallidos ({{ cuentas.reintentables }})</v-list-item-title>
              </v-list-item>
              <v-list-item v-if="cuentas.terminadas > 0" @click="limpiarTerminadas">
                <template v-slot:prepend><v-icon size="small">mdi-broom</v-icon></template>
                <v-list-item-title class="text-body-2">Limpiar completadas ({{ cuentas.terminadas }})</v-list-item-title>
              </v-list-item>
            </v-list>
          </v-menu>

          <template v-if="!juntoAlPanel">
            <v-btn icon variant="text" size="small" @click.stop="minimized = !minimized" class="mr-1">
              <v-icon>{{ minimized ? 'mdi-chevron-up' : 'mdi-chevron-down' }}</v-icon>
            </v-btn>
            <v-btn icon variant="text" size="small" class="ml-auto" @click.stop="cerrar" v-if="cuentas.enCurso === 0">
              <v-icon>mdi-close</v-icon>
            </v-btn>
          </template>
        </v-toolbar>

        <v-expand-transition>
          <v-list v-show="!minimized && !juntoAlPanel" density="comfortable" class="pa-0 task-list-scroll"
                  :bg-color="isDark ? 'grey-darken-4' : 'white'">
            <template v-for="(fila, index) in uploads.filas" :key="fila.clave">
              <v-divider v-if="index > 0"></v-divider>
              <upload-group-row v-if="fila.tareas" :tareas="fila.tareas" />
              <upload-task-row v-else :tarea="fila.tarea" @revisar="(t) => revision.abrir(t)" />
            </template>
          </v-list>
        </v-expand-transition>
      </v-card>
    </v-slide-y-reverse-transition>

    <dialog-sheet-review ref="revision" />
  </div>
</template>

<script setup>
import { ref, computed, watch } from 'vue'
import { useTheme } from 'vuetify'
import { useAppStore } from '@/stores/appStore'
import { useUploadStore } from '@/stores/uploadStore'
import { useUploadActions } from '@/composables/useUploadActions'
import { resumenDe } from '@/utils/uploadTasks'
import UploadTaskRow from '@/components/commonComponents/UploadTaskRow.vue'
import UploadGroupRow from '@/components/commonComponents/UploadGroupRow.vue'
import DialogSheetReview from '@/components/commonComponents/DialogSheetReview.vue'

const appStore = useAppStore()
const uploads = useUploadStore()
const theme = useTheme()
const { reintentarFallidas, limpiarTerminadas } = useUploadActions()

const isDark = computed(() => theme.global.current.value.dark)
const minimized = ref(false)
const revision = ref(null)
const cuentas = computed(() => uploads.cuentas)
const encabezado = computed(() => resumenDe(cuentas.value) || 'Sin tareas')
// Con un panel lateral abierto queda solo la barra de titulo, a su izquierda.
const juntoAlPanel = computed(() => appStore.capasLaterales.length > 0)

// El lote que termino bien se va solo, tras dejar ver su check unos segundos.
const SALE_EN = 4000
watch(() => uploads.lotesListos.join(), () => {
  const tipos = uploads.lotesListos
  setTimeout(() => tipos.forEach((tipo) => uploads.lotesListos.includes(tipo) && uploads.ocultar(tipo)), SALE_EN)
})

function cerrar() {
  limpiarTerminadas()
  minimized.value = false
}
</script>

<style scoped>
.upload-manager-card {
  position: fixed !important;
  bottom: 24px;
  right: 24px;
  z-index: var(--z-panel-subidas);
  width: min(345px, calc(100vw - 32px));
  transition: bottom 0.2s ease;
}
/* En ventanas angostas, si hay barra de seleccion activa, se sube para no
   pisarla (la barra vive centrada abajo a ~32px + su alto). */
@media (max-width: 1264px) {
  .upload-manager-card.raised {
    bottom: 104px;
  }
}
/* Su capa va en linea: encima del velo del panel lateral y debajo de lo que el abra (Vuetify suma 10). */
.upload-manager-card.junto-al-panel {
  right: calc(var(--ancho-panel-lateral) + 1.5rem + 12px);
  bottom: 12px;
}
/* Donde el panel lateral ocupa el ancho, no hay lado libre: taparia sus botones. */
@media (max-width: 52rem) {
  .upload-manager-card.junto-al-panel { display: none; }
}

.task-list-scroll {
  max-height: calc(100vh - 144px);
  overflow-y: auto;
  overflow-x: hidden;
}

.task-list-scroll::-webkit-scrollbar { width: 6px; }

.v-theme--light .task-list-scroll::-webkit-scrollbar-track  { background: transparent; }
.v-theme--light .task-list-scroll::-webkit-scrollbar-thumb  { background: #bdbdbd; border-radius: 10px; }
.v-theme--light .task-list-scroll::-webkit-scrollbar-thumb:hover { background: #9e9e9e; }

.v-theme--dark  .task-list-scroll::-webkit-scrollbar-track  { background: transparent; }
.v-theme--dark  .task-list-scroll::-webkit-scrollbar-thumb  { background: #555555; border-radius: 10px; }
.v-theme--dark  .task-list-scroll::-webkit-scrollbar-thumb:hover { background: #777777; }
</style>
