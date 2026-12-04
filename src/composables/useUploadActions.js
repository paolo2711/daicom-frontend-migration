import { useUploadStore } from '@/stores/uploadStore'
import CertificateDataService from '@/services/certificates/certificateDataService'
import { avisarHechasQuitadas, avisarQuitada, cancelarEnServidor } from '@/services/websockets/panelChannel'
import { mensajeDeError } from '@/utils/errors'
import { reintentable } from '@/utils/uploadTasks'

// La firma y la conversion corren en UploadQR.vue y UploadSheets.vue: se les pide por evento.
const emitir = (nombre, detail) => window.dispatchEvent(new CustomEvent(nombre, { detail }))

// Lo que el panel de subidas puede hacer con una tarea. Un tipo nuevo es una entrada en ACCIONES.
export function useUploadActions() {
  const uploads = useUploadStore()

  // El PDF de rescate solo sirve mientras su fila este en el panel: despues seria basura en el servidor.
  const soltarRescate = (tarea) => {
    if (tarea.offline_url) CertificateDataService.soltarTemporal(tarea.offline_url).catch(() => {})
  }

  function quitar(tarea) {
    soltarRescate(tarea)
    uploads.quitar(tarea.id, tarea.type)
    avisarQuitada(tarea)
  }

  const CONVERSION = {
    cancelar: (t) => {
      emitir('wss-sheet-cancel', { id: t.id, tipo: t.type })
      uploads.actualizar(t.id, t.type, { status: 'canceled' })
    },
    reintentar: (t) => emitir('wss-sheet-retry', { id: t.id, tipo: t.type }),
  }

  const ACCIONES = {
    sheet: CONVERSION,
    suelto: CONVERSION,
    qr: {
      cancelar: (t) => (t.status === 'canceled' ? quitar(t) : emitir('wss-qr-cancel', { id: t.id })),
      reintentar: (t) => emitir('wss-qr-retry', { id: t.id, tipo: t.type }),
    },
    // La baja se vuelve a encolar; como va, lo cuentan los avisos del servidor.
    nube: {
      reintentar: (t) => {
        uploads.actualizar(t.id, t.type, { status: 'removing', progress: 5, error_msg: '' })
        CertificateDataService.eliminarDeLaNube([t.id]).catch((error) => {
          uploads.actualizar(t.id, t.type, { status: 'error', error_msg: mensajeDeError(error, 'No se pudo eliminar de la nube.') })
        })
      },
    },
    // La que ya pregunto termina con lo que dijo SUNAT; las que esperan vuelven canceladas del servidor.
    consulta: {
      cancelar: (t) => {
        cancelarEnServidor('cancel_consulta', t.id)
        uploads.actualizar(t.id, t.type, { status: 'cancelling' })
      },
    },
  }

  const cancelar = (tarea) => ACCIONES[tarea.type]?.cancelar?.(tarea)
  const reintentar = (tarea) => ACCIONES[tarea.type]?.reintentar?.(tarea)
  const cancelarVarias = (tareas) => tareas.forEach(cancelar)
  const reintentarFallidas = (tareas = uploads.delPanel) => tareas.filter(reintentable).forEach(reintentar)

  function bajarRescate(tarea) {
    if (!tarea.offline_url) return
    window.open(tarea.offline_url, '_blank')
    quitar(tarea)
  }

  // La linea de lo hecho de un tipo, o todas sin tipo. Las otras pestañas quitan lo mismo.
  function quitarHechas(tipo) {
    uploads.ocultarHechas(tipo)
    avisarHechasQuitadas(tipo)
  }

  return { quitar, cancelarVarias, reintentarFallidas, bajarRescate, quitarHechas }
}
