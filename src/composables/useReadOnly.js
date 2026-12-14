import { computed, inject, provide } from 'vue'

const SOLO_LECTURA = Symbol('soloLectura')

// Un formulario abierto solo para ver: sus partes esconden lo que agrega o quita; los campos los apaga el v-form.
export const provideReadOnly = (soloLectura) => provide(SOLO_LECTURA, soloLectura)
export const useReadOnly = () => inject(SOLO_LECTURA, computed(() => false))
