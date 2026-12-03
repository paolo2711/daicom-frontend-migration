import { onMounted, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'

// Lo que llega con ?abrir=tipo-id (desde el panel de subidas) se abre una vez y la direccion queda sin `abrir`.
export function useOpenFromQuery (abrir) {
  const route = useRoute()
  const router = useRouter()
  function leer () {
    const [tipo, id] = String(route.query.abrir || '').split('-')
    if (!id) return
    const resto = { ...route.query }
    delete resto.abrir
    router.replace({ query: resto })
    abrir(tipo, Number(id))
  }
  onMounted(leer)
  watch(() => route.query.abrir, leer)
}
