<template>
  <v-app id="inspire">
    <Sidebar />
    
    <v-main>
      <v-container fluid class="page-wrapper pa-0">
        <router-view/>
      </v-container>
      
      <Footer></Footer>
    </v-main>

    <upload-manager />
    <upload-sheets />
    <upload-q-r />
    <global-panel-invoice ref="panelDeFacturas" />
    <global-panel-dispatch-guide ref="panelDeGuias" />

    <!-- Condiciones persistentes (WS caido, version nueva). No bloquean. -->
    <status-banners />

    <!-- Toasts de evento (pila propia: permite varios a la vez sin pisarse). -->
    <event-toast-stack />
  </v-app>
</template>

<script setup>
import { defineAsyncComponent, onMounted, onUnmounted, ref } from 'vue'
import axios from 'axios'
import wsNotificationService from '@/services/websockets/wsNotificationService'
import { useAppStore } from '@/stores/appStore'
import { useUploadStore } from '@/stores/uploadStore'
import { recuperarTareas, usarSocket } from '@/services/websockets/panelChannel'
import { provideBillingPanel } from '@/composables/useBillingPanel'

import Sidebar from './sidebar/Sidebar.vue'
import Footer from './footer/Footer.vue'
import UploadManager from '@/components/commonComponents/UploadManager.vue'
import UploadSheets from '@/components/commonComponents/UploadSheets.vue'
import UploadQR from '@/components/commonComponents/UploadQR.vue'
import StatusBanners from '@/components/commonComponents/StatusBanners.vue'
import EventToastStack from '@/components/commonComponents/EventToastStack.vue'
import CertificateDataService from '@/services/certificates/certificateDataService.js'
import { useStatusStore } from '@/stores/statusStore'
import { useAuthStore } from '@/stores/authStore'
import { flushQueuedToast } from '@/services/notifications/eventToasts'
import { enElServidor } from '@/utils/uploadTasks'

// El panel de un comprobante se abre desde cualquier pantalla; carga aparte para no pesar en el arranque.
const GlobalPanelInvoice = defineAsyncComponent(() => import('@/views/billing/components/GlobalPanelInvoice.vue'))
const GlobalPanelDispatchGuide = defineAsyncComponent(() => import('@/views/billing/components/GlobalPanelDispatchGuide.vue'))
const panelDeFacturas = ref(null)
const panelDeGuias = ref(null)
provideBillingPanel({ facturas: panelDeFacturas, guias: panelDeGuias })

// El back cierra con este codigo si el token no vale (websockets/consumers.py).
const SESION_INVALIDA = 4001

let socket = null
let reconexion = null

// Cerrar a proposito no debe reconectar: un socket colgado con su onmessage
// puesto recibe cada mensaje otra vez.
const cerrarSocket = () => {
  clearTimeout(reconexion)
  if (!socket) return
  socket.onclose = null
  socket.close()
  socket = null
}

const appStore = useAppStore()
const uploadStore = useUploadStore()
const statusStore = useStatusStore()

// La ultima bolsa de avisos que llego (websockets/batching.py): al volver se piden las tablas que cambiaron despues.
let ultimaBolsa = null
const recuperarAvisos = () => socket.send(JSON.stringify({ action: 'recuperar_avisos', bolsa: ultimaBolsa }))

const conectarWebSocket = () => {
  cerrarSocket()

  const apiBase  = axios.defaults.baseURL || window.location.origin
  const urlObj   = new URL(apiBase, window.location.origin)
  const wsProtocol = urlObj.protocol === 'https:' ? 'wss:' : 'ws:'

  const userStr = localStorage.getItem('user')
  let tokenParam = ''
  if (userStr) {
    const userObj = JSON.parse(userStr)
    if (userObj.token) tokenParam = `?token=${userObj.token}`
  }

  const wsUrl = `${wsProtocol}//${urlObj.host}/ws/notificaciones/${tokenParam}`
  socket = new WebSocket(wsUrl)
  usarSocket(socket)

  // Conexion recuperada -> quitamos el banner y pedimos lo que se perdio.
  socket.onopen = () => {
    statusStore.clear('ws_down')
    recuperarTareas(uploadStore.tareas.filter(enElServidor).map(t => ({ tipo: t.type, id: t.id })))
    recuperarAvisos()
  }

  socket.onmessage = (event) => {
    const data = JSON.parse(event.data)
    ultimaBolsa = data.bolsa ?? ultimaBolsa
    wsNotificationService.handle(data, appStore)
  }

  // Conexion perdida -> banner persistente: el usuario sabe que NO le llegaran
  // los cambios en vivo. Se limpia solo al reconectar (onopen). Si el cierre es
  // por sesion invalida, reintentar no sirve: se cierra la sesion.
  socket.onclose = (evento) => {
    if (evento.code === SESION_INVALIDA) {
      useAuthStore().cerrarSesionLocal('sesion')
      return
    }
    statusStore.raise('ws_down')
    reconexion = setTimeout(conectarWebSocket, 5000)
  }

  socket.onerror = () => {}
}

onMounted(() => {
  conectarWebSocket()

  // Si veniamos de una recarga forzada por el admin, ahora si mostramos el aviso.
  flushQueuedToast()

  // Consultar métricas iniciales si el usuario tiene permiso de firmar (Permiso 10)
  const userStr = localStorage.getItem('user')
  if (userStr) {
    const userObj = JSON.parse(userStr)
    const permissions = userObj.action_permissions || []
    const isAdmin = userObj.kind !== undefined && userObj.kind < 1
    
    if (isAdmin || permissions.includes(1001)) {
      CertificateDataService.getPendingSignaturesSummary()
        .then(response => {
          appStore.setPendingSignaturesCount(response.data.pending_signatures)
        })
        .catch(() => {}) // Fallo silencioso, no rompemos la UI si la red cae
    }
  }
})

onUnmounted(cerrarSocket)
</script>

<style scoped>
.page-wrapper {
  min-height: 100vh;
}
</style> <style>
/* 1. Bloqueamos el scroll a nivel de ventana para evitar que todo crezca */
html, body {
  margin: 0;
  height: 100vh;
  overflow: hidden !important; 
}

/* 2. El contenedor de la app ocupa exactamente la altura del monitor */
.v-application {
  height: 100vh !important;
}

/* 3. Solo el lado derecho (el contenido de la app) puede hacer scroll */
.v-main {
  height: 100vh !important;
  overflow-y: auto !important; 
}
</style>