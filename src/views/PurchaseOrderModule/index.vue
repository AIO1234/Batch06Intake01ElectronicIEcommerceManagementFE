<template>
  <v-container fluid class="pa-4 pa-md-6">
    <!-- KPI Summary Row -->
    <v-row class="mb-4" dense>
      <v-col cols="12" sm="6" md="3">
        <v-card elevation="0" rounded="lg" class="border pa-4">
          <div class="d-flex align-center justify-space-between">
            <div>
              <div class="text-caption text-medium-emphasis font-weight-medium">Total Purchase Orders</div>
              <div class="text-h5 font-weight-bold mt-1">{{ purchaseOrders.length }}</div>
            </div>
            <v-avatar color="primary" variant="tonal" size="44" rounded="lg">
              <v-icon icon="mdi-file-document-multiple-outline" />
            </v-avatar>
          </div>
        </v-card>
      </v-col>

      <v-col cols="12" sm="6" md="3">
        <v-card elevation="0" rounded="lg" class="border pa-4">
          <div class="d-flex align-center justify-space-between">
            <div>
              <div class="text-caption text-medium-emphasis font-weight-medium">Pending Approval</div>
              <div class="text-h5 font-weight-bold text-warning mt-1">{{ pendingCount }}</div>
            </div>
            <v-avatar color="warning" variant="tonal" size="44" rounded="lg">
              <v-icon icon="mdi-clock-outline" />
            </v-avatar>
          </div>
        </v-card>
      </v-col>

      <v-col cols="12" sm="6" md="3">
        <v-card elevation="0" rounded="lg" class="border pa-4">
          <div class="d-flex align-center justify-space-between">
            <div>
              <div class="text-caption text-medium-emphasis font-weight-medium">Ready for Inventory / GRN</div>
              <div class="text-h5 font-weight-bold text-success mt-1">{{ inventoryReadyCount }}</div>
            </div>
            <v-avatar color="success" variant="tonal" size="44" rounded="lg">
              <v-icon icon="mdi-warehouse" />
            </v-avatar>
          </div>
        </v-card>
      </v-col>

      <v-col cols="12" sm="6" md="3">
        <v-card elevation="0" rounded="lg" class="border pa-4">
          <div class="d-flex align-center justify-space-between">
            <div>
              <div class="text-caption text-medium-emphasis font-weight-medium">Total Procurement Value</div>
              <div class="text-h6 font-weight-bold text-primary mt-1">
                LKR {{ formatCurrency(totalProcurementValue) }}
              </div>
            </div>
            <v-avatar color="info" variant="tonal" size="44" rounded="lg">
              <v-icon icon="mdi-cash-multiple" />
            </v-avatar>
          </div>
        </v-card>
      </v-col>
    </v-row>

    <!-- Main PO Card -->
    <v-card elevation="0" rounded="lg" class="border">
      <v-card-title class="d-flex flex-wrap align-center justify-space-between ga-3 pa-4 border-b">
        <div>
          <div class="text-h6 font-weight-bold">Purchase Orders</div>
          <div class="text-caption text-medium-emphasis">
            Create supplier purchase orders, manage approval status, and release approved POs to the Inventory / GRN team
          </div>
        </div>

        <div class="d-flex flex-wrap align-center ga-2">
          <v-btn
            variant="outlined"
            color="primary"
            prepend-icon="mdi-truck-delivery-outline"
            to="/admin/suppliers"
          >
            Suppliers
          </v-btn>
          <v-btn
            color="primary"
            prepend-icon="mdi-plus"
            @click="addDialog = true"
          >
            Create Purchase Order
          </v-btn>
        </div>
      </v-card-title>

      <!-- Filters Toolbar -->
      <div class="pa-4 pb-2">
        <v-row dense align="center">
          <v-col cols="12" md="5">
            <v-text-field
              v-model="search"
              density="compact"
              variant="outlined"
              placeholder="Search PO number, supplier name, or SKU..."
              prepend-inner-icon="mdi-magnify"
              hide-details
              clearable
            />
          </v-col>
          <v-col cols="12" sm="6" md="4">
            <v-select
              v-model="statusFilter"
              :items="statusOptions"
              density="compact"
              variant="outlined"
              label="PO Status"
              hide-details
            />
          </v-col>
          <v-col cols="12" sm="6" md="3">
            <v-select
              v-model="inventoryFilter"
              :items="['All', 'Available to Inventory', 'Not Released']"
              density="compact"
              variant="outlined"
              label="Inventory Visibility"
              hide-details
            />
          </v-col>
        </v-row>
      </div>

      <!-- Purchase Orders Data Table -->
      <PurchaseOrderTable
        :purchase-orders="filteredPOs"
        @view="openDocumentDialog"
        @edit="openEditDialog"
        @quick-status="handleQuickStatus"
        @delete="handleDeletePO"
      />
    </v-card>

    <!-- Add PO Dialog -->
    <AddPO
      v-model="addDialog"
      :suppliers="activeSuppliers"
      @saved="handleAddPO"
    />

    <!-- Update PO Dialog -->
    <UpdatePO
      v-model="editDialog"
      :purchase-order="selectedPO"
      :suppliers="suppliers"
      @updated="handleUpdatePO"
    />

    <!-- Printable PO Document Dialog -->
    <PODocument
      v-model="docDialog"
      :purchase-order="selectedPO"
    />

    <!-- Feedback Snackbar -->
    <v-snackbar v-model="snackbar.show" :color="snackbar.color" timeout="3000" location="top right">
      {{ snackbar.message }}
    </v-snackbar>
  </v-container>
