<template>
  <!-- Root wrapper for the Customers Management module -->
  <div class="customer-module">
    <HorizantalBar />
    <mobilebar />

    <div class="customer-content">
      <!-- Header row  -->
      <div class="d-flex flex-wrap align-center justify-space-between ga-3 mb-5">
        <div>
          <h1 class="text-h5 tc-page-title mb-1">Customers</h1>
          <div class="tc-page-subtitle">
            Know your customers. Build stronger relationships.
          </div>
        </div>
        <v-btn
          class="tc-btn-primary px-4"
          height="40"
          prepend-icon="mdi-plus"
          @click="addDialog = true"
        >
          Add customer
        </v-btn>
      </div>

      <!--summary cards -->
      <v-row class="mb-5">
        <v-col cols="12" sm="6" lg="3">
          <div class="tc-kpi-card">
            <div class="tc-kpi-label">Total customers</div>
            <div class="tc-kpi-value-row">
              <span class="tc-kpi-value">{{ customers.length }}</span>
              <span class="tc-kpi-delta tc-kpi-delta--positive">+0 this month</span>
            </div>
          </div>
        </v-col>

        <v-col cols="12" sm="6" lg="3">
          <div class="tc-kpi-card">
            <div class="tc-kpi-label">Active customers</div>
            <div class="tc-kpi-value-row">
              <span class="tc-kpi-value">{{ activeCount }}</span>
              <span class="tc-kpi-delta tc-kpi-delta--positive">{{ activeRate }}% active</span>
            </div>
          </div>
        </v-col>

        <v-col cols="12" sm="6" lg="3">
          <div class="tc-kpi-card">
            <div class="tc-kpi-label">Outstanding balance</div>
            <div class="tc-kpi-value-row">
              <span class="tc-kpi-value">${{ totalBalance.toLocaleString() }}</span>
              <span class="tc-kpi-delta tc-kpi-delta--neutral">Across {{ customers.length }} accounts</span>
            </div>
          </div>
        </v-col>

        <v-col cols="12" sm="6" lg="3">
          <div class="tc-kpi-card">
            <div class="tc-kpi-label">Customer lifetime value</div>
            <div class="tc-kpi-value-row">
              <span class="tc-kpi-value">${{ totalLifetimeValue.toLocaleString() }}</span>
              <span class="tc-kpi-delta tc-kpi-delta--positive">+0%</span>
            </div>
          </div>
        </v-col>
      </v-row>

      <!-- Table card  -->
      <div class="tc-table-card">
        <div class="d-flex flex-wrap align-center justify-space-between ga-3 mb-4">
          <div class="d-flex flex-wrap align-center ga-2">
            <v-text-field
              v-model="search"
              placeholder="Search customers..."
              prepend-inner-icon="mdi-magnify"
              density="compact"
              variant="outlined"
              rounded="lg"
              hide-details
              style="width: 240px"
            />
            <v-select
              v-model="statusFilter"
              :items="['All statuses', 'Active', 'On hold', 'Inactive']"
              density="compact"
              variant="outlined"
              rounded="lg"
              hide-details
              style="width: 160px"
            />
          </div>

          <v-btn
            variant="outlined"
            class="tc-toolbar-btn"
            prepend-icon="mdi-download"
            @click="exportCsv"
          >
            Export
          </v-btn>
        </div>

        <CustomerTable
          :customers="filteredCustomers"
          :loading="loading"
          @view="openViewDialog"
          @edit="openEditDialog"
          @delete="deleteCustomer"
        />
      </div>

      <AddCustomer v-model="addDialog" @save="addCustomer" />
      <UpdateCustomer
        v-model="editDialog"
        :customer="selectedCustomer"
        :read-only="viewOnly"
        @update="updateCustomer"
      />
    </div>
  </div>
</template>

<script>
import HorizantalBar from "@/components/HorizantalBar.vue";
import mobilebar from "@/components/SideBar.vue";
import CustomerTable from "./Components/Table.vue";
import AddCustomer from "./Components/AddCustomer.vue";
import UpdateCustomer from "./Components/UpdateCustomer.vue";

