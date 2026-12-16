<template>
  <v-container fluid class="pa-4 pa-md-6">
    <!-- KPI Summary Row -->
    <v-row class="mb-4" dense>
      <v-col cols="12" sm="6" md="3">
        <v-card elevation="0" rounded="lg" class="border pa-4">
          <div class="d-flex align-center justify-space-between">
            <div>
              <div class="text-caption text-medium-emphasis font-weight-medium">Total Orders</div>
              <div class="text-h5 font-weight-bold mt-1">{{ orders.length }}</div>
            </div>
            <v-avatar color="primary" variant="tonal" size="44" rounded="lg">
              <v-icon icon="mdi-cart-outline" />
            </v-avatar>
          </div>
        </v-card>
      </v-col>

      <v-col cols="12" sm="6" md="3">
        <v-card elevation="0" rounded="lg" class="border pa-4">
          <div class="d-flex align-center justify-space-between">
            <div>
              <div class="text-caption text-medium-emphasis font-weight-medium">Pending / Processing</div>
              <div class="text-h5 font-weight-bold text-warning mt-1">{{ openFulfillmentCount }}</div>
            </div>
            <v-avatar color="warning" variant="tonal" size="44" rounded="lg">
              <v-icon icon="mdi-package-variant-closed" />
            </v-avatar>
          </div>
        </v-card>
      </v-col>

      <v-col cols="12" sm="6" md="3">
        <v-card elevation="0" rounded="lg" class="border pa-4">
          <div class="d-flex align-center justify-space-between">
            <div>
              <div class="text-caption text-medium-emphasis font-weight-medium">Shipped / Delivered</div>
              <div class="text-h5 font-weight-bold text-success mt-1">{{ dispatchedCount }}</div>
            </div>
            <v-avatar color="success" variant="tonal" size="44" rounded="lg">
              <v-icon icon="mdi-truck-fast-outline" />
            </v-avatar>
          </div>
        </v-card>
      </v-col>

      <v-col cols="12" sm="6" md="3">
        <v-card elevation="0" rounded="lg" class="border pa-4">
          <div class="d-flex align-center justify-space-between">
            <div>
              <div class="text-caption text-medium-emphasis font-weight-medium">Total Order Value</div>
              <div class="text-h6 font-weight-bold text-primary mt-1">
                LKR {{ formatCurrency(totalOrderValue) }}
              </div>
            </div>
            <v-avatar color="info" variant="tonal" size="44" rounded="lg">
              <v-icon icon="mdi-currency-usd" />
            </v-avatar>
          </div>
        </v-card>
      </v-col>
    </v-row>

    <!-- Main Orders Card -->
    <v-card elevation="0" rounded="lg" class="border">
      <v-card-title class="d-flex flex-wrap align-center justify-space-between ga-3 pa-4 border-b">
        <div>
          <div class="text-h6 font-weight-bold">Incoming Customer Orders & Fulfillment</div>
          <div class="text-caption text-medium-emphasis">
            Manage incoming customer orders, assign couriers, and update status through dispatch and delivery
          </div>
        </div>

        <v-btn color="primary" prepend-icon="mdi-plus" @click="addDialog = true">
          New Customer Order
        </v-btn>
      </v-card-title>

      <!-- Filters -->
      <div class="pa-4 pb-2">
        <v-row dense align="center">
          <v-col cols="12" md="5">
            <v-text-field
              v-model="search"
              density="compact"
              variant="outlined"
              placeholder="Search order #, customer, phone, tracking #, or product..."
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
              label="Fulfillment Status"
              hide-details
            />
          </v-col>
          <v-col cols="12" sm="6" md="3">
            <v-select
              v-model="paymentFilter"
              :items="['All', 'Paid', 'Partial', 'Unpaid']"
              density="compact"
              variant="outlined"
              label="Payment Status"
              hide-details
            />
          </v-col>
        </v-row>
      </div>

      <!-- Orders Data Table -->
      <OrderTable
        :orders="filteredOrders"
        @view="openSummary"
        @edit="openEdit"
        @advance-status="handleAdvanceStatus"
        @delete="handleDeleteOrder"
      />
    </v-card>

    <!-- Add Order Dialog -->
    <AddOrder
      v-model="addDialog"
      :catalog="catalogSamples"
      @saved="handleAddOrder"
    />

    <!-- Update / Fulfillment Dialog -->
    <UpdateOrder
      v-model="editDialog"
      :order="selectedOrder"
      @updated="handleUpdateOrder"
    />

    <!-- Printable Order & Dispatch Summary -->
    <OrderSummary
      v-model="summaryDialog"
      :order="selectedOrder"
    />

    <v-snackbar v-model="snackbar.show" :color="snackbar.color" timeout="3000" location="top right">
      {{ snackbar.message }}
    </v-snackbar>
  </v-container>
