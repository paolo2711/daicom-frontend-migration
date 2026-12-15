import { computed, ref } from 'vue'
import { useLatestRequest } from '@/composables/useLatestRequest'
import { mensajeDeError } from '@/utils/errors'

// Carga de una tabla del server: aplica solo el pedido más reciente y, si falla, la deja vacía diciendo por qué.
export function useListLoad ({ filas, total = null, porDefecto }) {
  const cargando = ref(false)
  const error = ref('')
  const { begin, isLatest } = useLatestRequest()

  async function cargar (pedir, aplicar, { silencioso = false } = {}) {
    const turno = begin()
    if (!silencioso) cargando.value = true
    let respuesta
    try {
      respuesta = await pedir()
    } catch (e) {
      if (!isLatest(turno)) return
      filas.value = []
      if (total) total.value = 0
      error.value = mensajeDeError(e, porDefecto)
      return
    } finally {
      if (isLatest(turno)) cargando.value = false
    }
    if (!isLatest(turno)) return
    error.value = ''
    aplicar(respuesta)
  }

  // Sin error queda el texto de Vuetify para una tabla sin filas.
  const textoSinDatos = computed(() => error.value || undefined)

  return { cargando, cargar, textoSinDatos }
}
