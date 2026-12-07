<template>
  <download-dialog v-model="dialog" titulo="Descargar precios" :archivo="archivo"
                   error="No se pudo armar el Excel de precios.">
    <checkbox-list v-model="elegidos" titulo="Servicios a incluir. El Excel abre filtrado en el primero."
                   :opciones="tipos" />
  </download-dialog>
</template>

<script setup>
import { ref, watch } from 'vue'
import CheckboxList from '@/components/shared/CheckboxList.vue'
import DownloadDialog from '@/components/shared/DownloadDialog.vue'
import EquipmentDataService from '@/services/equipments/equipmentDataService'
import { useServiceTypes } from '@/composables/useServiceTypes'
import { hoyISO } from '@/utils/dates'

const tipos = useServiceTypes()
const dialog = ref(false)
const elegidos = ref([])

async function archivo() {
  // En el orden de la lista: el Excel abre filtrado en el primero elegido.
  const servicios = tipos.value.map(t => t.value).filter(v => elegidos.value.includes(v))
  return { blob: await EquipmentDataService.descargarPrecios(servicios), nombre: `Precios ${hoyISO()}.xlsx` }
}

const todos = () => tipos.value.map(t => t.value)

function open() {
  elegidos.value = todos()
  dialog.value = true
}

// Si se abrio antes de que llegaran los tipos, se marcan al llegar.
watch(tipos, () => {
  if (dialog.value && !elegidos.value.length) elegidos.value = todos()
})

defineExpose({ open })
</script>