</template>

<script>
import {
  supplierStore,
  calculatePOTotal,
  addPurchaseOrder,
  updatePurchaseOrder,
  deletePurchaseOrder,
} from "@/services/supplierData";
import PurchaseOrderTable from "./Components/Table.vue";
import AddPO from "./Components/AddPO.vue";
import UpdatePO from "./Components/UpdatePO.vue";
import PODocument from "./Components/PODocument.vue";

export default {
  name: "PurchaseOrderModuleIndex",
  components: {
    PurchaseOrderTable,
    AddPO,
    UpdatePO,
    PODocument,
  },
  data() {
    return {
      search: "",
      statusFilter: "All",
      inventoryFilter: "All",
      statusOptions: [
        "All",
        "Draft",
        "Pending Approval",
        "Approved",
        "Sent to Supplier",
        "Partially Received",
        "Fully Received",
        "Cancelled",
        "Closed",
      ],
      addDialog: false,
      editDialog: false,
      docDialog: false,
      selectedPO: null,
      snackbar: {
        show: false,
        message: "",
        color: "success",
      },
    };
  },
  computed: {
    suppliers() {
      return supplierStore.suppliers;
    },
    activeSuppliers() {
      return supplierStore.suppliers.filter((s) => s.status === "Active");
    },
    purchaseOrders() {
      return supplierStore.purchaseOrders;
    },
    pendingCount() {
      return this.purchaseOrders.filter((p) => p.status === "Pending Approval" || p.status === "Draft").length;
    },
    inventoryReadyCount() {
      return this.purchaseOrders.filter((p) => p.availableForInventory).length;
    },
    totalProcurementValue() {
      return this.purchaseOrders
        .filter((p) => p.status !== "Cancelled")
        .reduce((sum, po) => sum + calculatePOTotal(po.items), 0);
    },
    filteredPOs() {
      return this.purchaseOrders.filter((po) => {
        const matchesStatus = this.statusFilter === "All" || po.status === this.statusFilter;
        const matchesInv =
          this.inventoryFilter === "All" ||
          (this.inventoryFilter === "Available to Inventory" && po.availableForInventory) ||
          (this.inventoryFilter === "Not Released" && !po.availableForInventory);
        const q = (this.search || "").trim().toLowerCase();
        const matchesSearch =
          !q ||
          po.poNumber.toLowerCase().includes(q) ||
          po.supplierName.toLowerCase().includes(q) ||
          po.items.some(
            (i) =>
              i.sku.toLowerCase().includes(q) ||
              i.productName.toLowerCase().includes(q)
          );
        return matchesStatus && matchesInv && matchesSearch;
      });
    },
  },
  methods: {
    formatCurrency(val) {
      return Number(val || 0).toLocaleString("en-LK", {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
      });
    },
    showNotice(message, color = "success") {
      this.snackbar = { show: true, message, color };
    },
    handleAddPO(payload) {
      addPurchaseOrder(payload);
      this.addDialog = false;
      this.showNotice("Purchase Order created successfully.");
    },
    openEditDialog(po) {
      this.selectedPO = JSON.parse(JSON.stringify(po));
      this.editDialog = true;
    },
    openDocumentDialog(po) {
      this.selectedPO = JSON.parse(JSON.stringify(po));
      this.docDialog = true;
    },
    handleUpdatePO(payload) {
      updatePurchaseOrder(payload.id, payload);
      this.editDialog = false;
      this.selectedPO = null;
      this.showNotice(`Purchase Order ${payload.poNumber} updated.`);
    },
    handleQuickStatus({ po, status }) {
      updatePurchaseOrder(po.id, { ...po, status });
      const extra =
        status === "Approved" || status === "Sent to Supplier"
          ? " — Now available to Inventory / GRN team."
          : "";
      this.showNotice(`${po.poNumber} marked as "${status}"${extra}`);
    },
    handleDeletePO(po) {
      deletePurchaseOrder(po.id);
      this.showNotice(`Purchase Order ${po.poNumber} deleted.`, "info");
    },
  },
};
</script>