</template>

<script>
import {
  orderStore,
  calculateOrderTotal,
  addCustomerOrder,
  updateCustomerOrder,
  deleteCustomerOrder,
} from "@/services/orderData";
import OrderTable from "./Components/Table.vue";
import AddOrder from "./Components/AddOrder.vue";
import UpdateOrder from "./Components/UpdateOrder.vue";
import OrderSummary from "./Components/OrderSummary.vue";

export default {
  name: "OrderManagementIndex",
  components: {
    OrderTable,
    AddOrder,
    UpdateOrder,
    OrderSummary,
  },
  data() {
    return {
      search: "",
      statusFilter: "All",
      paymentFilter: "All",
      statusOptions: [
        "All",
        "Draft",
        "Pending",
        "Confirmed",
        "Processing",
        "Shipped",
        "Delivered",
        "Cancelled",
      ],
      addDialog: false,
      editDialog: false,
      summaryDialog: false,
      selectedOrder: null,
      snackbar: {
        show: false,
        message: "",
        color: "success",
      },
    };
  },
  computed: {
    orders() {
      return orderStore.orders;
    },
    catalogSamples() {
      return orderStore.catalogSamples;
    },
    openFulfillmentCount() {
      return this.orders.filter((o) =>
        ["Pending", "Confirmed", "Processing"].includes(o.status)
      ).length;
    },
    dispatchedCount() {
      return this.orders.filter((o) => ["Shipped", "Delivered"].includes(o.status)).length;
    },
    totalOrderValue() {
      return this.orders
        .filter((o) => o.status !== "Cancelled")
        .reduce((sum, o) => sum + calculateOrderTotal(o), 0);
    },
    filteredOrders() {
      return this.orders.filter((order) => {
        const matchesStatus = this.statusFilter === "All" || order.status === this.statusFilter;
        const matchesPay =
          this.paymentFilter === "All" || order.paymentStatus === this.paymentFilter;
        const q = (this.search || "").trim().toLowerCase();
        const matchesSearch =
          !q ||
          order.orderNumber.toLowerCase().includes(q) ||
          order.customerName.toLowerCase().includes(q) ||
          order.customerPhone.toLowerCase().includes(q) ||
          (order.trackingNumber || "").toLowerCase().includes(q) ||
          order.items.some(
            (i) =>
              i.sku.toLowerCase().includes(q) ||
              i.productName.toLowerCase().includes(q)
          );
        return matchesStatus && matchesPay && matchesSearch;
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
    handleAddOrder(payload) {
      addCustomerOrder(payload);
      this.addDialog = false;
      this.showNotice(`Customer order for "${payload.customerName}" created.`);
    },
    openEdit(order) {
      this.selectedOrder = JSON.parse(JSON.stringify(order));
      this.editDialog = true;
    },
    openSummary(order) {
      this.selectedOrder = JSON.parse(JSON.stringify(order));
      this.summaryDialog = true;
    },
    handleUpdateOrder(payload) {
      updateCustomerOrder(payload.id, payload);
      this.editDialog = false;
      this.selectedOrder = null;
      this.showNotice(`Order ${payload.orderNumber} updated.`);
    },
    handleAdvanceStatus({ order, nextStatus }) {
      updateCustomerOrder(order.id, { ...order, status: nextStatus });
      this.showNotice(`${order.orderNumber} moved to "${nextStatus}".`);
    },
    handleDeleteOrder(order) {
      deleteCustomerOrder(order.id);
      this.showNotice(`Order ${order.orderNumber} deleted.`, "info");
    },
  },
};
</script>
