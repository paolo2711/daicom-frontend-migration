<template>
  <div>
    <div class="text-body-2 text-medium-emphasis mb-2">{{ titulo }}</div>
    <v-checkbox v-for="opcion in opciones" :key="opcion[itemValue]" v-model="elegidos" :value="opcion[itemValue]"
                :label="opcion[itemTitle]" density="compact" hide-details />
  </div>
</template>

<script setup>
// Una lista de casillas con el texto que dice qué se elige.
defineProps({
  titulo: { type: String, required: true },
  opciones: { type: Array, required: true },
  itemValue: { type: String, default: 'value' },
  itemTitle: { type: String, default: 'title' },
})
const elegidos = defineModel({ type: Array, required: true })
</script>
