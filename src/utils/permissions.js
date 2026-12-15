// Cada pantalla declara en su ruta `permiso` (un codigo de `apps/roles/catalogo.py`, o varios: alcanza uno),
// `soloAdministrador` o `libre`. La que no declara nada no abre.
export const permisosDe = (user) => {
  const codigos = new Set(user?.codigos || [])
  return { esAdmin: Boolean(user?.es_admin), puede: (...pedidos) => pedidos.some(c => codigos.has(c)) }
}

export function rutaPermitida(matched, { puede, esAdmin }) {
  const meta = matched.at(-1)?.meta
  if (!meta) return false
  if (meta.libre) return true
  if (meta.soloAdministrador) return esAdmin
  return Boolean(meta.permiso) && puede(...[].concat(meta.permiso))
}

// Una pantalla de pestañas abre si abre alguna; su enlace lleva a la primera que puede.
export function conPestanas(ruta) {
  const permiso = ruta.children.flatMap(hija => [].concat(hija.meta.permiso))
  return { ...ruta, meta: { ...ruta.meta, permiso } }
}

export const primeraPestana = (ruta, permisos) =>
  ruta.children.find(hija => rutaPermitida([hija], permisos))
