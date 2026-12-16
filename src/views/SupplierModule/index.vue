<template>
  <v-container fluid class="pa-4 pa-md-6">
    <!-- KPI Summary Row -->
    <v-row class="mb-4" dense>
      <v-col cols="12" sm="6" md="3">
        <v-card elevation="0" rounded="lg" class="border pa-4">
          <div class="d-flex align-center justify-space-between">
            <div>
              <div class="text-caption text-medium-emphasis font-weight-medium">Total Suppliers</div>
              <div class="text-h5 font-weight-bold mt-1">{{ suppliers.length }}</div>
            </div>
            <v-avatar color="primary" variant="tonal" size="44" rounded="lg">
              <v-icon icon="mdi-truck-delivery-outline" />
            </v-avatar>
          </div>
        </v-card>
      </v-col>

      <v-col cols="12" sm="6" md="3">
        <v-card elevation="0" rounded="lg" class="border pa-4">
          <div class="d-flex align-center justify-space-between">
            <div>
              <div class="text-caption text-medium-emphasis font-weight-medium">Active Suppliers</div>
              <div class="text-h5 font-weight-bold text-success mt-1">{{ activeSuppliersCount }}</div>
            </div>
            <v-avatar color="success" variant="tonal" size="44" rounded="lg">
              <v-icon icon="mdi-check-decagram-outline" />
            </v-avatar>
          </div>
        </v-card>
      </v-col>

      <v-col cols="12" sm="6" md="3">
        <v-card elevation="0" rounded="lg" class="border pa-4">
          <div class="d-flex align-center justify-space-between">
            <div>
              <div class="text-caption text-medium-emphasis font-weight-medium">Inactive Suppliers</div>
              <div class="text-h5 font-weight-bold text-warning mt-1">{{ inactiveSuppliersCount }}</div>
            </div>
            <v-avatar color="warning" variant="tonal" size="44" rounded="lg">
              <v-icon icon="mdi-pause-circle-outline" />
            </v-avatar>
          </div>
        </v-card>
      </v-col>

      <v-col cols="12" sm="6" md="3">
        <v-card elevation="0" rounded="lg" class="border pa-4">
          <div class="d-flex align-center justify-space-between">
            <div>
              <div class="text-caption text-medium-emphasis font-weight-medium">Linked Purchase Orders</div>
              <div class="text-h5 font-weight-bold text-info mt-1">{{ purchaseOrders.length }}</div>
            </div>
            <v-avatar color="info" variant="tonal" size="44" rounded="lg">
              <v-icon icon="mdi-file-document-multiple-outline" />
            </v-avatar>
          </div>
        </v-card>
      </v-col>
    </v-row>

    <!-- Main Data Card -->
    <v-card elevation="0" rounded="lg" class="border">
      <v-card-title class="d-flex flex-wrap align-center justify-space-between ga-3 pa-4 border-b">
        <div>
          <div class="text-h6 font-weight-bold">Supplier Directory</div>
          <div class="text-caption text-medium-emphasis">
            Maintain vendor profiles, contact details, payment terms, and procurement history
          </div>
        </div>

        <div class="d-flex flex-wrap align-center ga-2">
          <v-btn
            variant="outlined"
            color="primary"
            prepend-icon="mdi-file-document-outline"
            to="/admin/purchase-orders"
          >
            Purchase Orders
          </v-btn>
          <v-btn
            color="primary"
            prepend-icon="mdi-plus"
            @click="addDialog = true"
          >
            Add Supplier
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
              placeholder="Search supplier code, name, contact, or email..."
              prepend-inner-icon="mdi-magnify"
              hide-details
              clearable
            />
          </v-col>
          <v-col cols="12" sm="6" md="3">
            <v-select
              v-model="statusFilter"
              :items="['All', 'Active', 'Inactive']"
              density="compact"
              variant="outlined"
              label="Status"
              hide-details
            />
          </v-col>
          <v-col cols="12" sm="6" md="4">
            <v-select
              v-model="categoryFilter"
              :items="categoryOptions"
              density="compact"
              variant="outlined"
              label="Supply Category"
              hide-details
            />
          </v-col>
        </v-row>
      </div>

      <!-- Suppliers Data Table -->
      <SupplierTable
        :suppliers="filteredSuppliers"
        :purchase-orders="purchaseOrders"
        @edit="openEditDialog"
        @delete="handleDeleteSupplier"
      />
    </v-card>

    <!-- Add Supplier Dialog -->
    <AddSupplier
      v-model="addDialog"
      @saved="handleAddSupplier"
    />

    <!-- Update Supplier Dialog -->
    <UpdateSupplier
      v-model="editDialog"
      :supplier="selectedSupplier"
      @updated="handleUpdateSupplier"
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
  addSupplier,
  updateSupplier,
  deleteSupplier,
} from "@/services/supplierData";
import SupplierTable from "./Components/Table.vue";
import AddSupplier from "./Components/AddSupplier.vue";
import UpdateSupplier from "./Components/UpdateSupplier.vue";

export default {
  name: "SupplierModuleIndex",
  components: {
    SupplierTable,
    AddSupplier,
    UpdateSupplier,
  },
  data() {
    return {
      search: "",
      statusFilter: "All",
      categoryFilter: "All",
      addDialog: false,
      editDialog: false,
      selectedSupplier: null,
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
    purchaseOrders() {
      return supplierStore.purchaseOrders;
    },
    activeSuppliersCount() {
      return this.suppliers.filter((s) => s.status === "Active").length;
    },
    inactiveSuppliersCount() {
      return this.suppliers.filter((s) => s.status !== "Active").length;
    },
    categoryOptions() {
      const categories = new Set(this.suppliers.map((s) => s.category).filter(Boolean));
      return ["All", ...Array.from(categories)];
    },
    filteredSuppliers() {
      return this.suppliers.filter((supplier) => {
        const matchesStatus =
          this.statusFilter === "All" || supplier.status === this.statusFilter;
        const matchesCategory =
          this.categoryFilter === "All" || supplier.category === this.categoryFilter;
        const q = (this.search || "").trim().toLowerCase();
        const matchesSearch =
          !q ||
          supplier.supplierCode.toLowerCase().includes(q) ||
          supplier.name.toLowerCase().includes(q) ||
          supplier.contactPerson.toLowerCase().includes(q) ||
          supplier.email.toLowerCase().includes(q) ||
          supplier.phone.toLowerCase().includes(q);
        return matchesStatus && matchesCategory && matchesSearch;
      });
    },
  },
  methods: {
    showNotice(message, color = "success") {
      this.snackbar = { show: true, message, color };
    },
    handleAddSupplier(payload) {
      addSupplier(payload);
      this.addDialog = false;
      this.showNotice(`Supplier "${payload.name}" added successfully.`);
    },
    openEditDialog(supplier) {
      this.selectedSupplier = { ...supplier };
      this.editDialog = true;
    },
    handleUpdateSupplier(payload) {
      updateSupplier(payload.id, payload);
      this.editDialog = false;
      this.selectedSupplier = null;
      this.showNotice(`Supplier "${payload.name}" updated successfully.`);
    },
    handleDeleteSupplier(supplier) {
      deleteSupplier(supplier.id);
      this.showNotice(`Supplier "${supplier.name}" removed.`, "info");
    },
  },
};
</script>
