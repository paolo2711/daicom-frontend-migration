<template>
  <div>
    <v-slide-y-reverse-transition>
      <v-card v-if="uploads.delPanel.length > 0"
              class="upload-manager-card panel-flotante"
              :class="{ raised: appStore.selectionActive, 'junto-al-panel': juntoAlPanel }"
              :style="juntoAlPanel && { zIndex: Math.max(...appStore.capasLaterales) + 1 }">

        <v-toolbar height="40" flat color="transparent"
                   class="panel-flotante__encabezado pl-6 pr-4" :class="{ 'cursor-pointer': !juntoAlPanel }"
                   @click="juntoAlPanel || (minimized = !minimized)">
          <span class="encabezado-subidas text-truncate" role="status">{{ encabezado }}</span>
          <v-spacer/>
          <div class="d-flex align-center ga-2">
            <span v-if="cuentas.enCurso" class="caja-del-circulo">
              <v-progress-circular indeterminate size="18" width="2" color="primary"/>
            </span>
            <template v-if="!juntoAlPanel">
              <v-tooltip v-if="!minimized && conHechas" location="top" text="Quitar lo que salió bien">
                <template v-slot:activator="{ props: tooltipProps }">
                  <v-btn v-bind="tooltipProps" icon="mdi-broom" variant="text" size="small" density="comfortable" class="text-medium-emphasis" @click.stop="quitarHechas()"/>
                </template>
              </v-tooltip>
              <v-tooltip location="top" :text="minimized ? 'Mostrar' : 'Minimizar'">
                <template v-slot:activator="{ props: tooltipProps }">
                  <v-btn v-bind="tooltipProps" :icon="minimized ? 'mdi-chevron-up' : 'mdi-chevron-down'" variant="text" size="small" density="comfortable" class="text-medium-emphasis" @click.stop="minimized = !minimized"/>
                </template>
              </v-tooltip>
            </template>
          </div>
        </v-toolbar>

        <v-expand-transition>
          <div v-show="!minimized && !juntoAlPanel" class="lista-subidas">
            <div class="d-flex flex-column ga-2 pa-2">
              <section v-for="bloque in uploads.bloques" :key="bloque.grupo">
                <div class="titulo-bloque d-flex align-center ga-1 pl-4">
                  <span class="nombre-bloque text-medium-emphasis flex-grow-1">{{ bloque.nombre }}</span>
                  <v-btn v-if="bloque.cancelables.length" variant="text" color="accion" size="small" class="boton-subidas"
                         @click="cancelarVarias(bloque.cancelables)">Cancelar</v-btn>
                  <v-btn v-if="bloque.reintentar" variant="text" color="accion" size="small" class="boton-subidas"
                         @click="reintentarFallidas(bloque.reintentables)">{{ bloque.reintentar }}</v-btn>
                </div>
                <v-sheet class="bloque-subidas" :color="fondo">
                  <upload-group-row v-for="c in bloque.corridas" :key="'corre' + c.tipo" :tipo="c.tipo" :tareas="c.tareas" />
                  <div v-if="bloque.porRevisar.length" class="fila-subida fila-subida--abre" @click="revision.abrirCola()">
                    <span class="flex-grow-1">{{ bloque.porRevisar.length }} por revisar</span>
                    <v-icon icon="mdi-chevron-right" size="18" class="fila-subida__abrir text-medium-emphasis" />
                  </div>
                  <upload-task-row v-for="t in bloque.fallidas" :key="t.type + t.id" :tarea="t" />
                  <upload-task-row v-for="t in bloque.pendientes" :key="t.type + t.id" :tarea="t" />
                  <div v-for="h in bloque.hechas" :key="'hecho' + h.tipo" class="fila-subida fila-subida--hecha text-medium-emphasis">
                    <span class="flex-grow-1">{{ textoDeHechas(h.tipo, h.n) }}</span>
                    <v-tooltip location="top" text="Quitar">
                      <template v-slot:activator="{ props: tooltipProps }">
                        <v-btn v-bind="tooltipProps" icon="mdi-close" variant="text" size="small" density="comfortable" @click="quitarHechas(h.tipo)"/>
                      </template>
                    </v-tooltip>
                  </div>
                </v-sheet>
              </section>
            </div>
          </div>
        </v-expand-transition>
      </v-card>
    </v-slide-y-reverse-transition>

    <dialog-sheet-review ref="revision" />
  </div>
