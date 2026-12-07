<template>
  <div>
    <div class="d-flex justify-space-between text-body-2">
      <span class="periodo">{{ nombreDelPeriodo(periodo.desde, periodo.hasta) }}</span>
      <span class="text-medium-emphasis">{{ cantidad }} {{ cantidad === 1 ? 'mes' : 'meses' }}</span>
    </div>
    <div class="d-flex align-center justify-space-between">
      <v-btn icon="mdi-chevron-left" variant="text" size="small" aria-label="Año anterior" @click="anio--" />
      <span class="font-weight-bold">{{ anio }}</span>
      <v-btn icon="mdi-chevron-right" variant="text" size="small" aria-label="Año siguiente" @click="anio++" />
    </div>
    <div class="meses">
      <v-btn v-for="mes in meses" :key="mes" v-bind="aspecto(mes)" rounded="lg" class="text-capitalize"
             :aria-label="nombreDelPeriodo(mes, mes)" :aria-pressed="aspecto(mes).variant !== 'text'"
             @click="elegir(mes)">
        {{ nombreDelMes(mes) }}
      </v-btn>
    </div>
    <div class="text-caption text-medium-emphasis mt-2">Clic en un mes. Para varios, clic también en el último.</div>
  </div>
</template>

<script setup>
// Un período `{ desde, hasta }` en 'YYYY-MM': el primer clic elige un mes y el siguiente lo alarga hasta otro.
// Para empezar de cero con otro período, se vuelve a montar (`:key`).
import { computed, ref } from 'vue'
import { mesISO, mesesEntre, nombreDelMes, nombreDelPeriodo } from '@/utils/dates'

const periodo = defineModel({ type: Object, required: true })
const anio = ref(Number(periodo.value.hasta.slice(0, 4)))
const meses = computed(() => Array.from({ length: 12 }, (_, i) => mesISO(anio.value, i + 1)))
const cantidad = computed(() => mesesEntre(periodo.value.desde, periodo.value.hasta))

let esperaElUltimo = false

function elegir(mes) {
  const [desde, hasta] = esperaElUltimo ? [periodo.value.desde, mes].sort() : [mes, mes]
  periodo.value = { desde, hasta }
  esperaElUltimo = !esperaElUltimo
}

// El primero y el último en el color de la marca; los del medio, en el tono de lo elegido.
function aspecto(mes) {
  const { desde, hasta } = periodo.value
  if (mes === desde || mes === hasta) return { variant: 'flat', color: 'primary' }
  return mes > desde && mes < hasta ? { variant: 'flat', color: 'panel' } : { variant: 'text' }
}
</script>

<style scoped>
.periodo {
  display: inline-block;
}

.periodo::first-letter {
  text-transform: uppercase;
}

.meses {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 0.375rem;
}
</style>
