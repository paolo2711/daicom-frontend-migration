// Lo unico que le habla al servidor sobre el panel de subidas. El socket lo abre Layout.vue;
// lo que llega lo reparte uploadHandler.js.
let socket = null

export const usarSocket = (abierto) => { socket = abierto }

const enviar = (mensaje) => {
  if (socket?.readyState === WebSocket.OPEN) socket.send(JSON.stringify(mensaje))
}

const usuario = () => (JSON.parse(localStorage.getItem('user')) || {}).username || 'unknown'

// Cuenta a las otras pestañas del usuario como va una tarea que corre en esta.
export function avisarProgreso(tarea, { progress = 0, status, attempts = 0, step = '', error_msg = '', is_cloud_error = false, offline_url = null }) {
  enviar({
    action: 'broadcast_progress',
    cert_id: tarea.id, code: tarea.code, task_type: tarea.type, username: usuario(),
    progress, status, attempts, step, error_msg, is_cloud_error, offline_url,
  })
}

export const avisarQuitada = (tarea) => avisarProgreso(tarea, { status: 'dismiss_task' })

export const avisarHechasQuitadas = (tipo = 'all') => avisarProgreso({ id: 'all', code: 'all', type: tipo }, { status: 'dismiss_done' })

// El trabajo corre en el servidor, asi que cancelarlo se le avisa a el.
export const cancelarEnServidor = (accion, id) => enviar({ action: accion, cert_id: id })

// Lo que el servidor siguio haciendo sin conexion vuelve como el ultimo aviso de cada tarea (websockets/panel.py).
export function recuperarTareas(tareas) {
  if (tareas.length) enviar({ action: 'recuperar_tareas', tareas })
}
