<template>
  <div class="hoja franja con-marca mb-6">
    <v-icon class="franja-icono">mdi-rocket-launch-outline</v-icon>
    <div class="d-flex flex-column flex-grow-1" style="min-width: 0;">
      <span class="font-weight-bold">Novedades de la v{{ actual.etiqueta }}</span>
      <span v-for="(texto, i) in destacados" :key="i" class="franja-item">{{ texto }}</span>
      <span v-if="resto" class="franja-item">y {{ resto }} más</span>
    </div>
    <v-btn variant="tonal" @click="todas = true">Ver todo</v-btn>
  </div>

  <v-dialog v-model="todas" class="dialog-premium" width="90%" max-width="40rem" scrollable>
    <v-card>
      <base-modal-header title="Novedades" icon="mdi-rocket-launch-outline" @close="todas = false">
        Versión {{ actual.etiqueta }}
      </base-modal-header>
      <v-card-text class="pa-0"><novedades /></v-card-text>
    </v-card>
  </v-dialog>
</template>

<script setup>
import { ref } from 'vue'
import { VERSIONES } from '@/utils/changelog'
import Novedades from '@/views/home/components/Novedades.vue'

// Arriba de Inicio, la version actual con sus parches; sus primeras dos son las primeras de Novedades.
const actual = VERSIONES[0]
const todas = ref(false)
const items = actual.secciones.flatMap(s => s.items)
const destacados = items.slice(0, 2)
const resto = items.length - destacados.length
</script>

<style scoped>
.franja {
  display: flex;
  align-items: center;
  gap: 1rem;
  padding: 0.875rem 1rem;
  background: rgb(var(--v-theme-panel));
}
.franja-icono { color: rgb(var(--v-theme-seleccion)); }
.franja-item {
  font-size: 0.8125rem;
  color: rgba(var(--v-theme-on-surface), var(--v-medium-emphasis-opacity));
  white-space: nowrap; overflow: hidden; text-overflow: ellipsis;
}
</style>
