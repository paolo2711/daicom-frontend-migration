import { DEUDA } from '@/utils/orders/estado'

// La factura como la usan las pantallas, con un valor por defecto en cada campo.
export default {
  getMap(element) {
    if (!element) return null;

    return {
      id: element.id,
      serie: element.serie || '',
      correlativo: element.correlativo ?? null,
      cliente_id: element.cliente_id ?? null,
      codigo_de_detraccion: element.codigo_de_detraccion || '',
      invoice_number: element.invoice_number || null,
      invoice_date: element.invoice_date || null,
      amount: element.amount != null ? Number(element.amount) : 0,
      currency: element.currency || 'PEN',
      exchange_rate: element.exchange_rate != null ? Number(element.exchange_rate) : null,
      pdf_url: element.pdf_url || null,
      nombre_pdf: element.nombre_pdf || 'Factura.pdf',

      // ─── TIPO Y NATURALEZA ───
      order_type: element.order_type ?? null, // null = limbo (sin vincular)
      es_fiscal: element.es_fiscal ?? true,   // false = factura interna disfrazada

      // ─── DETRACCIÓN (a nivel factura) ───
      detraccion_applies: element.detraccion_applies || false,
      detraccion_amount: element.detraccion_amount != null ? Number(element.detraccion_amount) : 0,
      // Quien la deposita: el cliente (con o sin su constancia) o DAICOM, si el cliente pago el total.
      estado_de_la_detraccion: element.estado_de_la_detraccion || '',
      detraccion_en_soles: element.detraccion_en_soles != null ? Number(element.detraccion_en_soles) : null,
      autodetraccion: element.autodetraccion || null,

      // ─── CRÉDITO: no se cobra hasta due_date ───
      es_credito: element.es_credito || false,
      due_date: element.due_date || null,

      // ─── ESTADO DEL COBRO ───
      estado: element.estado ?? DEUDA,

      // ─── CEREBRO FINANCIERO DE LA FACTURA ───
      // Lo que pago el cliente a DAICOM; la detraccion que deposito en el Banco de la Nacion va aparte.
      abonado: Number(element.abonado) || 0,
      detraccion_con_constancia: Number(element.detraccion_con_constancia) || 0,
      detraccion_cubierta: Number(element.detraccion_cubierta) || 0,
      saldo_pendiente: element.saldo_pendiente != null ? Number(element.saldo_pendiente) : 0,
      ajuste: Number(element.ajuste) || 0,
      tolerancia_de_cobro: Number(element.tolerancia_de_cobro) || 0,
      total_vigente: Number(element.total_vigente) || 0,
      // Lo que el cliente le tiene que pagar a DAICOM, sin la detraccion.
      a_abonar: Number(element.a_abonar) || 0,
      detraccion_sin_constancia: Number(element.detraccion_sin_constancia) || 0,
      detraccion_sin_depositar: Number(element.detraccion_sin_depositar) || 0,
      vence_el: element.vence_el || null,
      dias_de_atraso: element.dias_de_atraso ?? null,

      // ─── ÓRDENES VINCULADAS ───
      ordenes_vinculadas: element.ordenes_vinculadas || [],
      cliente: element.cliente || null,

      // Lo de SUNAT: en blanco la subida y la interna, salvo que se anulen.
      estado_sunat: element.estado_sunat || '',
      xml: element.xml || null,
      cdr: element.cdr || null,
      respuesta: element.respuesta || {},
      origen: element.origen || '',
      anulable: element.anulable || false,
      se_anula_en_la_app: element.se_anula_en_la_app || false,
      se_puede_anular: element.se_puede_anular || false,
      se_edita: element.se_edita || false,
      se_elimina: element.se_elimina || false,
      baja_en_proceso: element.baja_en_proceso || false,
      reintentar_hasta: element.reintentar_hasta || null,
      se_reintenta: element.se_reintenta || false,
      // Sus notas de credito y lo que bajaron.
      notas: element.notas || [],
      rebajado: element.rebajado != null ? Number(element.rebajado) : 0,
      lleva_nota: element.lleva_nota || false,
      schema_version: element.schema_version,

      // ─── HISTORIAL DE ABONOS (para DialogInvoicePayments cuando se abre desde el panel) ───
      payments: element.payments || [],
      cantidad_de_abonos: element.cantidad_de_abonos ?? (element.payments || []).length,

      created_at: element.created_at || null,
    };
  },
};