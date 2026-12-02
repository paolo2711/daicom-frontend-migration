import { Toast } from '@/plugins/alerts'
import { useAppStore } from '@/stores/appStore'
import OrderDataService from '@/services/orders/orderDataService'
import { mensajeDeError } from '@/utils/errors'
import { imprimirPdf } from '@/utils/pdf'

// El PDF del ingreso al dia de una orden de servicio, a la impresora; si no tenia, lo genera.
export async function imprimirIngreso (id) {
  const { data } = await OrderDataService.ingreso(id)
  imprimirPdf(data.url)
}

// La fila pasa sola a «Imprimir» cuando el back avisa del ingreso nuevo.
export async function generarIngreso (orden) {
  try {
    await OrderDataService.ingreso(orden.id)
    Toast.fire({ timer: 2200, icon: 'success', title: `Ingreso de ${orden.order_number} generado` })
  } catch (error) {
    Toast.fire({ ...useAppStore().toastErrorRed, title: mensajeDeError(error, 'No se pudo generar el ingreso.') })
  }
}
