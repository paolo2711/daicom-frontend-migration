import { computed, ref } from 'vue'
import { usePermissions } from '@/composables/usePermissions'
import { claveDeColumnas } from '@/utils/tables'

// En rem: con la lista mas angosta, la fecha va dentro de la orden expandida.
const ANCHO_CON_ESPACIO = 60
const COLUMNA_FECHA = { title: 'Fecha', key: 'created_at', sortable: false }

// Las columnas de una lista de ordenes. Con espacio suma la fecha y las que llevan `conEspacio`; las de `deCobro`,
// solo con «Ver facturas» (el back no manda su dato).
export function useOrderColumns (todas) {
  const { puede } = usePermissions()
  const anchoDeLaLista = ref(0)
  const hayEspacio = computed(() => anchoDeLaLista.value >= ANCHO_CON_ESPACIO)
  const headers = computed(() => {
    const columnas = todas.filter(columna => !columna.deCobro || puede('facturas.ver'))
    return hayEspacio.value
      ? [columnas[0], COLUMNA_FECHA, ...columnas.slice(1)]
      : columnas.filter(columna => !columna.conEspacio)
  })
  const claveDeLaTabla = computed(() => claveDeColumnas(headers.value))
  return { anchoDeLaLista, hayEspacio, headers, claveDeLaTabla }
}
