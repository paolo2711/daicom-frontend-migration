<template>
  <v-container fluid class="down-top-padding">
    <v-row>
      <v-col cols="12">
        <div class="d-flex align-center mb-4">
          <v-icon size="large" color="primary" class="mr-3">{{ icono }}</v-icon>
          <h2 class="text-h5 font-weight-bold mb-0">{{ titulo }}</h2>
        </div>

        <div class="d-flex flex-wrap align-center ga-2 w-100 mb-2 mt-2">
          <v-tabs :model-value="route.name" bg-color="transparent" color="primary" class="mx-2 font-weight-bold">
            <v-tab v-for="p in pestanas" :key="p.name" :value="p.name" :to="{ name: p.name }"
                   :prepend-icon="p.meta.pestana.icono">
              {{ p.meta.pestana.texto }}
              <span v-if="esBeta(p)" class="text-caption text-warning ml-1">(beta)</span>
            </v-tab>
          </v-tabs>

          <v-spacer />

          <v-menu v-if="opciones.length" location="bottom end" offset="6">
            <template #activator="{ props: menu }">
              <v-btn v-bind="menu" color="primary" class="mr-4" variant="flat"
                     :prepend-icon="route.meta.nuevo.icono" append-icon="mdi-chevron-down">
                {{ route.meta.nuevo.texto }}
              </v-btn>
            </template>
            <v-list density="comfortable" class="elevation-4 border rounded-lg bg-surface py-1" nav>
              <v-list-item v-for="opcion in opciones" :key="opcion.valor"
                           :title="opcion.texto" :subtitle="opcion.detalle" @click="pestana?.nuevo(opcion.valor)">
                <template #prepend>
                  <v-avatar color="primary" variant="tonal" rounded="lg" size="small" class="mr-1">
                    <v-icon :icon="opcion.icono" size="small" />
                  </v-avatar>
                </template>
              </v-list-item>
            </v-list>
          </v-menu>
          <v-btn v-else-if="route.meta.nuevo && !route.meta.nuevo.opciones && puede(route.meta.nuevo.permiso)" color="primary" class="mr-4" variant="flat"
                 :prepend-icon="route.meta.nuevo.icono" @click="pestana?.nuevo()">
            {{ route.meta.nuevo.texto }}
          </v-btn>
        </div>

        <router-view v-slot="{ Component }">
          <component :is="Component" :key="route.name" ref="pestana" />
        </router-view>
      </v-col>
    </v-row>
  </v-container>
</template>

<script setup>
import { computed, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { usePermissions } from '@/composables/usePermissions'
import { esBeta } from '@/utils/beta'

// Una pantalla de pestañas: cada pestaña es una ruta hija de `padre` (sin las beta, si el router las saco),
// y el boton de arriba le pide a la abierta uno nuevo.
const props = defineProps({
  titulo: { type: String, required: true },
  icono: { type: String, required: true },
  padre: { type: String, required: true },
})

const route = useRoute()
const { puede, puedeIr } = usePermissions()
const hijas = useRouter().getRoutes().find(r => r.name === props.padre).children
const pestanas = computed(() => hijas.filter(p => puedeIr({ name: p.name })))
const pestana = ref(null)
// Cada opcion del boton pide la suya; sin `permiso` en la opcion vale el del boton.
const opciones = computed(() => (route.meta.nuevo?.opciones || [])
  .filter(o => puede(o.permiso || route.meta.nuevo.permiso)))
</script>
