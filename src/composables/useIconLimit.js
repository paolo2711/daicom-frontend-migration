import { computed } from 'vue'
import { useDisplay } from 'vuetify'

// Cuantas acciones van como icono en una barra flotante; las demas, al menu. Sale del ancho de pantalla, asi la
// barra no se mueve mientras cambia lo que muestra.
export function useIconLimit() {
  const display = useDisplay()
  return computed(() => {
    if (display.lgAndUp.value) return Infinity
    return display.mdAndUp.value ? 3 : 0
  })
}
