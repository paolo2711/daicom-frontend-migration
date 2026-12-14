<template>
  <v-card 
    width="380" 
    class="panel-flotante"
  >
    <v-toolbar color="transparent" flat density="compact" class="panel-flotante__encabezado">
      <v-btn icon variant="text" size="small" @click="$emit('cerrar-tarjeta')" class="mr-1">
        <v-icon size="small">mdi-arrow-left</v-icon>
      </v-btn>
      <span class="text-subtitle-2 font-weight-bold">{{ orderNumber }}</span>
      
      <v-spacer/>
      
      <v-tooltip v-if="puedeIrAOrden" location="bottom">
        <template v-slot:activator="{ props }">
          <v-btn icon variant="text" size="small" v-bind="props" @click="irAOrden">
            <v-icon size="small">mdi-open-in-new</v-icon>
          </v-btn>
        </template>
        <span>Ir a la Orden Completa</span>
      </v-tooltip>
    </v-toolbar>

    <v-card-text v-if="loading" class="text-center pa-6">
      <v-progress-circular indeterminate color="primary" size="32"></v-progress-circular>
      <div class="text-caption mt-2 text-grey">Cargando datos financieros...</div>
    </v-card-text>

    <v-card-text v-else class="pa-4 bg-surface">
      <template v-if="veCobros">
      <div class="mb-4">
        <div class="d-flex align-center mb-2">
          <v-icon size="small" color="primary" class="mr-1">mdi-file-document-outline</v-icon>
          <span class="text-caption font-weight-bold text-uppercase text-medium-emphasis">Comprobantes</span>
        </div>
        
        <!-- Sin cargo va primero: si no, una orden interna dice "el cliente no
             requiere comprobante", que es falso: el cliente somos nosotros. -->
        <v-alert v-if="orderData.requiere_pago === false" density="compact" variant="tonal" color="success" class="mb-0 text-caption font-weight-bold">
          <v-icon start size="small">mdi-cash-off</v-icon> Sin cargo, no se cobra
        </v-alert>

        <v-alert v-else-if="orderData.wants_invoice === false" density="compact" variant="tonal" color="info" class="mb-0 text-caption font-weight-bold">
          <v-icon start size="small">mdi-file-cancel</v-icon> Cliente no requiere comprobante
        </v-alert>

        <div v-else-if="facturas.length">
          <v-sheet v-for="inv in facturasVisibles" :key="inv.id" border rounded
                   class="d-flex align-center bg-transparent mb-1">
            <component :is="inv.pdf_url ? 'a' : 'div'" v-bind="enlaceA(inv.pdf_url)"
                       class="principal d-flex align-center justify-space-between pa-2">
              <div class="d-flex flex-column">
                <span class="text-body-2 font-weight-bold">{{ inv.invoice_number || 'Sin número' }}</span>
                <span class="text-caption text-medium-emphasis">{{ fechaCorta(inv.invoice_date) || 'Sin fecha' }}</span>
                <span v-if="vencimiento(inv)" class="text-caption text-medium-emphasis">{{ vencimiento(inv) }}</span>
                <span v-if="inv.estado === POR_DEPOSITAR" class="text-caption text-warning">Autodetracción por depositar</span>
                <span v-if="!inv.pdf_url" class="text-caption text-medium-emphasis">Sin PDF</span>
              </div>
              <span class="text-body-2 font-weight-bold">{{ monto(inv.amount, inv.currency) }}</span>
            </component>
            <v-btn v-if="panel.puedeVer && inv.es_fiscal" icon="mdi-information" variant="text" size="small"
                   density="comfortable" color="primary" class="mr-1" :title="VER_INFORMACION"
                   :aria-label="`${VER_INFORMACION} de ${inv.invoice_number}`" @click="panel.abrir('invoice', inv.id)" />
          </v-sheet>

          <v-btn v-if="facturas.length > VISIBLES && puedeIrAOrden" variant="text" size="small" block
                 class="text-caption" @click="irAOrden">
            + {{ facturas.length - VISIBLES }} más · Ver en Órdenes
          </v-btn>
        </div>

        <v-alert v-else density="compact" variant="tonal" color="error" class="mb-0 text-caption font-weight-bold">
          <v-icon start size="small">mdi-alert-circle-outline</v-icon> Pendiente de facturar
        </v-alert>
      </div>

      <!-- Si no se cobra, "Abonos y Liquidacion" no tiene sentido: sin esto la
           seccion cae en "Pendiente de pago" y marca en naranja algo que no se
           va a cobrar nunca. -->
      <template v-if="orderData.requiere_pago !== false">
        <v-divider class="mb-4 border-opacity-25"></v-divider>

        <div class="d-flex align-center mb-2">
          <v-icon size="small" color="success" class="mr-1">mdi-cash-register</v-icon>
          <span class="text-caption font-weight-bold text-uppercase text-medium-emphasis">Abonos y Liquidación</span>
        </div>

        <div v-if="abonos.length">
          <v-sheet v-for="pay in abonosVisibles" :key="pay.id" border rounded class="bg-transparent mb-1">
            <component :is="pay.payment_proof ? 'a' : 'div'" v-bind="enlaceA(pay.payment_proof)"
                       class="principal d-flex align-center justify-space-between pa-2">
              <div class="d-flex align-center">
                <v-icon size="small" class="mr-2 text-medium-emphasis">{{ formaDePago(pay).icono }}</v-icon>
                <div class="d-flex flex-column">
                  <span class="text-body-2 font-weight-bold">{{ formaDePago(pay).texto }}</span>
                  <span class="text-caption text-medium-emphasis">{{ fechaCorta(pay.payment_date) }}</span>
                </div>
              </div>
              <span class="text-body-2 font-weight-bold text-success">{{ monto(pay.amount, pay.currency) }}</span>
            </component>
          </v-sheet>

          <v-btn v-if="abonos.length > VISIBLES && puedeIrAOrden" variant="text" size="small" block
                 class="text-caption" @click="irAOrden">
            + {{ abonos.length - VISIBLES }} más · Ver en Órdenes
          </v-btn>

          <div v-if="abonos.length > 1" class="d-flex justify-end mt-1 px-2">
            <span class="text-caption font-weight-bold">
              Total abonado:
              <span v-for="(t, i) in totalPorMoneda" :key="t.currency" class="text-success">
                {{ i ? ' · ' : ' ' }}{{ monto(t.monto, t.currency) }}
              </span>
            </span>
          </div>
        </div>

        <v-alert v-else-if="orderData.vence" density="compact" variant="tonal" color="teal" class="mb-0 text-caption font-weight-bold">
          <v-icon start size="small">mdi-calendar-clock</v-icon> A crédito · vence {{ fechaCorta(orderData.vence) }}
        </v-alert>

        <!-- Sin factura no hay nada que cobrar todavia: decirlo en naranja pone
             dos alarmas para el mismo hecho. -->
        <v-alert v-else-if="facturas.length" density="compact" variant="tonal" color="warning" class="mb-0 text-caption font-weight-bold text-orange-darken-4">
          <v-icon start size="small">mdi-clock-outline</v-icon> Pendiente de pago
        </v-alert>

        <span v-else class="text-caption text-medium-emphasis">Se cobra al emitir la factura.</span>
      </template>
      </template>

      <div class="d-flex justify-end" :class="{ 'mt-4': veCobros }">
        <v-btn color="primary" variant="flat" size="small" rounded="lg"
               class="font-weight-bold text-none px-4"
               prepend-icon="mdi-checkbox-multiple-marked-outline"
               @click="$emit('seleccionar-orden')">
          Seleccionar equipos
        </v-btn>
      </div>
    </v-card-text>
  </v-card>
