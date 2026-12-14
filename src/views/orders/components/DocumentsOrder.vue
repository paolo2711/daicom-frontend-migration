<template>
  <div class="d-flex flex-column ga-3">
    <pdf-drop-zone v-for="s in secciones" :key="s.tipo" class="seccion" :disabled="!s.enPdf || soloLectura"
                   :label="`Suelta el PDF de la ${s.nombre}`" @file="f => agregar(s.tipo, f)" @invalid="avisarSoloPdf">
      <div class="titulo-de-seccion">{{ s.plural }}</div>
      <div v-if="filas[s.tipo].length">
        <attachment-row v-for="f in filas[s.tipo]" :key="f.clave" :titulo="f.numero || 'S/N'" :detalle="f.detalle"
                        :pdf="f.pdf" :accion="soloLectura ? '' : f.accion" @quitar="f.quitar">
          <template v-if="f.archivo" #titulo>
            <input v-model="f.archivo.numero" class="numero" placeholder="N.°" aria-label="N.°">
          </template>
        </attachment-row>
      </div>
      <div v-if="soloLectura && !filas[s.tipo].length" class="text-caption text-medium-emphasis">Ninguna</div>
      <paginated-autocomplete v-if="!soloLectura && s.campo" v-model="buscadas[s.campo]" :fetch="buscadores[s.campo]"
                              :mapper="s.aOpcion" :cache="false"
                              :exclude-ids="filas[s.tipo].filter(f => f.id).map(f => f.id)" :return-object="false"
                              item-title="name" item-value="id" :disabled="!clienteId"
                              :label="clienteId ? `Vincular ${s.nombre}` : 'Elige primero el cliente'"
                              :no-data-text="s.sinResultados(tipo)" prepend-inner-icon="mdi-link-variant" v-bind="CAMPO"
                              @selected="d => vincular(s, d)">
        <template #item="{ item, props: opcion }">
          <v-list-item v-bind="opcion" :title="null">
            <v-list-item-title>
              <strong>{{ item.raw.name }}</strong><template v-if="item.raw.tipo"> · {{ item.raw.tipo }}</template>
            </v-list-item-title>
            <v-list-item-subtitle>{{ item.raw.detalle }}</v-list-item-subtitle>
          </v-list-item>
        </template>
        <template v-if="clienteId && (s.enPdf || puede(`${s.dominio}.crear`))" #append>
          <add-new-button icono="mdi-upload" :texto="`Subir ${s.nombre} hecha fuera`" @click="subirHechaFuera(s)" />
        </template>
      </paginated-autocomplete>
      <v-text-field v-else-if="!soloLectura" v-model="numeros[s.tipo]" label="N.° (opcional)" v-bind="CAMPO"
                    @keydown.enter="elegir(s.tipo)">
        <template #append>
          <add-new-button icono="mdi-upload" :texto="`Subir ${s.nombre}`" @click="elegir(s.tipo)" />
        </template>
      </v-text-field>
    </pdf-drop-zone>
    <quote-upload-dialog ref="subida" :tipo-de-documento="subiendoDe.documento"
                         @subida="d => vincular(subiendoDe, subiendoDe.aOpcion(d))" />
    <input ref="selector" type="file" accept="application/pdf" hidden @change="alElegirArchivo">
  </div>
</template>

<script setup>
import { computed, getCurrentInstance, nextTick, reactive, ref, watch } from 'vue'
import { usePermissions } from '@/composables/usePermissions'
import { useReadOnly } from '@/composables/useReadOnly'
import AddNewButton from '@/components/commonComponents/AddNewButton.vue'
import PaginatedAutocomplete from '@/components/commonComponents/PaginatedAutocomplete.vue'
import PdfDropZone from '@/components/commonComponents/PdfDropZone.vue'
import AttachmentRow from '@/components/shared/AttachmentRow.vue'
import OrderDataService from '@/services/orders/orderDataService'
import { ESTADOS } from '@/utils/billing/guias'
import { fechaCorta } from '@/utils/dates'
import { mensajeDeError } from '@/utils/errors'
import { CAMPO } from '@/utils/fields'
import { SUBIBLES, VINCULABLES, sinPendientes } from '@/utils/orders/documentos'
import { avisarSoloPdf } from '@/utils/pdf'
import QuoteUploadDialog from '@/views/documents/components/templates/QuoteUploadDialog.vue'

// Los documentos de una orden. Lo que se vincula, se sube o se quita queda en `pendientes` (sinPendientes) hasta
// que se guarda la orden.
const props = defineProps({
  orden: { type: Object, default: null },
  alquiler: { type: Boolean, default: false },
  clienteId: { type: Number, default: null },
})
const pendientes = defineModel('pendientes', { type: Object, default: sinPendientes })
const soloLectura = useReadOnly()
const { puede } = usePermissions()

