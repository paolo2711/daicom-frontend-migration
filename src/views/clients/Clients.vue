<template>
  <v-container fluid>
    <v-row>
      <v-col cols="12">
        <div class="d-flex align-center mb-2 flex-wrap ga-4">
          <div class="d-flex align-center">
            <v-icon size="large" color="primary" class="mr-3">mdi-account-group</v-icon>
            <h2 class="text-h5 font-weight-bold mb-0">Gestión de Clientes</h2>
          </div>

          <v-spacer></v-spacer>

          <div v-if="puede('clientes.crear')" class="d-flex align-center flex-wrap ga-3">
            <div style="min-width: 340px;">
              <div class="d-flex align-center">
                <v-text-field
                  v-model="documentoBuscar"
                  label="Agregar cliente por RUC / DNI"
                  placeholder="Ej: 20558088649"
                  density="compact"
                  variant="outlined"
                  hide-details
                  style="width: 300px;"
                  prepend-inner-icon="mdi-fingerprint"
                  @keyup.enter="onBuscarReniec"
                />
                <v-btn color="primary" variant="flat" class="ml-2" @click="onBuscarReniec" :loading="loadingExternal || loadingResolve">
                  <v-icon start size="small">mdi-magnify</v-icon> Agregar
                </v-btn>
              </div>
              <div class="text-caption text-medium-emphasis mt-1" style="max-width: 340px; line-height: 1.2;">
                Recomendado: valida contra SUNAT/RENIEC y crea o actualiza el cliente automáticamente.
              </div>
            </div>

            <v-btn variant="tonal" prepend-icon="mdi-pencil-plus-outline" @click="listaDeClientes?.openAddDialog()">
              CARGA MANUAL
            </v-btn>
          </div>
        </div>

        <list-clients ref="listaDeClientes" />
      </v-col>
    </v-row>
  </v-container>
</template>

<script setup>
import { ref } from 'vue'
import ListClients from '@/views/clients/components/ListClients.vue'
import { useClientLookup } from '@/composables/useClientLookup'
import { usePermissions } from '@/composables/usePermissions'

const { puede } = usePermissions()
const listaDeClientes = ref(null)

const documentoBuscar = ref('')
const { loadingExternal, loadingResolve, buscarYResolver } = useClientLookup()

const onBuscarReniec = async () => {
  const doc = documentoBuscar.value.trim()
  if (!doc) return

  const clienteResuelto = await buscarYResolver(doc)
  if (!clienteResuelto) return

  documentoBuscar.value = ''
  listaDeClientes.value?.retrieveAllClients()
}
</script>