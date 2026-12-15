import { computed } from 'vue'
import router from '@/router'
import { useAuthStore } from '@/stores/authStore'
import { permisosDe, rutaPermitida } from '@/utils/permissions'

// Los permisos del usuario, con los codigos que dio el back.
export function usePermissions() {
  const auth = useAuthStore()
  const permisos = computed(() => permisosDe(auth.user))
  const puede = (...codigos) => permisos.value.puede(...codigos)
  // Un enlace a otra pantalla se muestra solo si se puede entrar a ella.
  const puedeIr = (destino) => rutaPermitida(router.resolve(destino).matched, permisos.value)

  return {
    puede,
    puedeIr,
    esAdmin: computed(() => permisos.value.esAdmin),
    username: computed(() => auth.user?.username || 'Usuario'),
    rolNombre: computed(() => auth.user?.rol_nombre || 'Sin rol'),
  }
}
