import { inject, provide, watch } from 'vue'
import { usePermissions } from '@/composables/usePermissions'

const CLAVE = Symbol('panelDeFacturacion')
const PANEL = { invoice: 'facturas', creditnote: 'facturas', dispatchguide: 'guias' }

// El panel de un comprobante y sus acciones (GlobalPanelInvoice y GlobalPanelDispatchGuide), montados una vez en el layout.
// Cargan aparte: lo que se pide antes espera a que esten.
export function provideBillingPanel (paneles) {
  const { puedeIr } = usePermissions()
  const listos = Object.fromEntries(Object.entries(paneles).map(([nombre, panel]) => [nombre, new Promise((resolve) => {
    watch(panel, (montado) => montado && resolve(montado), { immediate: true })
  })]))
  const llamar = (nombre, metodo, ...args) => listos[nombre].then((panel) => panel[metodo](...args))
  // Uno a la vez en toda la app: el que se muestra cierra los demas.
  const alMostrar = (nombre) => Object.keys(listos).filter(otro => otro !== nombre).forEach(otro => llamar(otro, 'cerrar'))

  provide(CLAVE, {
    // `fila`: la de la lista, o el id si se abre desde fuera de ella.
    abrir: (tipo, fila) => llamar(PANEL[tipo], 'abrir', tipo, fila),
    ejecutar: (tipo, clave, fila) => llamar(PANEL[tipo], 'ejecutar', clave, fila),
    emitirFactura: (ordenIds = []) => llamar('facturas', 'emitir', ordenIds),
    emitirGuia: (ordenIds = []) => llamar('guias', 'emitir', ordenIds),
    alMostrar,
    // Fuera de Facturacion, el panel se ofrece solo a quien puede abrir Facturas.
    get puedeVer () { return puedeIr({ name: 'billing-invoices' }) },
  })
}

export const useBillingPanel = () => inject(CLAVE)
