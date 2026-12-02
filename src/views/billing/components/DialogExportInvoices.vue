<template>
  <download-dialog v-model="abierto" titulo="Exportar facturas" :archivo="archivo"
                   error="No se pudo armar el Excel de facturas.">
    <v-select v-model="mes" :items="meses" label="Mes" v-bind="CAMPO" />
  </download-dialog>
</template>

<script setup>
import { ref, watch } from 'vue'
import DownloadDialog from '@/components/shared/DownloadDialog.vue'
import BillingDataService from '@/services/billing/billingDataService'
import { mesesHastaHoy } from '@/utils/dates'
import { CAMPO } from '@/utils/fields'

const abierto = defineModel({ type: Boolean, default: false })
const meses = ref([])
const mes = ref('')

watch(abierto, (valor) => {
  if (!valor) return
  meses.value = mesesHastaHoy(24)
  mes.value = meses.value[0].value
})

async function archivo() {
  return { blob: await BillingDataService.exportInvoices(mes.value), nombre: `Facturas ${mes.value}.xlsx` }
}
</script>
