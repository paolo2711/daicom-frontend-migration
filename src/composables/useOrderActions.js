import Swal from 'sweetalert2'
import { useRouter } from 'vue-router'
import { usePermissions } from '@/composables/usePermissions'
import { usePdfActions } from '@/composables/usePdfActions'
import { useContextMenu } from '@/composables/useContextMenu'
import { soltar } from '@/composables/useCurrentRows'
import { accionesPara } from '@/utils/actions'
import { COTIZACION, VALORIZACION } from '@/utils/documents/tipos'
import { ACCIONES_COBRO, ACCIONES_ORDEN, COBRO, GUIA } from '@/utils/orders/acciones'
import { esAlquiler, viva } from '@/utils/orders/estado'
import { SIN_CARGO, SIN_COMPROBANTE, alternarMarca } from '@/utils/orders/sinFactura'
import { anularOrdenes } from '@/utils/orders/anulacion'
import { generarIngreso } from '@/utils/orders/ingreso'

// Lo que hace cada accion de ACCIONES_ORDEN y ACCIONES_COBRO, y el menu de la tabla. Lo usan Servicios y
// Alquileres; cada una dice como abre sus modales y su panel de cobro.
export function useOrderActions(lista, seleccion, { editar, abrirCobro }) {
  const { hasAction } = usePermissions()
  const router = useRouter()
  const { menu, alClickDerecho, alBotonDeFila, estaEnElMenu } = useContextMenu(lista, seleccion, { marca: false })
  const delPdf = usePdfActions()

  const accionesDe = (ordenes) => accionesPara(ACCIONES_ORDEN, ordenes, hasAction)
  const accionesDeCobro = (ordenes) => accionesPara(ACCIONES_COBRO, ordenes, hasAction)

  async function anular (ordenes) {
    const vivas = ordenes.filter(viva)
    const { isConfirmed } = await Swal.fire({
      title: vivas.length === 1 ? `¿Anular ${vivas[0].order_number}?` : `¿Anular ${vivas.length} órdenes?`,
      html: (esAlquiler(vivas[0])
        ? 'Lo reservado vuelve a disponible. Con equipos en obra, primero se registra su devolución.'
        : 'Se anulan también todos sus equipos.')
        + '<br>Sus facturas se desvinculan; se conservan con sus abonos en Facturación.',
      icon: 'warning', showCancelButton: true, confirmButtonText: 'Sí, anular', cancelButtonText: 'Cancelar',
    })
    if (isConfirmed && await anularOrdenes(vivas)) soltar(seleccion, vivas)
  }

  // La pestaña de ese documento abre su formulario lleno con los equipos de estas ordenes.
  const PESTANA = {
    [COTIZACION]: 'documents-quotes', [VALORIZACION]: 'documents-valuations', [GUIA]: 'billing-dispatch-guides',
    facturar: 'billing-invoices',
  }
  const armarDocumento = (clave, ordenes) => router.push({
    name: PESTANA[clave], query: { ordenes: ordenes.filter(viva).map(o => o.id).join(',') },
  })

  async function ejecutarAccion (clave, ordenes) {
    const [orden] = ordenes
    switch (clave) {
      case 'editar': return editar(orden)
      case 'generar-ingreso': return generarIngreso(orden)
      case 'imprimir': return delPdf(clave, orden.ingreso)
      case COTIZACION:
      case VALORIZACION:
      case GUIA:
      case 'facturar':
        return armarDocumento(clave, ordenes)
      case COBRO: return abrirCobro(ordenes)
      // Devuelve si se hizo: el panel de cobro abre entonces el abono de la que quedo sin comprobante.
      case SIN_COMPROBANTE:
      case SIN_CARGO: {
        const hecho = await alternarMarca(clave, ordenes)
        if (hecho) soltar(seleccion, ordenes)
        return hecho
      }
      case 'anular': return anular(ordenes)
    }
  }

  return { menu, alClickDerecho, alBotonDeFila, estaEnElMenu, accionesDe, accionesDeCobro, ejecutarAccion }
}
