import { defineStore } from 'pinia'
import { TIPOS_DE_FILA, bloquesDe, cuentasDe, enCurso, enElPanel, enTanda, hecha, hechasFueraDeCorrida, porRevisar, terminada } from '@/utils/uploadTasks'

const CLAVE = 'daicom_uploads'
const FIN_DE_SUBIDA = ['success', 'warning']

const mismaTarea = (id, tipo) => (t) => String(t.id) === String(id) && t.type === tipo

// Hasta que llega la fila del server, la tarea que recien termino manda sobre su icono (useUploadState).
// `terminadaEn` dice si una carga de la tabla pudo haberla visto.
function marcarSinConfirmar(cambios, anterior) {
  const terminaAhora = FIN_DE_SUBIDA.includes(cambios.status) && !FIN_DE_SUBIDA.includes(anterior?.status)
  return terminaAhora ? { ...cambios, confirmada: false, terminadaEn: Date.now() } : cambios
}

// `tanda` separa la tanda que corre de lo hecho antes: la que arranca con otra corriendo entra a la de esa.
// `hechaEn` separa lo de hoy de lo de otro dia.
function sellar(tarea, anterior, tareas) {
  const ahora = Date.now()
  const enMarcha = () => tareas.find((t) => t.type === tarea.type && enTanda(t) && t !== anterior)?.tanda
  return {
    ...tarea,
    ...(enTanda(tarea) && !(anterior && enTanda(anterior)) && { tanda: enMarcha() || ahora }),
    ...(hecha(tarea) && !(anterior && hecha(anterior)) && { hechaEn: ahora }),
  }
}

const deHoy = (ms) => !!ms && new Date(ms).toDateString() === new Date().toDateString()
// Lo hecho otro dia ya esta en su fila; lo pendiente y lo fallido siguen.
const vigente = (t) => !hecha(t) || deHoy(t.hechaEn)
// Fuera del panel, una tarea solo sirve mientras mande sobre el icono de su fila.
const sobra = (t) => t.oculta && (t.confirmada || !TIPOS_DE_FILA.includes(t.type))

// Las tareas del panel de subidas. Viven en localStorage; tras recargar, lo que no se ve ni corre sobra: la tabla ya vino al dia.
export const useUploadStore = defineStore('uploads', {
  state: () => ({
    tareas: (JSON.parse(localStorage.getItem(CLAVE)) || []).filter((t) => (enElPanel(t) || enCurso(t)) && vigente(t)),
  }),

  getters: {
    tarea: (state) => (tipo, id) => state.tareas.find(mismaTarea(id, tipo)),
    delPanel: (state) => state.tareas.filter((t) => enElPanel(t) && vigente(t)),
    bloques() {
      return bloquesDe(this.delPanel)
    },
    cuentas() {
      return cuentasDe(this.delPanel)
    },
    porRevisar() {
      return this.delPanel.filter(porRevisar)
    },
  },

  actions: {
    agregar(tarea) {
      this.tareas.push(sellar(marcarSinConfirmar(tarea, null), null, this.tareas))
      this.guardar()
    },
    actualizar(id, tipo, cambios) {
      const i = this.tareas.findIndex(mismaTarea(id, tipo))
      if (i === -1) return
      const anterior = this.tareas[i]
      const vuelve = anterior.oculta && cambios.status && !terminada(cambios) ? { oculta: false } : {}
      this.tareas[i] = sellar({ ...anterior, ...marcarSinConfirmar(cambios, anterior), ...vuelve }, anterior, this.tareas)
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
    // Quita la linea de lo hecho de un tipo, o todas sin tipo. Cada tarea sigue mandando sobre su icono hasta que el server la confirme.
    ocultarHechas(tipo) {
      const panel = this.delPanel
      const tipos = tipo ? [tipo] : [...new Set(panel.map((t) => t.type))]
      tipos.forEach((t) => hechasFueraDeCorrida(panel, t).forEach((tarea) => { tarea.oculta = true }))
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
