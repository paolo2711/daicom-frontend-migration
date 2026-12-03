<template>
  <div>
    <v-hover>
      <template v-slot:default="{ isHovering, props: hoverProps }">
        <v-list-item class="px-3 py-3" v-bind="hoverProps">
          <template v-slot:prepend>
            <v-avatar size="32" class="mr-3" :color="isDark ? 'grey-darken-3' : 'grey-lighten-4'">
              <v-icon size="small" :color="icono.color">{{ icono.icono }}</v-icon>
            </v-avatar>
          </template>

          <v-list-item-title class="font-weight-medium text-caption" role="status">{{ titulo }}</v-list-item-title>
          <v-progress-linear v-if="cuentas.enCurso" :model-value="avance" color="primary" rounded height="4" class="mt-2" />

          <template v-slot:append>
            <div class="d-flex justify-end align-center" style="width: 72px; height: 36px;">
              <template v-if="cuentas.enCurso">
                <v-tooltip v-if="isHovering && cancelables.length" location="bottom">
                  <template v-slot:activator="{ props: tooltipProps }">
                    <v-btn v-bind="tooltipProps" icon variant="text" size="small" color="grey" @click.stop="cancelarVarias(cancelables)">
                      <v-icon>mdi-close</v-icon>
                    </v-btn>
                  </template>
                  <span>{{ textoCancelar }}</span>
                </v-tooltip>
                <span v-else class="text-caption text-medium-emphasis">{{ cuentas.terminadas }}/{{ tareas.length }}</span>
              </template>

              <v-tooltip v-else-if="cuentas.reintentables" location="bottom">
                <template v-slot:activator="{ props: tooltipProps }">
                  <v-btn v-bind="tooltipProps" icon variant="text" size="small" color="error" @click.stop="reintentarFallidas(tareas)">
                    <v-icon>mdi-refresh</v-icon>
                  </v-btn>
                </template>
                <span>Reintentar fallidos ({{ cuentas.reintentables }})</span>
              </v-tooltip>

              <v-progress-circular v-else-if="!aParte.length" :model-value="100" color="success" size="28" width="3">
                <v-icon size="small" color="success">mdi-check</v-icon>
              </v-progress-circular>
            </div>
          </template>
        </v-list-item>
      </template>
    </v-hover>

    <div class="pl-6">
      <upload-task-row v-for="t in aParte" :key="t.type + t.id" :tarea="t" />
    </div>
  </div>
</template>

<script setup>
import { computed } from 'vue'
import { useTheme } from 'vuetify'
import UploadTaskRow from '@/components/commonComponents/UploadTaskRow.vue'
import { useUploadActions } from '@/composables/useUploadActions'
import {
  cancelable, conAviso, cuentasDe, detenida, enCurso, fallida, iconoDe, loteDe, resumenDe,
} from '@/utils/uploadTasks'

const props = defineProps({ tareas: { type: Array, required: true } })

const theme = useTheme()
const isDark = computed(() => theme.global.current.value.dark)
const { cancelarVarias, reintentarFallidas } = useUploadActions()

const lote = computed(() => loteDe(props.tareas[0]))
const icono = computed(() => iconoDe(props.tareas[0]))
const cuentas = computed(() => cuentasDe(props.tareas))
const cancelables = computed(() => props.tareas.filter(cancelable))
const textoCancelar = computed(() => {
  const n = cancelables.value.length
  return n === 1 ? 'Cancelar la que falta' : `Cancelar las ${n} que faltan`
})
// Lo que salio mal o con aviso se ve una por una, con su motivo y su boton.
const aParte = computed(() => props.tareas.filter((t) => fallida(t) || detenida(t) || conAviso(t)))

const titulo = computed(() => {
  const c = cuentas.value
  if (c.enCurso) return `${lote.value.corriendo} · ${c.terminadas} de ${props.tareas.length}`
  return resumenDe(c, lote.value)
})
const avance = computed(() =>
  props.tareas.reduce((suma, t) => suma + (enCurso(t) ? t.progress || 0 : 100), 0) / props.tareas.length)
</script>