export default {
  components: {
    HorizantalBar,
    mobilebar,
    CustomerTable,
    AddCustomer,
    UpdateCustomer,
  },
  data() {
    return {
      customers: [],
      search: "",
      statusFilter: "All statuses",
      loading: false,
      addDialog: false,
      editDialog: false,
      viewOnly: false,
      selectedCustomer: null,
    };
  },
  computed: {
    activeCount() {
      return this.customers.filter((c) => c.status === "Active").length;
    },
    activeRate() {
      if (!this.customers.length) return 0;
      return ((this.activeCount / this.customers.length) * 100).toFixed(1);
    },
    totalBalance() {
      return this.customers.reduce((sum, c) => sum + Number(c.balance || 0), 0);
    },
    totalLifetimeValue() {
      return this.customers.reduce((sum, c) => sum + Number(c.lifetimeValue || 0), 0);
    },
    filteredCustomers() {
      const q = this.search.trim().toLowerCase();
      return this.customers.filter((c) => {
        const matchesStatus =
          this.statusFilter === "All statuses" || c.status === this.statusFilter;
        const matchesQuery =
          !q ||
          (c.name && c.name.toLowerCase().includes(q)) ||
          (c.code && c.code.toLowerCase().includes(q)) ||
          (c.city && c.city.toLowerCase().includes(q)) ||
          (c.email && c.email.toLowerCase().includes(q));
        return matchesStatus && matchesQuery;
      });
    },
  },
  mounted() {
    this.fetchCustomers();
  },
  methods: {
    async fetchCustomers() {
      this.loading = true;
      try {
        this.customers = [
          {
            id: 1,
            code: "CUS-0001",
            name: "Test mart",
            city: "Kaluthara",
            email: "kiranasankalpa@gmail.com",
            phone: "+94 768331785",
            orders: 0,
            balance: 0,
            lifetimeValue: 0,
            status: "Active",
          },
          {
            id: 2,
            code: "CUS-0002",
            name: "Summit Goods",
            city: "Kandy",
            email: "billing@summitgoods.example.com",
            phone: "+94 71 100 0002",
            orders: 18,
            balance: 1890,
            lifetimeValue: 740,
            status: "Active",
          },
          {
            id: 3,
            code: "CUS-0003",
            name: "Harbor Tech",
            city: "Galle",
            email: "hello@harbortech.example.com",
            phone: "+94 76 100 0003",
            orders: 32,
            balance: 0,
            lifetimeValue: 1120,
            status: "Active",
          },
          {
            id: 4,
            code: "CUS-0004",
            name: "Metro Supply",
            city: "Colombo",
            email: "accounts@metrosupply.example.com",
            phone: "+94 70 100 0004",
            orders: 9,
            balance: 680,
            lifetimeValue: 320,
            status: "On hold",
          },
          {
            id: 5,
            code: "CUS-0005",
            name: "Spark Circuits",
            city: "Negombo",
            email: "team@sparkcircuits.example.com",
            phone: "+94 78 100 0005",
            orders: 16,
            balance: 3200,
            lifetimeValue: 610,
            status: "Active",
          },
          {
            id: 6,
            code: "CUS-0006",
            name: "Cove Media",
            city: "Matara",
            email: "contact@covemedia.example.com",
            phone: "+94 72 100 0006",
            orders: 7,
            balance: 0,
            lifetimeValue: 210,
            status: "Active",
          },
          {
            id: 7,
            code: "CUS-0007",
            name: "Northline Trade",
            city: "Jaffna",
            email: "sales@northlinetrade.example.com",
            phone: "+94 75 100 0007",
            orders: 12,
            balance: 1260,
            lifetimeValue: 190,
            status: "Active",
          },
          {
            id: 8,
            code: "CUS-0008",
            name: "Studio Grid",
            city: "Colombo",
            email: "info@studiogrid.example.com",
            phone: "+94 74 100 0008",
            orders: 3,
            balance: 0,
            lifetimeValue: 110,
            status: "Inactive",
          },
        ];
      } finally {
        this.loading = false;
      }
    },
    addCustomer(newCustomer) {
      const nextNum = String(this.customers.length + 1).padStart(4, "0");
      this.customers.unshift({
        ...newCustomer,
        id: Date.now(),
        code: `CUS-${nextNum}`,
        orders: 0,
        balance: 0,
        lifetimeValue: 0,
      });
      this.addDialog = false;
    },
    openViewDialog(customer) {
      this.selectedCustomer = { ...customer };
      this.viewOnly = true;
      this.editDialog = true;
    },
    openEditDialog(customer) {
      this.selectedCustomer = { ...customer };
      this.viewOnly = false;
      this.editDialog = true;
    },
    updateCustomer(updated) {
      const idx = this.customers.findIndex((c) => c.id === updated.id);
      if (idx !== -1) {
        this.customers.splice(idx, 1, { ...updated });
      }
      this.editDialog = false;
    },
    deleteCustomer(id) {
      this.customers = this.customers.filter((c) => c.id !== id);
    },
    exportCsv() {
      const headers = ["Code", "Name", "City", "Email", "Orders", "Balance", "Status"];
      const rows = this.filteredCustomers.map((c) => [
        c.code,
        c.name,
        c.city,
        c.email,
        c.orders,
        c.balance,
        c.status,
      ]);
      const csv = [headers, ...rows].map((r) => r.join(",")).join("\n");
      const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = "customers.csv";
      link.click();
      URL.revokeObjectURL(url);
    },
  },
};
</script>

<style lang="scss">
@use "@/assets/scss/customers.scss";
</style>