// Progreso de subidas: Excel -> PDF y QR.
import { useUploadStore } from '@/stores/uploadStore'
import { enCurso, esConversion, refrescaSuFila } from '@/utils/uploadTasks'

const emit = (name, detail) => window.dispatchEvent(new CustomEvent(name, { detail }))

export function handleUpload(data) {
  if (data.type === 'upload_progress') {
    processUploadProgress(data, useUploadStore())
    return true
  }

  return false
}

function processUploadProgress(data, uploads) {
  const taskType = data.task_type || 'qr'
  const tipo = { type: taskType }

  // 1. Limpieza masiva (el usuario presiono Cerrar Panel en otra pestana).
  if (data.status === 'dismiss_all_done') {
    const done = uploads.delPanel.filter(t => !enCurso(t))
    done.forEach(t => uploads.quitar(t.id, t.type))
    return
  }

  // 2. Limpieza individual (el usuario presiono la 'X' en otra pestana).
  if (data.status === 'dismiss_task') {
    uploads.quitar(data.cert_id, taskType)
    return
  }

  const existing = uploads.tarea(taskType, data.cert_id)

  if (!existing && data.code) {
    uploads.agregar({
      id: data.cert_id, code: data.code, status: data.status,
      progress: data.progress, attempts: data.attempts, username: data.username,
      type: taskType,
    })
  } else if (existing) {
    // Si estaba cancelado y llega otro estado que NO es 'generating', lo ignoramos.
    if (existing.status === 'canceled' && data.status !== 'generating' && data.status !== 'canceled') {
      return
    }

    // Otra pestaña cancelo una conversion: esta tambien se lo pide al servidor.
    // La firma no: su 'canceled' lo manda el servidor cuando ya la freno.
    if (data.status === 'canceled' && existing.status !== 'canceled' && esConversion(tipo)) {
      emit('wss-sheet-cancel', { id: data.cert_id, tipo: taskType })
    }

    uploads.actualizar(data.cert_id, taskType, {
      progress: data.progress,
      status: data.status,
      attempts: data.attempts,
      step: data.step,
      error_msg: data.error_msg,
      // El eco del progreso que manda el front viene sin link: no borra el que ya hay.
      ...(data.url && { url: data.url }),
      ...(data.url_base && { url_base: data.url_base }),
      is_cloud_error: data.is_cloud_error || false,
      offline_url: data.offline_url || null,
    })
    if (data.status === 'success' && refrescaSuFila(tipo)) {
      emit('wss-update-row', data.cert_id)
    }
  }
}
