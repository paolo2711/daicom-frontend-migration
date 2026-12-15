import axios from "axios";
import authHeader from "@/services/auth-header";
import { archivoDe } from "@/utils/files";

class BillingDataService {
  listDispatchGuides(params) {
    return axios.get("billing/dispatch-guides/", { params, headers: authHeader() });
  }
  getDispatchGuide(id) {
    return axios.get(`billing/dispatch-guides/${id}/`, { headers: authHeader() });
  }
  // Lo que el formulario abre lleno, desde las ordenes marcadas o en blanco, con los motivos de SUNAT.
  newDispatchGuide(ordenIds = []) {
    const params = ordenIds.length ? { ordenes: ordenIds.join(',') } : {};
    return axios.get("billing/dispatch-guides/nueva/", { params, headers: authHeader() });
  }
  // El PDF sin emitirla: no toma numero ni la manda a SUNAT.
  previewDispatchGuide(data) {
    const opciones = { headers: authHeader(), responseType: "blob" };
    return archivoDe(axios.post("billing/dispatch-guides/vista-previa/", data, opciones));
  }
  // `ya_en_sol`: si la baja ya se dio en SOL; si no, queda pendiente en Inicio.
  cancelDispatchGuide(id, { motivo, ya_en_sol }) {
    return axios.patch(`billing/dispatch-guides/${id}/anular/`, { motivo, ya_en_sol }, { headers: authHeader() });
  }
  confirmBajaEnSol(id) {
    return axios.patch(`billing/dispatch-guides/${id}/baja-en-sol/`, {}, { headers: authHeader() });
  }
  retryDispatchGuide(id) {
    return axios.post(`billing/dispatch-guides/${id}/reintentar/`, {}, { headers: authHeader() });
  }
  consultDispatchGuide(id) {
    return axios.post(`billing/dispatch-guides/${id}/consultar/`, {}, { headers: authHeader() });
  }
  createDispatchGuide(data) {
    return axios.post("billing/dispatch-guides/", data, { headers: authHeader() });
  }
  listUbigeos(q) {
    return axios.get("billing/ubigeos/", { params: { q }, headers: authHeader() });
  }

