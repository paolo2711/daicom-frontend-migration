// Las fechas se muestran solo con estas funciones, y todas igual: 05/10/2026.
// El servidor las manda crudas ('2026-10-05', o '2026-10-05 14:30' si llevan
// hora, ya en hora de Lima) y asi se guardan, ordenan y comparan.

// 'YYYY-MM-DD' es una fecha sin hora. `new Date('2026-09-10')` la interpreta
// como medianoche UTC y en Perú se muestra el día anterior, así que se arma en
// hora local antes de formatear.
function aFechaLocal(iso) {
  const [anio, mes, dia] = String(iso).slice(0, 10).split('-').map(Number)
  if (!anio || !mes || !dia) return null
  return new Date(anio, mes - 1, dia)
}

const dosCifras = (n) => String(n).padStart(2, '0')

export function fechaCorta(valor) {
  const fecha = valor ? aFechaLocal(valor) : null
  return fecha ? `${dosCifras(fecha.getDate())}/${dosCifras(fecha.getMonth() + 1)}/${fecha.getFullYear()}` : ''
}

// '14:30' de '2026-10-05 14:30' o '2026-10-05T14:30:00'. Se lee del texto, sin
// pasar por Date, para no moverla de zona horaria.
export function horaCorta(valor) {
  return String(valor || '').match(/[ T](\d{2}:\d{2})/)?.[1] || ''
}

export function fechaHora(valor) {
  return [fechaCorta(valor), horaCorta(valor)].filter(Boolean).join(' ')
}

// 'ahora', '5 min', '3 h', 'ayer', '12 d'; desde un mes, la fecha.
export function tiempoRelativo(valor) {
  const s = Math.floor((Date.now() - new Date(valor).getTime()) / 1000)
  if (s < 60) return 'ahora'
  const m = Math.floor(s / 60); if (m < 60) return `${m} min`
  const h = Math.floor(m / 60); if (h < 24) return `${h} h`
  const d = Math.floor(h / 24); if (d === 1) return 'ayer'
  if (d < 30) return `${d} d`
  return fechaCorta(valor)
}

// Un Date como 'YYYY-MM-DD', en hora local. toISOString() da el dia de UTC, que
// desde las 19:00 de Lima ya es el siguiente.
export function fechaISO(fecha) {
  return `${fecha.getFullYear()}-${dosCifras(fecha.getMonth() + 1)}-${dosCifras(fecha.getDate())}`
}

export const hoyISO = () => fechaISO(new Date())

export const mesISO = (anio, numero) => `${anio}-${dosCifras(numero)}`

export const mesDeHoy = () => hoyISO().slice(0, 7)

// El nombre de un mes 'YYYY-MM', del navegador en castellano: 'Nov' con `short`, 'Noviembre' con `long`.
export function nombreDelMes(mes, largo = 'short') {
  const [anio, numero] = mes.split('-').map(Number)
  return new Date(anio, numero - 1, 1).toLocaleString('es-PE', { month: largo }).replace('.', '')
}

// 'noviembre de 2026', 'enero a marzo de 2026' o 'noviembre de 2025 a febrero de 2026'.
export function nombreDelPeriodo(desde, hasta) {
  const [de, a] = [desde, hasta].map(mes => nombreDelMes(mes, 'long').toLocaleLowerCase('es-PE'))
  const [anioDe, anioA] = [desde, hasta].map(mes => mes.slice(0, 4))
  if (desde === hasta) return `${de} de ${anioDe}`
  if (anioDe === anioA) return `${de} a ${a} de ${anioA}`
  return `${de} de ${anioDe} a ${a} de ${anioA}`
}

// Cuántos meses van de 'YYYY-MM' a 'YYYY-MM', los dos incluidos.
export function mesesEntre(desde, hasta) {
  const [anioDe, mesDe, anioA, mesA] = [...desde.split('-'), ...hasta.split('-')].map(Number)
  return (anioA - anioDe) * 12 + mesA - mesDe + 1
}

// Un Date como 'YYYY-MM-DD HH:mm', en hora local.
export const fechaHoraISO = (fecha) =>
  `${fechaISO(fecha)} ${dosCifras(fecha.getHours())}:${dosCifras(fecha.getMinutes())}`