const { appContext } = getCurrentInstance()
const $swal = appContext.config.globalProperties.$swal

const guardados = ref([])
const buscadas = reactive(Object.fromEntries(VINCULABLES.map(v => [v.campo, null])))
const subida = ref(null)
const subiendoDe = ref(VINCULABLES[0])
// Por tipo, el N.° que se escribe antes de elegir el PDF.
const numeros = reactive({})
const selector = ref(null)
const destino = ref(null)

const tipo = computed(() => (props.alquiler ? 'alquiler' : 'servicio'))
const secciones = computed(() => [...VINCULABLES.filter(v => puede(`${v.dominio}.ver`)),
  ...SUBIBLES.filter(t => props.alquiler || !t.alquiler)])
const buscadores = Object.fromEntries(VINCULABLES.map(v => [v.campo, (page, size, query) =>
  v.buscar({ cliente: props.clienteId, kind: tipo.value, query, page, size })]))

const conPdf = (numero, pdf, ...detalles) =>
  ({ numero, pdf, detalle: [...detalles, !pdf && 'sin PDF'].filter(Boolean).join(' · ') })

// Uno guardado: el vinculado del sistema lleva `id`, el subido en PDF no.
function deLaOrden (d) {
  const fila = { clave: d.id, accion: d.documento || d.guia ? 'desvincular' : 'eliminar',
                 quitar: () => pendientes.value.quitar_documentos.push(d.id) }
  if (d.documento) return { ...fila, id: d.documento, ...conPdf(d.documento_data.numero, d.documento_data.pdf) }
  if (d.guia) return { ...fila, id: d.guia, ...conPdf(d.guia_data.numero, d.guia_data.pdf, ESTADOS[d.guia_data.estado].texto) }
  return { ...fila, numero: d.numero, pdf: d.pdf, detalle: fechaCorta(d.created_at) }
}

const sacar = (campo, quien) => { pendientes.value[campo] = pendientes.value[campo].filter(p => p !== quien) }
const sinGuardar = { detalle: 'sin guardar', accion: 'sacar' }

// Por tipo, lo guardado que no se quita y lo que espera a que se guarde la orden.
const filas = computed(() => {
  const quitados = new Set(pendientes.value.quitar_documentos)
  const porTipo = Object.fromEntries([...VINCULABLES, ...SUBIBLES].map(s => [s.tipo, []]))
  for (const d of guardados.value) {
    if (porTipo[d.tipo] && !quitados.has(d.id)) porTipo[d.tipo].push(deLaOrden(d))
  }
  for (const v of VINCULABLES) {
    porTipo[v.tipo].push(...pendientes.value[v.campo].map(d => ({
      ...d, ...sinGuardar, clave: `p-${d.id}`, quitar: () => sacar(v.campo, d),
    })))
  }
  for (const a of pendientes.value.archivos) {
    porTipo[a.destino].push({ ...sinGuardar, clave: a, archivo: a, numero: a.numero, pdf: a.archivo,
                              quitar: () => sacar('archivos', a) })
  }
  return porTipo
})

watch(() => props.orden?.id, async (id) => {
  guardados.value = []
  if (!id) return
  try {
    guardados.value = (await OrderDataService.listDocuments(id)).data
  } catch (error) {
    $swal.fire('No se cargaron los documentos', mensajeDeError(error, 'Intenta de nuevo.'), 'error')
  }
}, { immediate: true })

async function subirHechaFuera(vinculable) {
  if (vinculable.enPdf) return elegir(vinculable.tipo)
  subiendoDe.value = vinculable
  await nextTick()
  subida.value.open({ cliente: props.clienteId, tipoInicial: tipo.value })
}

function vincular(vinculable, documento) {
  if (!documento) return
  nextTick(() => { buscadas[vinculable.campo] = null })
  pendientes.value[vinculable.campo].push({ id: documento.id, numero: documento.name, pdf: documento.pdf })
}

function elegir(tipoDeDocumento) {
  destino.value = tipoDeDocumento
  selector.value.value = ''
  selector.value.click()
}

function alElegirArchivo(evento) {
  const archivo = evento.target.files?.[0]
  if (archivo) agregar(destino.value, archivo)
}

function agregar(tipoDeDocumento, archivo) {
  pendientes.value.archivos.push({ destino: tipoDeDocumento, numero: numeros[tipoDeDocumento] || '', archivo })
  numeros[tipoDeDocumento] = ''
}
</script>

<style scoped>
.numero {
  width: 9rem;
  height: 1.75rem;
  padding: 0 .5rem;
  border: 1px solid rgba(var(--v-theme-on-surface), .38);
  border-radius: .375rem;
  color: inherit;
  font: inherit;
  outline: none;
}
.numero:focus { border-color: rgb(var(--v-theme-primary)); }
</style>
