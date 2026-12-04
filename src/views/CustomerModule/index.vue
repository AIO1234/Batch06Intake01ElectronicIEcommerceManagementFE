<template>
  <div class="customer-module">
    <HorizantalBar />
    <mobilebar />

    <div class="customer-content pa-4">
      <v-row class="align-center mb-4">
        <v-col cols="12" sm="6">
          <h1 class="text-h5 font-weight-bold">Customers</h1>
        </v-col>
        <v-col cols="12" sm="6" class="d-flex justify-sm-end ga-2">
          <v-text-field
            v-model="search"
            label="Search customers"
            prepend-inner-icon="mdi-magnify"
            density="compact"
            variant="outlined"
            hide-details
            style="max-width: 260px"
          />
          <v-btn
            color="primary"
            prepend-icon="mdi-plus"
            @click="addDialog = true"
          >
            Add Customer
          </v-btn>
        </v-col>
      </v-row>

      <CustomerTable
        :customers="filteredCustomers"
        :loading="loading"
        @edit="openEditDialog"
        @delete="deleteCustomer"
      />

      <AddCustomer
        v-model="addDialog"
        @save="addCustomer"
      />

      <UpdateCustomer
        v-model="editDialog"
        :customer="selectedCustomer"
        @update="updateCustomer"
      />
    </div>
  </div>
  <!-- sample -->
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
      loading: false,
      addDialog: false,
      editDialog: false,
      selectedCustomer: null,
    };
  },
  computed: {
    filteredCustomers() {
      const q = this.search.trim().toLowerCase();
      if (!q) return this.customers;
      return this.customers.filter(
        (c) =>
          (c.name && c.name.toLowerCase().includes(q)) ||
          (c.email && c.email.toLowerCase().includes(q)) ||
          (c.phone && c.phone.toLowerCase().includes(q))
      );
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
            name: "Kirana Sankalpa",
            email: "kiranasankalpa@gmail.com",
            phone: "+94 77 123 4567",
            status: "Active",
          },
          {
            id: 2,
            name: "Kamala Silva",
            email: "kamala@example.com",
            phone: "+94 71 987 6543",
            status: "Active",
          },
        ];
      } finally {
        this.loading = false;
      }
    },
    addCustomer(newCustomer) {
      this.customers.push({
        ...newCustomer,
        id: Date.now(),
      });
      this.addDialog = false;
    },
    openEditDialog(customer) {
      this.selectedCustomer = { ...customer };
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
  },
};
</script>

<style lang="scss" scoped>
@use "@/assets/scss/customers.scss";
</style>
