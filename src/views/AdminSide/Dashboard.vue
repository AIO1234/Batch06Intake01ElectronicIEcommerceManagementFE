<template>
  <v-container fluid class="pa-2 pa-md-4">
    <!-- Executive KPI Row -->
    <v-row dense class="mb-4">
      <v-col cols="12" sm="6" lg="3">
        <v-card elevation="0" rounded="lg" class="border pa-4">
          <div class="d-flex align-center justify-space-between">
            <div>
              <div class="text-caption text-medium-emphasis font-weight-medium">Gross Sales Orders</div>
              <div class="text-h6 font-weight-bold text-primary mt-1">
                LKR {{ formatCurrency(totalSales) }}
              </div>
              <div class="text-caption text-success mt-1">{{ orders.length }} active orders</div>
            </div>
            <v-avatar color="primary" variant="tonal" size="46" rounded="lg">
              <v-icon icon="mdi-cart-check" />
            </v-avatar>
          </div>
        </v-card>
      </v-col>

      <v-col cols="12" sm="6" lg="3">
        <v-card elevation="0" rounded="lg" class="border pa-4">
          <div class="d-flex align-center justify-space-between">
            <div>
              <div class="text-caption text-medium-emphasis font-weight-medium">Catalog Products & SKUs</div>
              <div class="text-h5 font-weight-bold mt-1">{{ products.length }}</div>
              <div class="text-caption text-error mt-1">{{ lowStockProducts.length }} low / out of stock</div>
            </div>
            <v-avatar color="info" variant="tonal" size="46" rounded="lg">
              <v-icon icon="mdi-cube-outline" />
            </v-avatar>
          </div>
        </v-card>
      </v-col>

      <v-col cols="12" sm="6" lg="3">
        <v-card elevation="0" rounded="lg" class="border pa-4">
          <div class="d-flex align-center justify-space-between">
            <div>
              <div class="text-caption text-medium-emphasis font-weight-medium">Purchase Orders</div>
              <div class="text-h5 font-weight-bold mt-1">{{ purchaseOrders.length }}</div>
              <div class="text-caption text-warning mt-1">{{ pendingPOs }} awaiting approval / draft</div>
            </div>
            <v-avatar color="warning" variant="tonal" size="46" rounded="lg">
              <v-icon icon="mdi-file-document-outline" />
            </v-avatar>
          </div>
        </v-card>
      </v-col>

      <v-col cols="12" sm="6" lg="3">
        <v-card elevation="0" rounded="lg" class="border pa-4">
          <div class="d-flex align-center justify-space-between">
            <div>
              <div class="text-caption text-medium-emphasis font-weight-medium">Active Suppliers & Staff</div>
              <div class="text-h5 font-weight-bold text-success mt-1">{{ activeSuppliers }} / {{ activeStaff }}</div>
              <div class="text-caption text-medium-emphasis mt-1">Suppliers • Employees</div>
            </div>
            <v-avatar color="success" variant="tonal" size="46" rounded="lg">
              <v-icon icon="mdi-account-group-outline" />
            </v-avatar>
          </div>
        </v-card>
      </v-col>
    </v-row>

    <!-- Quick Workflow Launchpad -->
    <v-card elevation="0" rounded="lg" class="border pa-4 mb-4">
      <div class="text-subtitle-1 font-weight-bold mb-3">Quick Module Access</div>
      <v-row dense>
        <v-col v-for="item in quickLinks" :key="item.to" cols="6" sm="4" md="3" lg="2">
          <v-btn
            :to="item.to"
            variant="tonal"
            :color="item.color"
            block
            height="68"
            class="d-flex flex-column text-none rounded-lg"
          >
            <v-icon :icon="item.icon" size="22" class="mb-1" />
            <span class="text-caption font-weight-bold">{{ item.label }}</span>
          </v-btn>
        </v-col>
      </v-row>
    </v-card>

    <!-- Bottom Two-Column Operational Panels -->
    <v-row dense>
      <v-col cols="12" lg="7">
        <v-card elevation="0" rounded="lg" class="border">
          <v-card-title class="d-flex align-center justify-space-between pa-4 border-b">
            <span class="text-subtitle-1 font-weight-bold">Recent Customer Orders</span>
            <v-btn size="small" variant="text" color="primary" to="/admin/customer-orders">
              View All
            </v-btn>
          </v-card-title>
          <v-table density="comfortable">
            <thead>
              <tr>
                <th>Order #</th>
                <th>Customer</th>
                <th>Status</th>
                <th class="text-right">Total (LKR)</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="order in orders.slice(0, 5)" :key="order.id">
                <td class="font-weight-bold text-primary">{{ order.orderNumber }}</td>
                <td>{{ order.customerName }}</td>
                <td>
                  <v-chip size="x-small" color="primary" variant="tonal">{{ order.status }}</v-chip>
                </td>
                <td class="text-right font-weight-medium">{{ formatCurrency(orderTotal(order)) }}</td>
              </tr>
            </tbody>
          </v-table>
        </v-card>
      </v-col>

      <v-col cols="12" lg="5">
        <v-card elevation="0" rounded="lg" class="border">
          <v-card-title class="d-flex align-center justify-space-between pa-4 border-b">
            <span class="text-subtitle-1 font-weight-bold">Low Stock & Reorder Alerts</span>
            <v-btn size="small" variant="text" color="primary" to="/admin/inventory">
              Open Inventory
            </v-btn>
          </v-card-title>
          <v-list v-if="lowStockProducts.length" density="compact" class="pa-2">
            <v-list-item
              v-for="prod in lowStockProducts"
              :key="prod.id"
              class="rounded-lg mb-1 border"
            >
              <template #title>
                <span class="font-weight-medium">{{ prod.name }}</span>
              </template>
              <template #subtitle>
                {{ prod.sku }} • Min Required: {{ prod.minStockLevel }}
              </template>
              <template #append>
                <v-chip size="x-small" :color="prod.stockQty === 0 ? 'error' : 'warning'" variant="tonal">
                  {{ prod.stockQty }} left
                </v-chip>
              </template>
            </v-list-item>
          </v-list>
          <div v-else class="pa-6 text-center text-medium-emphasis">
            All SKU stock levels are healthy.
          </div>
        </v-card>
      </v-col>
    </v-row>
  </v-container>
