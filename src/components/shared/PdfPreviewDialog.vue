<template>
  <!-- Un PDF a pantalla completa. Arriba el ✕ y lo que cada pantalla pone (encabezado);
       sus acciones van en la barra que flota abajo, con la forma de la barra de seleccion. -->
  <v-dialog v-model="abierto" fullscreen persistent transition="dialog-bottom-transition">
    <v-card class="d-flex flex-column visor-completo">
      <div class="d-flex align-center ga-2 flex-shrink-0 encabezado">
        <v-tooltip location="bottom" text="Cerrar">
          <template v-slot:activator="{ props: tooltipProps }">
            <v-btn v-bind="tooltipProps" icon="mdi-close" variant="text" class="cerrar"
                   :disabled="cerrarApagado" @click="emit('cerrar')" />
          </template>
        </v-tooltip>
        <slot name="encabezado" />
      </div>

      <!-- Lo que fallo al decidir: el PDF sigue en pantalla para reintentar.
           El flex va explicito: sin base auto, la franja colapsa a su padding. -->
      <v-alert v-if="error" type="error" density="compact" variant="flat" tile class="text-body-2 flex-grow-0 flex-shrink-0">
        {{ error }}
      </v-alert>

      <div class="position-relative flex-grow-1 d-flex">
        <pdf-preview class="flex-grow-1" :url="url" />
        <v-card v-if="acciones.length" class="barra-del-visor panel-flotante">
          <div class="d-flex align-center pa-2 separacion">
            <template v-if="$slots.inicio">
              <slot name="inicio" />
              <v-divider vertical class="mx-1 panel-flotante__division align-self-center divisor" />
            </template>

            <action-icons :iconos="enIconos" :menu="enMenu" relleno @accion="clave => emit('accion', clave)" />
          </div>
        </v-card>
      </div>
    </v-card>
  </v-dialog>
</template>

<script setup>
import { computed } from 'vue'
import { useIconLimit } from '@/composables/useIconLimit'
import ActionIcons from '@/components/shared/ActionIcons.vue'
import PdfPreview from '@/components/shared/PdfPreview.vue'

const abierto = defineModel({ type: Boolean, default: false })

const props = defineProps({
  url: { type: String, default: '' },
  error: { type: String, default: '' },
  // Las de la barra, con la forma de ActionIcons; sin acciones no hay barra.
  acciones: { type: Array, default: () => [] },
  cerrarApagado: { type: Boolean, default: false },
})
const emit = defineEmits(['accion', 'cerrar'])

// La principal queda siempre a la vista, y una sola de mas tambien: el menu ocuparia lo mismo que su icono.
const maxIconos = useIconLimit()
const enIconos = computed(() => {
  const otras = props.acciones.filter(a => !a.principal)
  const visibles = otras.length - maxIconos.value > 1 ? otras.slice(0, maxIconos.value) : otras
  return props.acciones.filter(a => a.principal || visibles.includes(a))
})
const enMenu = computed(() => props.acciones.filter(a => !enIconos.value.includes(a)))
</script>

<style scoped>
.visor-completo {
  height: 100vh;
  overflow: hidden;
  background: rgb(var(--v-theme-fondo_de_trabajo)) !important;
}
/* Al alto de un campo con su etiqueta flotante, que no se corta. */
.encabezado { padding: 0.375rem 0.5rem; }
.cerrar { width: 2.5rem; height: 2.5rem; }
/* Sobre el PDF y esmerilada, para ver lo que tapa; solida al acercarse y en pantallas tactiles. */
.v-card.barra-del-visor {
  position: absolute;
  left: 50%;
  bottom: 2rem;
  transform: translateX(-50%);
  max-width: calc(100% - 2rem);
  white-space: nowrap;
  background: rgba(var(--v-theme-panel), 0.55) !important;
  backdrop-filter: blur(0.75rem) saturate(160%);
  transition: background-color 0.15s;
}
.v-card.barra-del-visor:hover,
.v-card.barra-del-visor:focus-within { background: rgb(var(--v-theme-panel)) !important; }
@media (hover: none) {
  .v-card.barra-del-visor { background: rgb(var(--v-theme-panel)) !important; }
}
.separacion { gap: 0.375rem; }
.divisor { height: 1.5rem; }
</style>
