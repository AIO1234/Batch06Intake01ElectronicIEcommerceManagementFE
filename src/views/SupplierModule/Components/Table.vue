<template>
  <div>
    <v-data-table
      :headers="headers"
      :items="suppliers"
      item-value="id"
      density="comfortable"
      hover
      class="elevation-0"
    >
      <template #item.supplierCode="{ item }">
        <span class="font-weight-bold text-primary">{{ item.supplierCode }}</span>
      </template>

      <template #item.name="{ item }">
        <div class="font-weight-medium">{{ item.name }}</div>
        <div class="text-caption text-medium-emphasis">{{ item.address }}</div>
      </template>

      <template #item.contactPerson="{ item }">
        <div class="font-weight-medium">{{ item.contactPerson }}</div>
        <div class="text-caption text-medium-emphasis">{{ item.email }}</div>
      </template>

      <template #item.poCount="{ item }">
        <v-chip size="small" color="info" variant="tonal" @click="openHistory(item)">
          {{ getSupplierPOs(item.id).length }} PO(s)
        </v-chip>
      </template>

      <template #item.status="{ item }">
        <v-chip
          size="small"
          :color="item.status === 'Active' ? 'success' : 'warning'"
          variant="tonal"
          class="font-weight-medium"
        >
          {{ item.status }}
        </v-chip>
      </template>

      <template #item.actions="{ item }">
        <div class="d-flex align-center justify-end ga-1">
          <v-btn
            icon="mdi-history"
            size="small"
            variant="text"
            color="info"
            title="View PO History"
            @click="openHistory(item)"
          />
          <v-btn
            icon="mdi-pencil-outline"
            size="small"
            variant="text"
            color="primary"
            title="Edit Supplier"
            @click="$emit('edit', item)"
          />
          <v-btn
            icon="mdi-delete-outline"
            size="small"
            variant="text"
            color="error"
            title="Delete Supplier"
            @click="confirmDelete(item)"
          />
        </div>
      </template>

      <template #no-data>
        <div class="text-center pa-8 text-medium-emphasis">
          <v-icon icon="mdi-truck-outline" size="40" class="mb-2" />
          <div>No suppliers match your current filters.</div>
        </div>
      </template>
    </v-data-table>

    <!-- Supplier Purchase Order History Dialog -->
    <v-dialog v-model="historyDialog" max-width="640">
      <v-card v-if="historySupplier" rounded="lg">
        <v-card-title class="d-flex align-center justify-space-between pa-4 border-b">
          <div>
            <div class="text-subtitle-1 font-weight-bold">
              PO History — {{ historySupplier.name }}
            </div>
            <div class="text-caption text-medium-emphasis">
              {{ historySupplier.supplierCode }} • {{ historySupplier.paymentTerms }}
            </div>
          </div>
          <v-btn icon="mdi-close" variant="text" size="small" @click="historyDialog = false" />
        </v-card-title>
        <v-card-text class="pa-4">
          <v-list v-if="historyOrders.length" density="compact" lines="two">
            <v-list-item
              v-for="po in historyOrders"
              :key="po.id"
              class="border rounded-lg mb-2"
            >
              <template #title>
                <span class="font-weight-bold text-primary">{{ po.poNumber }}</span>
                <span class="text-caption text-medium-emphasis ml-2">Ordered: {{ po.orderDate }}</span>
              </template>
              <template #subtitle>
                Expected: {{ po.expectedDate }} • {{ po.items.length }} line item(s) • LKR {{ formatCurrency(poTotal(po)) }}
              </template>
              <template #append>
                <v-chip size="x-small" color="primary" variant="tonal">{{ po.status }}</v-chip>
              </template>
            </v-list-item>
          </v-list>
          <div v-else class="text-center text-medium-emphasis py-6">
            No purchase orders recorded for this supplier yet.
          </div>
        </v-card-text>
      </v-card>
    </v-dialog>

    <!-- Delete Confirmation Dialog -->
    <v-dialog v-model="deleteDialog" max-width="420">
      <v-card rounded="lg">
        <v-card-title class="text-subtitle-1 font-weight-bold pa-4 border-b">
          Confirm Supplier Removal
        </v-card-title>
        <v-card-text class="pa-4">
          Are you sure you want to remove
          <strong>{{ supplierToDelete ? supplierToDelete.name : "" }}</strong>?
          Existing historical purchase orders will remain intact.
        </v-card-text>
        <v-card-actions class="pa-4 pt-0 justify-end">
          <v-btn variant="text" @click="deleteDialog = false">Cancel</v-btn>
          <v-btn color="error" variant="flat" @click="executeDelete">Delete</v-btn>
        </v-card-actions>
      </v-card>
    </v-dialog>
  </div>
</template>

<script>
import { calculatePOTotal } from "@/services/supplierData";

export default {
  name: "SupplierTable",
  props: {
    suppliers: {
      type: Array,
      required: true,
    },
    purchaseOrders: {
      type: Array,
      default: () => [],
    },
  },
  emits: ["edit", "delete"],
  data() {
    return {
      deleteDialog: false,
      supplierToDelete: null,
      historyDialog: false,
      historySupplier: null,
      headers: [
        { title: "Code", key: "supplierCode", sortable: true },
        { title: "Supplier Name", key: "name", sortable: true },
        { title: "Contact Person", key: "contactPerson", sortable: true },
        { title: "Phone", key: "phone", sortable: false },
        { title: "Category", key: "category", sortable: true },
        { title: "Terms", key: "paymentTerms", sortable: true },
        { title: "POs", key: "poCount", sortable: false },
        { title: "Status", key: "status", sortable: true },
        { title: "Actions", key: "actions", sortable: false, align: "end" },
      ],
    };
  },
  computed: {
    historyOrders() {
      if (!this.historySupplier) return [];
      return this.getSupplierPOs(this.historySupplier.id);
    },
  },
  methods: {
    getSupplierPOs(supplierId) {
      return this.purchaseOrders.filter((po) => po.supplierId === supplierId);
    },
    poTotal(po) {
      return calculatePOTotal(po.items);
    },
    formatCurrency(val) {
      return Number(val || 0).toLocaleString("en-LK", {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
      });
    },
    openHistory(supplier) {
      this.historySupplier = supplier;
      this.historyDialog = true;
    },
    confirmDelete(supplier) {
      this.supplierToDelete = supplier;
      this.deleteDialog = true;
    },
    executeDelete() {
      if (this.supplierToDelete) {
        this.$emit("delete", this.supplierToDelete);
      }
      this.deleteDialog = false;
      this.supplierToDelete = null;
    },
  },
};
</script>
