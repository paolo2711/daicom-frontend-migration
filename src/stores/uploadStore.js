import { defineStore } from 'pinia'
import { TIPOS_DE_FILA, conAviso, cuentasDe, enCurso, enElPanel, loteDe, terminada } from '@/utils/uploadTasks'

const CLAVE = 'daicom_uploads'
const FIN_DE_SUBIDA = ['success', 'warning']

const mismaTarea = (id, tipo) => (t) => String(t.id) === String(id) && t.type === tipo

// Hasta que llega la fila del server, la tarea que recien termino manda sobre su icono (useUploadState).
// `terminadaEn` dice si una carga de la tabla pudo haberla visto.
function marcarSinConfirmar(cambios, anterior) {
  const terminaAhora = FIN_DE_SUBIDA.includes(cambios.status) && !FIN_DE_SUBIDA.includes(anterior?.status)
  return terminaAhora ? { ...cambios, confirmada: false, terminadaEn: Date.now() } : cambios
}

const LISTA_PARA_SALIR = (t) => terminada(t) && !conAviso(t)
// Fuera del panel, una tarea solo sirve mientras mande sobre el icono de su fila.
const sobra = (t) => t.oculta && (t.confirmada || !TIPOS_DE_FILA.includes(t.type))

// Las tareas del panel de subidas. Viven en localStorage; tras recargar, lo que no se ve ni corre sobra: la tabla ya vino al dia.
export const useUploadStore = defineStore('uploads', {
  state: () => ({
    tareas: (JSON.parse(localStorage.getItem(CLAVE)) || []).filter((t) => enElPanel(t) || enCurso(t)),
  }),

  getters: {
    tarea: (state) => (tipo, id) => state.tareas.find(mismaTarea(id, tipo)),
    delPanel: (state) => state.tareas.filter(enElPanel),
    // Una fila por tarea, y una por tipo para las que van por lote. El lote de una sola es una fila comun.
    filas() {
      const filas = []
      const lotes = {}
      this.delPanel.forEach((t) => {
        if (!loteDe(t)) return filas.push({ clave: t.type + t.id, tarea: t })
        if (!lotes[t.type]) filas.push((lotes[t.type] = { clave: t.type, tareas: [] }))
        lotes[t.type].tareas.push(t)
      })
      return filas.map((f) => (f.tareas?.length === 1 ? { clave: f.clave + f.tareas[0].id, tarea: f.tareas[0] } : f))
    },
    // Los tipos por lote cuyas tareas terminaron todas bien.
    lotesListos() {
      const tipos = [...new Set(this.delPanel.filter(loteDe).map((t) => t.type))]
      return tipos.filter((tipo) => this.delPanel.filter((t) => t.type === tipo).every(LISTA_PARA_SALIR))
    },
    cuentas() {
      return cuentasDe(this.delPanel)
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
      const vuelve = anterior.oculta && cambios.status && !terminada(cambios) ? { oculta: false } : {}
      this.tareas[i] = { ...anterior, ...marcarSinConfirmar(cambios, anterior), ...vuelve }
      this.guardar()
    },
    // La tarea deja de mandar sobre la fila una vez que llego el dato del server.
    confirmar(id, tipo) {
      const t = this.tareas.find(mismaTarea(id, tipo))
      if (!t || t.confirmada) return
      if (t.oculta) return this.quitar(id, tipo)
      t.confirmada = true
      this.guardar()
    },
    // Sale del panel; sigue mandando sobre el icono de su fila hasta que el server la confirme.
    ocultar(tipo) {
      this.tareas.forEach((t) => {
        if (t.type === tipo && LISTA_PARA_SALIR(t)) t.oculta = true
      })
      this.tareas = this.tareas.filter((t) => !sobra(t))
      this.guardar()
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
