<template>
  <!-- Customer Management Module (Renders cleanly inside DefaultLayout without duplicate Sidebar/Header) -->
  <v-container fluid class="pa-2 pa-md-4">
    <!-- KPI Summary Row -->
    <v-row class="mb-4" dense>
      <v-col cols="12" sm="4">
        <v-card elevation="0" rounded="lg" class="border pa-4">
          <div class="d-flex align-center justify-space-between">
            <div>
              <div class="text-caption text-medium-emphasis font-weight-medium">Total Customers</div>
              <div class="text-h5 font-weight-bold mt-1">{{ customers.length }}</div>
            </div>
            <v-avatar color="primary" variant="tonal" size="44" rounded="lg">
              <v-icon icon="mdi-account-group-outline" />
            </v-avatar>
          </div>
        </v-card>
      </v-col>

      <v-col cols="12" sm="4">
        <v-card elevation="0" rounded="lg" class="border pa-4">
          <div class="d-flex align-center justify-space-between">
            <div>
              <div class="text-caption text-medium-emphasis font-weight-medium">Active Accounts</div>
              <div class="text-h5 font-weight-bold text-success mt-1">{{ activeCount }}</div>
            </div>
            <v-avatar color="success" variant="tonal" size="44" rounded="lg">
              <v-icon icon="mdi-account-check-outline" />
            </v-avatar>
          </div>
        </v-card>
      </v-col>

      <v-col cols="12" sm="4">
        <v-card elevation="0" rounded="lg" class="border pa-4">
          <div class="d-flex align-center justify-space-between">
            <div>
              <div class="text-caption text-medium-emphasis font-weight-medium">Inactive Accounts</div>
              <div class="text-h5 font-weight-bold text-warning mt-1">{{ inactiveCount }}</div>
            </div>
            <v-avatar color="warning" variant="tonal" size="44" rounded="lg">
              <v-icon icon="mdi-account-off-outline" />
            </v-avatar>
          </div>
        </v-card>
      </v-col>
    </v-row>

    <!-- Main Customers Card -->
    <v-card elevation="0" rounded="lg" class="border">
      <v-card-title class="d-flex flex-wrap align-center justify-space-between ga-3 pa-4 border-b">
        <div>
          <div class="text-h6 font-weight-bold">Customer Directory</div>
          <div class="text-caption text-medium-emphasis">
            Manage registered customer profiles, contact details, and account status
          </div>
        </div>
        <div class="d-flex flex-wrap align-center ga-2">
          <v-btn
            variant="outlined"
            color="primary"
            prepend-icon="mdi-cart-outline"
            to="/admin/customer-orders"
          >
            Customer Orders
          </v-btn>
          <v-btn color="primary" prepend-icon="mdi-plus" @click="addDialog = true">
            Add Customer
          </v-btn>
        </div>
      </v-card-title>

      <div class="pa-4 pb-2">
        <v-row dense align="center">
          <v-col cols="12" md="6">
            <v-text-field
              v-model="search"
              placeholder="Search customers by name, email, or phone..."
              prepend-inner-icon="mdi-magnify"
              density="compact"
              variant="outlined"
              hide-details
              clearable
            />
          </v-col>
          <v-col cols="12" sm="6" md="3">
            <v-select
              v-model="statusFilter"
              :items="['All', 'Active', 'Inactive']"
              label="Status"
              density="compact"
              variant="outlined"
              hide-details
            />
          </v-col>
        </v-row>
      </div>

      <CustomerTable
        :customers="filteredCustomers"
        :loading="loading"
        @edit="openEditDialog"
        @delete="deleteCustomer"
      />
    </v-card>

    <AddCustomer v-model="addDialog" @save="addCustomer" />

    <UpdateCustomer
      v-model="editDialog"
      :customer="selectedCustomer"
      @update="updateCustomer"
    />

    <v-snackbar v-model="snackbar.show" :color="snackbar.color" timeout="3000" location="top right">
      {{ snackbar.message }}
    </v-snackbar>
  </v-container>
</template>

<script>
import {
  customerStore,
  addCustomerRecord,
  updateCustomerRecord,
  deleteCustomerRecord,
} from "@/services/customerData";
import CustomerTable from "./Components/Table.vue";
import AddCustomer from "./Components/AddCustomer.vue";
import UpdateCustomer from "./Components/UpdateCustomer.vue";

export default {
  name: "CustomerModuleIndex",
  components: {
    CustomerTable,
    AddCustomer,
    UpdateCustomer,
  },
  data() {
    return {
      search: "",
      statusFilter: "All",
      loading: false,
      addDialog: false,
      editDialog: false,
      selectedCustomer: null,
      snackbar: {
        show: false,
        message: "",
        color: "success",
      },
    };
  },
  computed: {
    customers() {
      return customerStore.customers;
    },
    activeCount() {
      return this.customers.filter((c) => c.status === "Active").length;
    },
    inactiveCount() {
      return this.customers.filter((c) => c.status !== "Active").length;
    },
    filteredCustomers() {
      const q = (this.search || "").trim().toLowerCase();
      return this.customers.filter((c) => {
        const matchesStatus = this.statusFilter === "All" || c.status === this.statusFilter;
        const matchesSearch =
          !q ||
          (c.name && c.name.toLowerCase().includes(q)) ||
          (c.email && c.email.toLowerCase().includes(q)) ||
          (c.phone && c.phone.toLowerCase().includes(q));
        return matchesStatus && matchesSearch;
      });
    },
  },
  methods: {
    showNotice(message, color = "success") {
      this.snackbar = { show: true, message, color };
    },
    addCustomer(newCustomer) {
      addCustomerRecord(newCustomer);
      this.addDialog = false;
      this.showNotice(`Customer "${newCustomer.name}" added successfully.`);
    },
    openEditDialog(customer) {
      this.selectedCustomer = { ...customer };
      this.editDialog = true;
    },
    updateCustomer(updated) {
      updateCustomerRecord(updated);
      this.editDialog = false;
      this.showNotice(`Customer "${updated.name}" updated successfully.`);
    },
    deleteCustomer(id) {
      deleteCustomerRecord(id);
      this.showNotice("Customer removed.", "info");
    },
  },
};
</script>

<style lang="scss" scoped>
@use "@/assets/scss/customers.scss";
</style>
