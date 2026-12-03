import { defineStore } from 'pinia'
import { conAviso, enCurso, esperandoRevision, fallida, reintentable, terminada } from '@/utils/uploadTasks'

const CLAVE = 'daicom_uploads'
const FIN_DE_SUBIDA = ['success', 'warning']

const mismaTarea = (id, tipo) => (t) => String(t.id) === String(id) && t.type === tipo

// Hasta que llega la fila del server, la tarea que recien termino manda sobre su icono (useUploadState).
// `terminadaEn` dice si una carga de la tabla pudo haberla visto.
function marcarSinConfirmar(cambios, anterior) {
  const terminaAhora = FIN_DE_SUBIDA.includes(cambios.status) && !FIN_DE_SUBIDA.includes(anterior?.status)
  return terminaAhora ? { ...cambios, confirmada: false, terminadaEn: Date.now() } : cambios
}

// Las tareas del panel de subidas. Viven en localStorage: sobreviven a una recarga.
export const useUploadStore = defineStore('uploads', {
  state: () => ({
    tareas: JSON.parse(localStorage.getItem(CLAVE)) || [],
  }),

  getters: {
    tarea: (state) => (tipo, id) => state.tareas.find(mismaTarea(id, tipo)),
    // Cancelada y descartada van aparte: no son errores. Un PDF sin revisar todavia no esta listo.
    cuentas: (state) => {
      const cuantas = (condicion) => state.tareas.filter(condicion).length
      return {
        enCurso: cuantas(enCurso),
        porRevisar: cuantas(esperandoRevision),
        listas: cuantas((t) => terminada(t) && !conAviso(t) && !esperandoRevision(t)),
        conAviso: cuantas(conAviso),
        fallidas: cuantas(fallida),
        canceladas: cuantas((t) => t.status === 'canceled'),
        descartadas: cuantas((t) => t.status === 'discarded'),
        terminadas: cuantas((t) => !enCurso(t)),
        reintentables: cuantas(reintentable),
      }
    },
  },

  actions: {
    agregar(tarea) {
      this.tareas.push(marcarSinConfirmar(tarea, null))
      this.guardar()
    },
    actualizar(id, tipo, cambios) {
      const i = this.tareas.findIndex(mismaTarea(id, tipo))
      if (i === -1) return
      const anterior = this.tareas[i]
      this.tareas[i] = { ...anterior, ...marcarSinConfirmar(cambios, anterior) }
      this.guardar()
    },
    // La tarea deja de mandar sobre la fila una vez que llego el dato del server.
    confirmar(id, tipo) {
      const t = this.tareas.find(mismaTarea(id, tipo))
      if (t && !t.confirmada) {
        t.confirmada = true
        this.guardar()
      }
    },
    quitar(id, tipo) {
      this.tareas = this.tareas.filter((t) => !mismaTarea(id, tipo)(t))
      this.guardar()
    },
    vaciar() {
      this.tareas = []
      this.guardar()
    },
    guardar() {
      localStorage.setItem(CLAVE, JSON.stringify(this.tareas))
    },
  },
})
