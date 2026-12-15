import { createRouter, createWebHistory } from "vue-router";
import NProgress from "nprogress";
import "nprogress/nprogress.css";
import { useAuthStore } from "@/stores/authStore";
import { sinBeta } from "@/utils/beta";
import { OPCIONES_NUEVA_FACTURA } from "@/utils/billing/facturas";
import { OPCIONES_NUEVO_DOCUMENTO } from "@/utils/documents/quoteDefaults";
import { COTIZACION, VALORIZACION } from "@/utils/documents/tipos";
import { conPestanas, permisosDe, primeraPestana, rutaPermitida } from "@/utils/permissions";

const alPrimeroQuePuede = (nombre) => () => {
  const pestana = primeraPestana(router.getRoutes().find(r => r.name === nombre), permisosDe(useAuthStore().user));
  return pestana ? { name: pestana.name } : { name: "home" };
};

const routes = [
  {
    path: "/",
    redirect: "home",
    component: () => import("@/layouts/full-layout/Layout.vue"),
    children: [
      {
        name: "home",
        path: "home",
        meta: { libre: true },
        component: () => import("@/views/home/home.vue"),
      },
      {
        name: "certificates",
        path: "certificates",
        meta: { permiso: "certificados.ver" },
        component: () => import("@/views/certificates/Certificates.vue"),
      },
      conPestanas({
        name: "orders",
        path: "orders",
        redirect: alPrimeroQuePuede("orders"),
        component: () => import("@/views/orders/Orders.vue"),
        children: [
          {
            name: "orders-service",
            path: "servicios",
            meta: { permiso: "servicios.ver" },
            component: () => import("@/views/orders/components/services/TabOrdersService.vue"),
          },
          {
            name: "orders-rental",
            path: "alquileres",
            meta: { permiso: "alquileres.ver" },
            component: () => import("@/views/orders/components/rentals/TabOrdersRental.vue"),
          },
        ],
      }),
      {
        name: "clients",
        path: "clients",
        meta: { permiso: "clientes.ver" },
        component: () => import("@/views/clients/Clients.vue"),
      },
      
      conPestanas({
        name: "documents",
        path: "documentos",
        redirect: alPrimeroQuePuede("documents"),
        component: () => import("@/views/documents/Documents.vue"),
        // Cada hija es una pestaña de Documentos: `pestana` es su titulo e
        // icono, `nuevo` el boton de la cabecera para crear uno de ese tipo.
        // Con `nuevo.opciones` el boton abre un menu y la pestaña recibe la
        // elegida.
        children: [
          {
            name: "documents-quotes",
            path: "cotizaciones",
            meta: {
              permiso: "cotizaciones.ver",
              pestana: { texto: "Cotizaciones", icono: "mdi-calculator-variant-outline" },
              nuevo: {
                texto: "Nueva cotización", icono: "mdi-file-document-plus-outline", opciones: OPCIONES_NUEVO_DOCUMENTO,
                permiso: "cotizaciones.crear",
              },
            },
            props: { tipo: COTIZACION },
            component: () => import("@/views/documents/components/TabDocuments.vue"),
          },
          {
            name: "documents-valuations",
            path: "valorizaciones",
            meta: {
              permiso: "valorizaciones.ver",
              pestana: { texto: "Valorizaciones", icono: "mdi-receipt-text-outline" },
              nuevo: {
                texto: "Nueva valorización", icono: "mdi-file-document-plus-outline",
                opciones: OPCIONES_NUEVO_DOCUMENTO, permiso: "valorizaciones.crear",
              },
            },
            props: { tipo: VALORIZACION },
            component: () => import("@/views/documents/components/TabDocuments.vue"),
          },
        ],
      }),
      conPestanas({
        name: "billing",
        path: "facturacion",
        redirect: alPrimeroQuePuede("billing"),
        component: () => import("@/views/billing/Billing.vue"),
        children: [
          {
            name: "billing-dispatch-guides",
            path: "guias",
            meta: {
              permiso: "guias.ver",
              pestana: { texto: "Guías", icono: "mdi-truck-delivery-outline" },
              nuevo: { texto: "Nueva guía", icono: "mdi-file-document-plus-outline", permiso: "guias.emitir" },
            },
            component: () => import("@/views/billing/components/TabDispatchGuides.vue"),
          },
          {
            name: "billing-invoices",
            path: "facturas",
            meta: {
              permiso: "facturas.ver",
              pestana: { texto: "Facturas", icono: "mdi-file-document-multiple-outline" },
              nuevo: { texto: "Nueva factura", icono: "mdi-file-document-plus-outline", opciones: OPCIONES_NUEVA_FACTURA },
            },
            component: () => import("@/views/billing/components/TabInvoices.vue"),
          },
        ],
      }),
      {
        name: "labs",
        path: "labs",
        meta: { permiso: "laboratorios.ver" },
        component: () => import("@/views/labs/Labs.vue"),
      },
      {
        path: '/equipos',
        name: 'Equipos',
        meta: { permiso: "catalogo.ver" },
        component: () => import("@/views/equipments/Equipments.vue"),
      },
      {
        path: '/inventario',
        name: 'Inventario',
        meta: { permiso: "inventario.ver" },
        component: () => import("@/views/inventory/Inventory.vue"),
      },
      // ─── RUTAS DE ADMINISTRACIÓN INTEGRADAS ───
      {
        name: "Profile",
        path: "profile",
        meta: { libre: true },
        component: () => import("@/views/access/profile/profile.vue"),
      },
      {
        name: "Company",
        path: "company/:seccion?",
        meta: { permiso: "empresa.ver" },
        component: () => import("@/views/access/company/company.vue"),
      },
      {
        name: "Permissions",
        path: "permissions",
        component: () => import("@/views/access/permissions/Permissions.vue"),
        meta: { permiso: "roles.gestionar" },
      },
      {
        name: "Users",
        path: "users",
        component: () => import("@/views/access/users/Users.vue"),
        meta: { permiso: "usuarios.gestionar" },
      },
      {
        name: "Maintenance",
        path: "mantenimiento",
        component: () => import("@/views/access/maintenance/Maintenance.vue"),
        meta: { soloAdministrador: true },
      }
    ]
  },
  {
    path: "/",
    redirect: "login",
    component: () => import("@/layouts/blank-layout/Blanklayout.vue"),
    children: [
      {
        name: "Login",
        path: "login",
        meta: { libre: true },
        component: () => import("@/views/authentication/Login.vue"),
      },
      {
        name: "Error",
        path: "error",
        meta: { libre: true },
        component: () => import("@/views/authentication/Error.vue"),
      },
    ],
  },
  {
    path: "/:pathMatch(.*)*",
    meta: { libre: true },
    component: () => import("@/views/authentication/Error.vue"),
  }
];

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  scrollBehavior(to, from, savedPosition) {
    if (to.hash) {
      return { el: to.hash };
    } else if (savedPosition) {
      return savedPosition;
    }
    return { top: 0 };
  },
  routes: sinBeta(routes),
});

router.beforeResolve((to) => {
  if (to.name) {
    NProgress.start();
  }
  return true;
});

router.beforeEach((to) => {
  const authStore = useAuthStore();

  if (to.name === 'Login') return true;
  if (!authStore.status.loggedIn) return { name: 'Login' };
  // El back igual niega: esto evita abrir una pantalla que no se puede usar.
  return rutaPermitida(to.matched, permisosDe(authStore.user)) || { name: 'home' };
});

router.afterEach(() => {
  NProgress.done();
});

export default router;