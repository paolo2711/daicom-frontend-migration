<template>
  <template v-for="accion in iconos" :key="accion.clave">
    <v-btn v-if="accion.principal" color="primary" variant="flat"
           class="text-none font-weight-medium principal" :disabled="accion.disabled" :loading="accion.cargando"
           @click="emit('accion', accion.clave)">
      <v-icon :icon="accion.icono" size="1.125rem" /><span class="texto">{{ accion.texto }}</span>
    </v-btn>
    <v-tooltip v-else location="top" :text="accion.texto">
      <template v-slot:activator="{ props: tooltipProps }">
        <!-- El span recibe el tooltip: un boton deshabilitado no lo dispara. -->
        <span v-bind="tooltipProps">
          <v-btn :icon="accion.icono" :aria-label="accion.texto" density="comfortable" size="small"
                 :variant="relleno ? 'tonal' : 'text'" :disabled="accion.disabled" :loading="accion.cargando"
                 @click="emit('accion', accion.clave)" />
        </span>
      </template>
    </v-tooltip>
  </template>

  <v-menu v-if="menu.length" location="top end">
    <template v-slot:activator="{ props: menuProps }">
      <v-btn v-bind="menuProps" icon="mdi-dots-vertical" aria-label="Más acciones" variant="text"
             density="comfortable" size="small" />
    </template>
    <action-list :acciones="menu" @accion="clave => emit('accion', clave)" />
  </v-menu>
</template>

<script setup>
// Las acciones de una barra flotante. La principal dice lo que hace, porque es lo que se decide; las demas van en
// icono con su nombre al pasar el mouse, y las que no entran, en el ⋮.
import ActionList from '@/components/shared/ActionList.vue'

defineProps({
  // { clave, texto, icono, disabled?, cargando?, principal? }
  iconos: { type: Array, required: true },
  menu: { type: Array, default: () => [] },
  // Las que no son la principal, en circulo gris: sin relleno se ven sueltas al lado de la azul.
  relleno: { type: Boolean, default: false },
})
const emit = defineEmits(['accion'])
</script>

<style scoped>
/* Del alto de los iconos de al lado, el mismo aire a cada lado y el texto como se escribe.
   Redondo casi hasta la mitad del alto, sin llegar a pildora. */
.principal {
  height: 1.75rem;
  padding: 0 0.75rem;
  border-radius: 0.8125rem;
  font-size: 0.8125rem;
  letter-spacing: normal;
}
.principal :deep(.v-btn__content) { gap: 0.375rem; }
/* Se centra por las mayusculas: el ojo las compara con los bordes de arriba y abajo del icono. */
.texto { text-box: trim-both cap alphabetic; }
</style>
