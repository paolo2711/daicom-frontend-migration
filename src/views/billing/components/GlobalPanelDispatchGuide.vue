<template>
  <panel-info-dispatch-guide v-model="guia" :corregible="Boolean(guia && formulario?.corregible(guia.id))"
                             :acciones="guia ? accionesDeGuia([guia]) : []"
                             @corregir="corregir" @accion="clave => ejecutar(clave, guia)" />
  <dialog-dispatch-guide ref="formulario" @emitida="alEmitir" />
  <dialog-cancel-dispatch-guide v-model="porAnular" />
</template>

<script setup>
// La guia abierta en su panel y lo que se hace con ella, para cualquier pantalla (useBillingPanel).
// Lo que cambia lo avisa el back por WS, a la lista y a este panel.
import { onMounted, onUnmounted, ref, watch } from 'vue'
import { useBillingPanel } from '@/composables/useBillingPanel'
import { CLAVES_DEL_PDF, usePdfActions } from '@/composables/usePdfActions'
import { useSwal } from '@/composables/useSwal'
import BillingDataService from '@/services/billing/billingDataService'
import { accionesDeGuia } from '@/utils/billing/acciones'
import { preguntarGuia, registrarBajaEnSol, reintentarEnvio } from '@/utils/billing/pendientes'
import { mensajeDeError } from '@/utils/errors'
import { leerPagina } from '@/utils/pagination'
import { abrirEnOtraPestana } from '@/utils/pdf'
import DialogCancelDispatchGuide from './DialogCancelDispatchGuide.vue'
import DialogDispatchGuide from './DialogDispatchGuide.vue'
import PanelInfoDispatchGuide from './PanelInfoDispatchGuide.vue'

const swal = useSwal()
const delPdf = usePdfActions()

const guia = ref(null)
const porAnular = ref(null)
const formulario = ref(null)

const cerrar = () => { guia.value = null }
const coordinador = useBillingPanel()
watch(guia, (abierta) => abierta && coordinador.alMostrar('guias'))

const leerGuia = async (id) => leerPagina((await BillingDataService.listDispatchGuides({ guia_id: id })).data).filas[0]

async function abrir (_, fila) {
  if (typeof fila === 'object') {
    guia.value = fila
    return null
  }
  try {
    const leida = await leerGuia(fila)
    if (!leida) return swal.fire({ icon: 'info', title: 'No se abrió la guía', text: 'Ya no está en Facturación.' })
    guia.value = leida
  } catch (error) {
    swal.fire({ icon: 'error', title: 'No se abrió la guía', text: mensajeDeError(error, 'No se pudo leer.') })
  }
  return null
}

async function releer () {
  if (!guia.value) return
  const fresca = await leerGuia(guia.value.id).catch(() => null)
  if (fresca && fresca.id === guia.value?.id) guia.value = { ...guia.value, ...fresca }
}

const alEmitir = (fila) => { guia.value = fila }
function corregir () {
  guia.value = null
  formulario.value.corregir()
}

async function emitir (ordenIds = [], plantilla = null) {
  try {
    const { data: nueva } = await BillingDataService.newDispatchGuide(ordenIds)
    const { data: base } = plantilla ? await BillingDataService.getDispatchGuide(plantilla.id) : { data: null }
    formulario.value?.open(nueva, base)
  } catch (error) {
    swal.fire({ icon: 'error', title: 'No se abrió la guía', text: mensajeDeError(error, 'No se pudieron leer los datos.') })
  }
}

function ejecutar (clave, fila) {
  if (CLAVES_DEL_PDF.includes(clave)) return delPdf(clave, fila.pdf, fila.nombre_pdf)
  switch (clave) {
    case 'xml': return abrirEnOtraPestana(fila.xml)
    case 'cdr': return abrirEnOtraPestana(fila.cdr)
    case 'info': return abrir('dispatchguide', fila)
    case 'consultar': return preguntarGuia(fila.id, fila.numero)
    case 'reintentar': return reintentarEnvio(fila.id, fila.numero)
    case 'baja-en-sol': return registrarBajaEnSol(fila.id, fila.numero)
    case 'plantilla': return emitir([], fila)
    case 'anular':
      porAnular.value = fila
      return null
  }
  return null
}

onMounted(() => window.addEventListener('wss-reload-dispatch-guides', releer))
onUnmounted(() => window.removeEventListener('wss-reload-dispatch-guides', releer))

defineExpose({ abrir, ejecutar, emitir, cerrar })
</script>
