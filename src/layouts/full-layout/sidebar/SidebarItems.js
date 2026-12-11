// Cada entrada se muestra si se puede abrir su ruta (`meta` de router.js).
export const MENU = [
    { icon: 'mdi-home', title: 'Inicio', to: '/home' },
    { icon: 'mdi-folder-table', title: 'Órdenes', to: '/orders' },
    { icon: 'mdi-certificate', title: 'Certificados', to: '/certificates' },
    { icon: 'mdi-factory', title: 'Laboratorios', to: '/labs' },
    { icon: 'mdi-account-group', title: 'Clientes', to: '/clients' },
    { icon: 'mdi-file-document-multiple-outline', title: 'Documentos', to: '/documentos' },
    { icon: 'mdi-receipt-text-check-outline', title: 'Facturación', to: '/facturacion' },
    { icon: 'mdi-clipboard-list-outline', title: 'Inventario', to: '/inventario' },
    { icon: 'mdi-toolbox', title: 'Equipos', to: '/equipos' },
]

export const ADMINISTRACION = [
    { icon: 'mdi-account-multiple', title: 'Usuarios', to: '/users' },
    { icon: 'mdi-shield-account', title: 'Permisos', to: '/permissions' },
    { icon: 'mdi-office-building-cog', title: 'Empresa', to: '/company' },
    { icon: 'mdi-tools', title: 'Mantenimiento', to: '/mantenimiento' },
]