</template>

<script setup>
import { ref, computed } from 'vue'
import { useTheme } from 'vuetify'
import { useAppStore } from '@/stores/appStore'
import { useUploadStore } from '@/stores/uploadStore'
import { useUploadActions } from '@/composables/useUploadActions'
import { encabezadoDe, textoDeHechas } from '@/utils/uploadTasks'
import UploadTaskRow from '@/components/commonComponents/UploadTaskRow.vue'
import UploadGroupRow from '@/components/commonComponents/UploadGroupRow.vue'
import DialogSheetReview from '@/components/commonComponents/DialogSheetReview.vue'

const appStore = useAppStore()
const uploads = useUploadStore()
const theme = useTheme()
const { cancelarVarias, reintentarFallidas, quitarHechas } = useUploadActions()

// Los bloques llevan el fondo de los del panel lateral.
const fondo = computed(() => theme.global.current.value.dark ? 'grey-darken-4' : 'white')
const minimized = ref(false)
const revision = ref(null)
const cuentas = computed(() => uploads.cuentas)
const encabezado = computed(() => encabezadoDe(uploads.delPanel))
const conHechas = computed(() => uploads.bloques.some((b) => b.hechas.length))
// Con un panel lateral abierto queda solo la barra de titulo, a su izquierda.
const juntoAlPanel = computed(() => appStore.capasLaterales.length > 0)
</script>

<style scoped>
.upload-manager-card {
  position: fixed !important;
  bottom: 1.5rem;
  right: 1.5rem;
  z-index: var(--z-panel-subidas);
  width: min(22.5rem, calc(100vw - 2rem));
  transition: bottom 0.2s ease;
}
/* En ventanas angostas, si hay barra de seleccion activa, se sube para no
   pisarla (la barra vive centrada abajo a ~2rem + su alto). */
@media (max-width: 79rem) {
  .upload-manager-card.raised {
    bottom: 6.5rem;
  }
}
/* Su capa va en linea: encima del velo del panel lateral y debajo de lo que el abra (Vuetify suma 10). */
.upload-manager-card.junto-al-panel {
  right: calc(var(--ancho-panel-lateral) + 2.25rem);
  bottom: 0.75rem;
}
/* Donde el panel lateral ocupa el ancho, no hay lado libre: taparia sus botones. */
@media (max-width: 52rem) {
  .upload-manager-card.junto-al-panel { display: none; }
}

/* El relleno va adentro: la animacion de Vuetify lleva el alto a 0 y un padding quedaria como franja. */
.lista-subidas {
  max-height: calc(100vh - 9rem);
  overflow-y: auto;
  overflow-x: hidden;
}
.lista-subidas::-webkit-scrollbar { width: 0.375rem; }
.lista-subidas::-webkit-scrollbar-track { background: transparent; }

/* Alto fijo: el titulo no salta cuando aparece o se va su Cancelar. */
.titulo-bloque { min-height: 1.5rem; }
.nombre-bloque { font-size: 0.8125rem; font-weight: 600; }
.bloque-subidas { border-radius: 0.75rem; overflow: hidden; flex-shrink: 0; }
.encabezado-subidas { font-size: 0.875rem; font-weight: 600; }
/* El circulo va en la columna de los iconos: el titulo no se corre cuando aparece. */
.caja-del-circulo { display: inline-flex; justify-content: center; width: 1.75rem; }
/* Con «reducir movimiento» queda un arco quieto: sigue diciendo que algo corre (WCAG 2.3.3). */
@media (prefers-reduced-motion: reduce) {
  .caja-del-circulo :deep(svg), .caja-del-circulo :deep(.v-progress-circular__overlay) { animation: none; }
}
</style>