</template>

<script>
import { orderStore, calculateOrderTotal } from "@/services/orderData";
import { catalogStore } from "@/services/catalogData";
import { supplierStore } from "@/services/supplierData";
import { employeeStore } from "@/services/employeeData";

export default {
  name: "AdminDashboard",
  data() {
    return {
      quickLinks: [
        { label: "Customer Orders", to: "/admin/customer-orders", icon: "mdi-cart-outline", color: "primary" },
        { label: "Inventory", to: "/admin/inventory", icon: "mdi-warehouse", color: "indigo" },
        { label: "GRN Receiving", to: "/admin/grn", icon: "mdi-clipboard-check-outline", color: "teal" },
        { label: "Purchase Orders", to: "/admin/purchase-orders", icon: "mdi-file-document-outline", color: "deep-purple" },
        { label: "Invoices & Pay", to: "/admin/payments", icon: "mdi-cash-register", color: "success" },
        { label: "Business Reports", to: "/admin/reports", icon: "mdi-chart-box-outline", color: "info" },
      ],
    };
  },
  computed: {
    orders() {
      return orderStore.orders;
    },
    products() {
      return catalogStore.products;
    },
    purchaseOrders() {
      return supplierStore.purchaseOrders;
    },
    totalSales() {
      return this.orders
        .filter((o) => o.status !== "Cancelled")
        .reduce((sum, o) => sum + calculateOrderTotal(o), 0);
    },
    lowStockProducts() {
      return this.products.filter((p) => p.stockQty <= p.minStockLevel);
    },
    pendingPOs() {
      return this.purchaseOrders.filter((p) => p.status === "Pending Approval" || p.status === "Draft").length;
    },
    activeSuppliers() {
      return supplierStore.suppliers.filter((s) => s.status === "Active").length;
    },
    activeStaff() {
      return employeeStore.employees.filter((e) => e.status === "Active").length;
    },
  },
  methods: {
    orderTotal(order) {
      return calculateOrderTotal(order);
    },
    formatCurrency(val) {
      return Number(val || 0).toLocaleString("en-LK", {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
      });
    },
  },
};
</script>
