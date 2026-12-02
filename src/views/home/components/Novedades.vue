<template>
  <div class="pa-4">
    <!-- La version actual siempre abierta -->
    <div v-for="seccion in actual.secciones" :key="seccion.tipo" class="nov-seccion">
      <div class="nov-titulo" :class="`text-${seccion.color}`">
        <v-icon size="16">{{ seccion.icono }}</v-icon>
        <span>{{ seccion.rotulo }}</span>
      </div>
      <div v-for="(texto, i) in seccion.items" :key="i" class="nov-item">{{ texto }}</div>
    </div>

    <!-- Las anteriores quedan para consultar, cerradas. -->
    <template v-if="anteriores.length">
      <v-divider class="my-3" />
      <div v-for="v in anteriores" :key="v.clave">
        <button type="button" class="nov-vieja" @click="abierta = abierta === v.clave ? null : v.clave">
          <v-icon size="14">{{ abierta === v.clave ? 'mdi-chevron-down' : 'mdi-chevron-right' }}</v-icon>
          <span class="nov-vers">v{{ v.etiqueta }}</span>
          <span class="nov-fecha">{{ fechaCorta(v.fecha) }}</span>
        </button>

        <v-expand-transition>
          <div v-show="abierta === v.clave" class="nov-lista-vieja">
            <div v-for="seccion in v.secciones" :key="seccion.tipo" class="nov-seccion">
              <div class="nov-titulo nov-titulo--vieja">
                <v-icon size="14">{{ seccion.icono }}</v-icon>
                <span>{{ seccion.rotulo }}</span>
              </div>
              <div v-for="(texto, i) in seccion.items" :key="i" class="nov-item nov-item--vieja">{{ texto }}</div>
            </div>
          </div>
        </v-expand-transition>
      </div>
    </template>
  </div>
</template>

<script setup>
import { ref } from 'vue'
import { VERSIONES } from '@/utils/changelog'
import { fechaCorta } from '@/utils/dates'

const [actual = { secciones: [] }, ...anteriores] = VERSIONES
const abierta = ref(null)
</script>

<style scoped>
.nov-seccion { margin-bottom: 1rem; }
.nov-seccion:last-child { margin-bottom: 0; }

.nov-titulo {
  display: flex; align-items: center; gap: .35rem;
  font-size: .7rem; font-weight: 700; letter-spacing: .06em;
  margin-bottom: .4rem;
}
.nov-titulo--vieja { color: rgba(128, 128, 128, .95); }

.nov-item {
  font-size: .875rem; line-height: 1.4;
  padding-left: 1.4rem; margin-bottom: .4rem;
  position: relative;
}
.nov-item::before {
  content: ''; position: absolute; left: .5rem; top: .55em;
  width: 4px; height: 4px; border-radius: 50%;
  background: currentColor; opacity: .35;
}
.nov-item:last-child { margin-bottom: 0; }
.nov-item--vieja { font-size: .8rem; color: rgba(128, 128, 128, .95); }

.nov-vieja {
  display: flex; align-items: center; gap: .35rem; width: 100%;
  padding: .3rem .25rem; border-radius: .3rem;
  background: none; border: 0; color: inherit; font: inherit; cursor: pointer;
  text-align: left;
}
.nov-vieja:hover { background: rgba(128, 128, 128, .1); }
.nov-vieja:focus-visible { outline: 2px solid rgb(var(--v-theme-primary)); outline-offset: -2px; }
.nov-vers { font-size: .75rem; font-weight: 700; }
.nov-fecha { font-size: .7rem; color: rgba(128, 128, 128, .8); }

.nov-lista-vieja { padding: .5rem 0 .5rem 1.35rem; }
</style>
