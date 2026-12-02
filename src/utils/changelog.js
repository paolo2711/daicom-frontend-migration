import { CHANGELOG } from '@/data/changelog'

// En este orden se muestran: primero lo que suma, despues lo que cambio, al final lo que estaba roto.
const SECCIONES = [
  { tipo: 'nuevo',   rotulo: 'NUEVO',    icono: 'mdi-plus-circle-outline', color: 'success' },
  { tipo: 'cambio',  rotulo: 'CAMBIOS',  icono: 'mdi-tune',                color: 'primary' },
  { tipo: 'arreglo', rotulo: 'ARREGLOS', icono: 'mdi-wrench-outline',      color: 'warning' },
]
const NO_SON_SECCION = ['version', 'fecha']

function armarSecciones (porTipo) {
  const secciones = SECCIONES
    .filter(s => porTipo[s.tipo]?.length)
    .map(s => ({ ...s, items: porTipo[s.tipo] }))
  // Un tipo mal escrito cae al final con su rotulo, en vez de perderse en silencio.
  for (const [tipo, items] of Object.entries(porTipo)) {
    if (SECCIONES.some(s => s.tipo === tipo) || !items.length) continue
    secciones.push({ tipo, rotulo: `SIN CLASIFICAR (${tipo})`, icono: 'mdi-help-circle-outline', color: 'error', items })
  }
  return secciones
}

// Una version con sus parches (3.7.1.0 a 3.7.1.5), de la mas nueva a la mas vieja. La etiqueta y la fecha son
// las de su ultimo despliegue: changelog.js viene ordenado de mas nuevo a mas viejo.
function agrupar (entradas) {
  const grupos = []
  for (const entrada of entradas) {
    const clave = entrada.version.split('.').slice(0, 3).join('.')
    let grupo = grupos[grupos.length - 1]
    if (grupo?.clave !== clave) {
      grupo = { clave, etiqueta: entrada.version, fecha: entrada.fecha, porTipo: {} }
      grupos.push(grupo)
    }
    for (const [tipo, items] of Object.entries(entrada)) {
      if (!NO_SON_SECCION.includes(tipo)) grupo.porTipo[tipo] = [...(grupo.porTipo[tipo] ?? []), ...items]
    }
  }
  return grupos.map(({ porTipo, ...g }) => ({ ...g, secciones: armarSecciones(porTipo) }))
}

export const VERSIONES = agrupar(CHANGELOG)
