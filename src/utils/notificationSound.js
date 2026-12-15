import { LOTE_MS } from '@/stores/eventToastStore'

// La campana suena una vez por lote, como el toast que lo agrupa: calla hasta LOTE_MS sin avisos.
// Con https suena una sola pestaña, la que toma el candado; por http el navegador no lo da.
const CANDADO = 'daicom-campana'

let audio = null
let ultimoAviso = 0
let enLote = false

function gota () {
  const Contexto = window.AudioContext || window.webkitAudioContext
  if (!Contexto) return
  audio = audio || new Contexto()
  if (audio.state === 'suspended') audio.resume().catch(() => {})
  const t = audio.currentTime + 0.01
  const tono = audio.createOscillator()
  const volumen = audio.createGain()
  tono.type = 'sine'
  tono.frequency.setValueAtTime(600, t)
  tono.frequency.exponentialRampToValueAtTime(1200, t + 0.04)
  volumen.gain.setValueAtTime(0.0001, t)
  volumen.gain.exponentialRampToValueAtTime(0.1, t + 0.006)
  volumen.gain.exponentialRampToValueAtTime(0.0001, t + 0.18)
  tono.connect(volumen)
  volumen.connect(audio.destination)
  tono.start(t)
  tono.stop(t + 0.2)
}

const finDelLote = () => new Promise((resolve) => {
  const revisar = () => {
    const falta = ultimoAviso + LOTE_MS - Date.now()
    if (falta > 0) setTimeout(revisar, falta)
    else resolve()
  }
  revisar()
})

// Una pestaña en la que nunca se hizo clic no puede sonar: le deja el candado a otra.
export function sonarCampana () {
  ultimoAviso = Date.now()
  if (enLote || (navigator.userActivation && !navigator.userActivation.hasBeenActive)) return
  enLote = true
  const sonarYCallar = () => { gota(); return finDelLote() }
  const lote = navigator.locks
    ? navigator.locks.request(CANDADO, { ifAvailable: true }, (candado) => (candado ? sonarYCallar() : finDelLote()))
    : sonarYCallar()
  lote.finally(() => { enLote = false })
}