  // Facturas subidas y sus abonos. `filtros`: orden, currency, estado, detraccion, tipo, q, page.
  // El formulario de emision lleno desde las ordenes, y su cuenta.
  newInvoice(ordenIds = []) {
    return axios.get("billing/invoices/nueva/", {
      params: ordenIds.length ? { ordenes: ordenIds.join(',') } : {}, headers: authHeader(),
    });
  }
  // La detraccion de una factura subida, antes de guardarla.
  uploadDetraccion(data) {
    return axios.post("billing/invoices/detraccion/", data, { headers: authHeader() });
  }
  invoiceAmounts(datos, orderType) {
    return axios.post("billing/invoices/montos/", { datos, order_type: orderType }, { headers: authHeader() });
  }
  // La nota de credito de una factura.
  newCreditNote(facturaId) {
    return axios.get(`billing/invoices/${facturaId}/nota/nueva/`, { headers: authHeader() });
  }
  creditNoteAmounts(facturaId, datos) {
    return axios.post(`billing/invoices/${facturaId}/nota/montos/`, { datos }, { headers: authHeader() });
  }
  previewCreditNote(facturaId, datos) {
    const opciones = { headers: authHeader(), responseType: "blob" };
    return archivoDe(axios.post(`billing/invoices/${facturaId}/nota/vista-previa/`, { datos }, opciones));
  }
  emitCreditNote(facturaId, datos) {
    return axios.post(`billing/invoices/${facturaId}/nota/`, { datos }, { headers: authHeader() });
  }
  previewInvoice(datos) {
    const opciones = { headers: authHeader(), responseType: "blob" };
    return archivoDe(axios.post("billing/invoices/vista-previa/", datos, opciones));
  }
  getInvoiceInfo(id) {
    return axios.get(`billing/invoices/${id}/info/`, { headers: authHeader() });
  }
  cancelInvoice(id, motivo) {
    return axios.post(`billing/invoices/${id}/anular/`, { motivo }, { headers: authHeader() });
  }
  retryInvoice(id) {
    return axios.post(`billing/invoices/${id}/reintentar/`, {}, { headers: authHeader() });
  }
  consultInvoice(id) {
    return axios.post(`billing/invoices/${id}/consultar/`, {}, { headers: authHeader() });
  }
  // La subida de KeyFacil en la consulta de validez de SUNAT.
  validateUploadedInvoice(id) {
    return axios.post(`billing/invoices/${id}/validar/`, {}, { headers: authHeader() });
  }
  retryCreditNote(id) {
    return axios.post(`billing/notas/${id}/reintentar/`, {}, { headers: authHeader() });
  }
  emitInvoice(datos) {
    return axios.post("billing/invoices/emitir/", datos, { headers: authHeader() });
  }
  // `desde` y `hasta` en AAAA-MM; sin `cliente`, de todos.
  exportInvoices({ desde, hasta, cliente, estados }) {
    const params = { desde, hasta, cliente: cliente ?? undefined, estados: estados.join(",") };
    const opciones = { params, headers: authHeader(), responseType: "blob" };
    return archivoDe(axios.get("billing/invoices/excel/", opciones));
  }
  listInvoices(filtros = {}) {
    return axios.get("billing/invoices/", { params: filtros, headers: authHeader() });
  }
  createInvoice(data) {
    return axios.post("billing/invoices/create/", data, { headers: authHeader() });
  }
  updateInvoice(invoiceId, data) {
    return axios.patch(`billing/invoices/${invoiceId}/`, data, { headers: authHeader() });
  }
  deleteInvoice(invoiceId) {
    return axios.post(`billing/invoices/${invoiceId}/eliminar/`, {}, { headers: authHeader() });
  }
  unlinkInvoice(invoiceId, orderId) {
    return axios.post(`billing/invoices/${invoiceId}/unlink/`, { order_id: orderId }, { headers: authHeader() });
  }
  linkInvoice(invoiceId, ordenes) {
    return axios.post(`billing/invoices/${invoiceId}/link/`, { ordenes }, { headers: authHeader() });
  }
  // Lo que la pantalla Subir de KeyFacil necesita para abrir: los codigos de detraccion.
  newUpload() {
    return axios.get("billing/invoices/subir/nueva/", { headers: authHeader() });
  }
  // Las constancias de detraccion de SUNAT, con su factura; no guarda nada.
  readConstancias(data) {
    return axios.post("billing/invoices/constancias/", data, { headers: authHeader() });
  }
  extractInvoiceData(data) {
    return axios.post("billing/invoices/extract/", data, { headers: authHeader() });
  }
  // El PDF que reemplaza el de una factura subida, leido sin compararlo con ella.
  extractReplacementPdf(invoiceId, data) {
    return axios.post(`billing/invoices/${invoiceId}/extract/`, data, { headers: authHeader() });
  }
  listInvoicePayments(invoiceId) {
    return axios.get(`billing/invoices/${invoiceId}/payments/`, { headers: authHeader() });
  }
  createInvoicePayment(invoiceId, data) {
    return axios.post(`billing/invoices/${invoiceId}/payments/`, data, { headers: authHeader() });
  }
  updatePayment(id, data) {
    return axios.patch(`billing/payments/${id}/`, data, { headers: authHeader() });
  }
  deletePayment(id) {
    return axios.delete(`billing/payments/${id}/`, { headers: authHeader() });
  }
  // Registra o corrige la autodetraccion; responde la fila de la factura.
  saveAutodetraccion(invoiceId, data) {
    return axios.put(`billing/invoices/${invoiceId}/autodetraccion/`, data, { headers: authHeader() });
  }
  deleteAutodetraccion(invoiceId) {
    return axios.delete(`billing/invoices/${invoiceId}/autodetraccion/`, { headers: authHeader() });
  }
}

export default new BillingDataService();
