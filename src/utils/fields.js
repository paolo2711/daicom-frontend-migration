// Como se ven los campos de las pantallas de trabajo (paneles de WorkspaceLayout): los mismos en todas.
export const CAMPO = { density: 'compact', variant: 'outlined', rounded: 'lg', hideDetails: true }

// Los de un formulario que valida al guardar: el mensaje aparece debajo cuando hay uno.
export const CAMPO_DE_FORMULARIO = { density: 'compact', variant: 'outlined', hideDetails: 'auto' }

// El ancho de un campo en el panel de apoyo: toda la fila en la columna angosta (`apilado`); `md` en la franja.
export const anchoEnPanel = (apilado, md) => (apilado ? { cols: 12 } : { cols: 12, md })
