<template>
  <v-card class="panel-permisos d-flex flex-column" elevation="0" rounded="lg" border>
    <detail-empty v-if="!rol" titulo="Permisos" icono="mdi-lock-open-check-outline"
                  texto="Elige un rol para ver sus permisos." />

    <template v-else>
      <div class="pa-3 border-b-thin flex-shrink-0">
        <div class="d-flex align-center ga-2">
          <v-icon color="primary">mdi-lock-open-check-outline</v-icon>
          <span class="text-subtitle-2 font-weight-bold text-truncate">{{ rol.name }}</span>
          <v-spacer />
          <v-btn icon="mdi-close" variant="text" size="small" density="comfortable" title="Cerrar" @click="emit('cerrar')" />
        </div>
      </div>

      <p v-if="esDeLaApp" class="text-body-2 text-medium-emphasis text-center pa-8 mb-0">
        Administrador tiene todos los permisos. Viene con la app: no se cambia.
      </p>

      <template v-else>
        <div class="cuerpo pa-3 flex-grow-1">
          <section v-for="dominio in catalogo" :key="dominio.clave" class="mb-3">
            <div class="text-subtitle-2 font-weight-bold">{{ tituloDe(dominio) }}</div>
            <v-checkbox v-for="permiso in dominio.permisos" :key="permiso.codigo"
                        :model-value="marcado(permiso.codigo)" :label="permiso.nombre"
                        :disabled="Boolean(motivo(permiso))" :messages="motivo(permiso)" :hide-details="!motivo(permiso)"
                        color="primary" density="compact" class="permiso"
                        @update:model-value="alternar(permiso.codigo)" />
          </section>
        </div>
        <div class="d-flex justify-end ga-2 px-3 py-3 border-t-thin flex-shrink-0">
          <v-btn variant="tonal" :disabled="!cambiado || guardando" @click="deshacer">Deshacer</v-btn>
          <v-btn color="primary" variant="flat" prepend-icon="mdi-content-save" :loading="guardando"
                 :disabled="!cambiado" @click="guardar">Guardar</v-btn>
        </div>
      </template>
    </template>
  </v-card>
</template>

<script setup>
import { computed, ref, watch } from 'vue'
import Swal from 'sweetalert2'
import RoleDataService from '@/services/roles/roleDataService'
import DetailEmpty from '@/components/shared/DetailEmpty.vue'
import { useActionCall } from '@/composables/useActionCall'
import { usePermissions } from '@/composables/usePermissions'
import { useLeaveGuard } from '@/composables/useUnsavedChanges'
import { mensajeDeError } from '@/utils/errors'
import { ROL_ADMINISTRADOR } from '@/utils/users/roles'

// Los permisos del rol elegido, con el catalogo del back, y su pie con Guardar (R10).
const props = defineProps({
  rol: { type: Object, default: null },
})
const emit = defineEmits(['cerrar', 'guardado'])

const { puede, esAdmin } = usePermissions()
const catalogo = ref([])
RoleDataService.catalogo()
  .then(({ data }) => { catalogo.value = data })
  .catch(err => Swal.fire({ icon: 'error', title: 'Error', text: mensajeDeError(err, 'No se pudo leer la lista de permisos.') }))

const marcados = ref([])
const guardando = ref(false)
const esDeLaApp = computed(() => props.rol?.id === ROL_ADMINISTRADOR)

const clave = (codigos) => [...codigos].sort().join()
const cambiado = computed(() => clave(marcados.value) !== clave(props.rol?.codigos || []))
const deshacer = () => { marcados.value = [...(props.rol?.codigos || [])] }
// Al renombrar el rol, lo marcado sin guardar se queda; al guardar sus permisos, se vuelve a lo guardado.
watch(() => [props.rol?.id, clave(props.rol?.codigos || [])], deshacer, { immediate: true })
useLeaveGuard(() => cambiado.value)

const tituloDe = (d) => (d.grupo === d.nombre ? d.nombre : `${d.grupo} · ${d.nombre}`)
const permisos = computed(() => catalogo.value.flatMap(d => d.permisos))
// Lo que incluye un permiso marcado sale marcado y no se quita aparte.
const incluidoPor = (codigo) => permisos.value
  .find(p => p.codigo !== codigo && marcados.value.includes(p.codigo) && p.incluye.includes(codigo))
const marcado = (codigo) => marcados.value.includes(codigo) || Boolean(incluidoPor(codigo))

// El back niega lo mismo (`roles/services.exigir_sin_escalar`).
function motivo (permiso) {
  const incluye = incluidoPor(permiso.codigo)
  if (incluye) return `Lo incluye «${incluye.nombre}»`
  if (esAdmin.value) return ''
  if (permiso.solo_administrador) return 'Solo lo da un administrador'
  if (!puede(permiso.codigo)) return 'No lo tienes: solo lo da quien lo tiene'
  return ''
}

const alternar = (codigo) => {
  marcados.value = marcados.value.includes(codigo)
    ? marcados.value.filter(c => c !== codigo)
    : [...marcados.value, codigo]
}

const { llamarSinPreguntar } = useActionCall()

async function guardar () {
  guardando.value = true
  const hecho = await llamarSinPreguntar(() => RoleDataService.cambiarPermisos(props.rol.id, marcados.value),
    'Permisos guardados', 'No se pudieron guardar los permisos.')
  guardando.value = false
  if (hecho) emit('guardado')
}

defineExpose({ cambiado })
</script>

<style scoped>
/* Lo que queda de la ventana bajo el titulo y la barra: el pie con Guardar siempre a la vista (R10). */
.panel-permisos { max-height: calc(100dvh - 11rem); }
.cuerpo { overflow-y: auto; min-height: 0; }
.permiso :deep(.v-input__details) { padding-inline-start: 2.5rem; }
</style>
