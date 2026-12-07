<template>
  <download-dialog v-model="abierto" titulo="Exportar facturas" :archivo="archivo"
                   error="No se pudo armar el Excel de facturas.">
    <month-range-picker :key="aperturas" v-model="periodo" />
    <client-select v-model="cliente" placeholder="Todos los clientes" persistent-placeholder class="mt-4" />
    <checkbox-list v-model="elegidos" titulo="Estados de cobro a incluir" :opciones="FILTRO_DE_ESTADO"
                   item-value="id" item-title="name" class="mt-4" />
  </download-dialog>
</template>

<script setup>
import { ref, watch } from 'vue'
import CheckboxList from '@/components/shared/CheckboxList.vue'
import ClientSelect from '@/components/shared/ClientSelect.vue'
import DownloadDialog from '@/components/shared/DownloadDialog.vue'
import MonthRangePicker from '@/components/shared/MonthRangePicker.vue'
import BillingDataService from '@/services/billing/billingDataService'
import { FILTRO_DE_ESTADO } from '@/utils/billing/facturas'
import { mesDeHoy } from '@/utils/dates'

const abierto = defineModel({ type: Boolean, default: false })
const periodo = ref({ desde: mesDeHoy(), hasta: mesDeHoy() })
const cliente = ref(null)
const elegidos = ref([])
const aperturas = ref(0)

watch(abierto, (valor) => {
  if (!valor) return
  aperturas.value++
  periodo.value = { desde: mesDeHoy(), hasta: mesDeHoy() }
  cliente.value = null
  elegidos.value = FILTRO_DE_ESTADO.map(e => e.id)
})

async function archivo() {
  const { desde, hasta } = periodo.value
  const estados = elegidos.value
  const blob = await BillingDataService.exportInvoices({ desde, hasta, cliente: cliente.value, estados })
  return { blob, nombre: desde === hasta ? `Facturas ${desde}.xlsx` : `Facturas ${desde} a ${hasta}.xlsx` }
}
</script>
