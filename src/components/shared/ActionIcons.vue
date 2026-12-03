<template>
  <v-tooltip v-for="accion in iconos" :key="accion.clave" location="top" :text="accion.texto">
    <template v-slot:activator="{ props: tooltipProps }">
      <!-- El span recibe el tooltip: un boton deshabilitado no lo dispara. -->
      <span v-bind="tooltipProps">
        <v-btn :icon="accion.icono" :aria-label="accion.texto" density="comfortable" size="small"
               :variant="varianteDe(accion)" :color="accion.principal ? 'primary' : undefined"
               :disabled="accion.disabled" :loading="accion.cargando" @click="emit('accion', accion.clave)" />
      </span>
    </template>
  </v-tooltip>

  <v-menu v-if="menu.length" location="top end">
    <template v-slot:activator="{ props: menuProps }">
      <v-btn v-bind="menuProps" icon="mdi-dots-vertical" aria-label="Más acciones" variant="text"
             density="comfortable" size="small" />
    </template>
    <action-list :acciones="menu" @accion="clave => emit('accion', clave)" />
  </v-menu>
</template>

<script setup>
// Las acciones de una barra flotante: en icono con su nombre al pasar el mouse, y las que no entran en el ⋮.
import ActionList from '@/components/shared/ActionList.vue'

const props = defineProps({
  // { clave, texto, icono, disabled?, cargando?, principal? }
  iconos: { type: Array, required: true },
  menu: { type: Array, default: () => [] },
  // Las que no son la principal, en circulo gris: sin relleno se ven sueltas al lado de la azul.
  relleno: { type: Boolean, default: false },
})
const emit = defineEmits(['accion'])

const varianteDe = (accion) => {
  if (accion.principal) return 'flat'
  return props.relleno ? 'tonal' : 'text'
}
</script>