</template>

<script setup>
import { ref, onMounted, computed } from 'vue'
import { useRouter } from 'vue-router'
import { useBillingPanel } from '@/composables/useBillingPanel'
import { usePermissions } from '@/composables/usePermissions'
import OrderDataService from '@/services/orders/orderDataService.js'
import { VER_INFORMACION } from '@/utils/billing/acciones'
import { fechaCorta } from '@/utils/dates'
import { formaDePago } from '@/utils/billing/facturas'
import { monto } from '@/utils/money'
import { vencimiento } from '@/utils/orders/cobro'
import { POR_DEPOSITAR } from '@/utils/orders/estado'

const props = defineProps({
  orderId: { type: Number, required: true },
  orderNumber: { type: String, required: true }
})

defineEmits(['cerrar-tarjeta', 'seleccionar-orden'])
const router = useRouter()

const panel = useBillingPanel()
// Comprobantes y abonos son de «Ver facturas»; sin el, la tarjeta queda con la orden y sus equipos.
const { puede, puedeIr } = usePermissions()
const veCobros = puede('facturas.ver')
const puedeIrAOrden = computed(() => puedeIr({ path: '/orders' }))

const loading = ref(veCobros)
const orderData = ref({})

const fetchOrderData = () => {
  if (!veCobros) return
  loading.value = true
  OrderDataService.getResumen(props.orderId)
    .then(res => { orderData.value = res.data || {} })
    .finally(() => { loading.value = false })
}

onMounted(() => {
  fetchOrderData()
})

// La tarjeta es un resumen: el detalle completo vive en Ordenes.
const VISIBLES = 3

const facturas = computed(() => orderData.value.invoices || [])
const abonos = computed(() => orderData.value.payments || [])
const facturasVisibles = computed(() => facturas.value.slice(0, VISIBLES))
const abonosVisibles = computed(() => abonos.value.slice(0, VISIBLES))

// Una orden puede tener abonos en soles y en dolares. Sumarlos juntos da un
// numero que no existe, asi que va uno por moneda.
const totalPorMoneda = computed(() => {
  const porMoneda = {}
  for (const pago of abonos.value) {
    const moneda = pago.currency || 'PEN'
    porMoneda[moneda] = (porMoneda[moneda] || 0) + parseFloat(pago.amount || 0)
  }
  return Object.entries(porMoneda).map(([currency, total]) => ({ currency, monto: total }))
})

const enlaceA = (url) => url ? { href: url, target: '_blank', rel: 'noopener', title: 'Ver comprobante' } : {}

const irAOrden = () => {
  router.push({ path: '/orders', query: { buscar_orden: props.orderNumber } }).catch(()=>{})
}
</script>

<style scoped>
.principal {
  flex: 1 1 auto;
  min-width: 0;
  color: inherit;
  text-decoration: none;
  border-radius: inherit;
}
a.principal:hover {
  background: rgba(var(--v-theme-on-surface), 0.04);
}
</style>
