<template>
  <v-container fluid class="pa-4 pa-md-6">
    <!-- Top Header & Print Action -->
    <v-card elevation="0" rounded="lg" class="border mb-4">
      <v-card-title class="d-flex flex-wrap align-center justify-space-between ga-3 pa-4">
        <div>
          <div class="text-h6 font-weight-bold">Business Intelligence & Operational Reports</div>
          <div class="text-caption text-medium-emphasis">
            Live consolidated analytics across Sales Orders, Inventory Stock, Procurement POs, and Catalog Value
          </div>
        </div>
        <v-btn color="primary" variant="flat" prepend-icon="mdi-printer" class="no-print" @click="printReport">
          Print / Save PDF
        </v-btn>
      </v-card-title>
    </v-card>

    <!-- Executive KPI Strip -->
    <v-row class="mb-4" dense>
      <v-col cols="12" sm="6" md="3">
        <v-card elevation="0" rounded="lg" class="border pa-4">
          <div class="text-caption text-medium-emphasis">Gross Sales Volume</div>
          <div class="text-h6 font-weight-bold text-primary mt-1">LKR {{ formatCurrency(totalSales) }}</div>
          <div class="text-caption text-success mt-1">{{ orders.length }} customer orders</div>
        </v-card>
      </v-col>
      <v-col cols="12" sm="6" md="3">
        <v-card elevation="0" rounded="lg" class="border pa-4">
          <div class="text-caption text-medium-emphasis">Procurement Spend (POs)</div>
          <div class="text-h6 font-weight-bold text-deep-purple mt-1">LKR {{ formatCurrency(totalPOValue) }}</div>
          <div class="text-caption text-medium-emphasis mt-1">{{ purchaseOrders.length }} purchase orders</div>
        </v-card>
      </v-col>
      <v-col cols="12" sm="6" md="3">
        <v-card elevation="0" rounded="lg" class="border pa-4">
          <div class="text-caption text-medium-emphasis">Catalog Inventory Valuation</div>
          <div class="text-h6 font-weight-bold text-success mt-1">LKR {{ formatCurrency(catalogValuation) }}</div>
          <div class="text-caption text-warning mt-1">{{ lowStockProducts.length }} low/out of stock SKU(s)</div>
        </v-card>
      </v-col>
      <v-col cols="12" sm="6" md="3">
        <v-card elevation="0" rounded="lg" class="border pa-4">
          <div class="text-caption text-medium-emphasis">Active Promotions</div>
          <div class="text-h6 font-weight-bold text-info mt-1">{{ activePromotions }} Campaigns</div>
          <div class="text-caption text-medium-emphasis mt-1">{{ totalRedemptions }} total redemptions</div>
        </v-card>
      </v-col>
    </v-row>

    <!-- Tabbed Operational Reports -->
    <v-card elevation="0" rounded="lg" class="border">
      <v-tabs v-model="activeTab" color="primary" class="border-b no-print">
        <v-tab value="sales" prepend-icon="mdi-cart-outline">Sales & Fulfillment</v-tab>
        <v-tab value="inventory" prepend-icon="mdi-warehouse">Inventory & Low Stock</v-tab>
        <v-tab value="procurement" prepend-icon="mdi-truck-delivery-outline">Suppliers & Procurement</v-tab>
      </v-tabs>

      <v-window v-model="activeTab">
        <!-- Sales Report -->
        <v-window-item value="sales">
          <div class="pa-4">
            <div class="text-subtitle-1 font-weight-bold mb-3">Customer Order Summary</div>
            <v-data-table :headers="salesHeaders" :items="orderRows" density="comfortable" class="elevation-0">
              <template #item.total="{ item }">
                <span class="font-weight-bold">LKR {{ formatCurrency(item.total) }}</span>
              </template>
              <template #item.status="{ item }">
                <v-chip size="small" color="primary" variant="tonal">{{ item.status }}</v-chip>
              </template>
            </v-data-table>
          </div>
        </v-window-item>

        <!-- Inventory Report -->
        <v-window-item value="inventory">
          <div class="pa-4">
            <div class="text-subtitle-1 font-weight-bold mb-3">SKU Stock Valuation & Reorder Alert List</div>
            <v-data-table :headers="inventoryHeaders" :items="productRows" density="comfortable" class="elevation-0">
              <template #item.valuation="{ item }">
                <span class="font-weight-bold">LKR {{ formatCurrency(item.valuation) }}</span>
              </template>
              <template #item.health="{ item }">
                <v-chip size="small" :color="item.health === 'Healthy' ? 'success' : 'error'" variant="tonal">
                  {{ item.health }}
                </v-chip>
              </template>
            </v-data-table>
          </div>
        </v-window-item>

        <!-- Procurement Report -->
        <v-window-item value="procurement">
          <div class="pa-4">
            <div class="text-subtitle-1 font-weight-bold mb-3">Purchase Order Spend by Supplier</div>
            <v-data-table :headers="poHeaders" :items="poRows" density="comfortable" class="elevation-0">
              <template #item.total="{ item }">
                <span class="font-weight-bold">LKR {{ formatCurrency(item.total) }}</span>
              </template>
              <template #item.status="{ item }">
                <v-chip size="small" color="info" variant="tonal">{{ item.status }}</v-chip>
              </template>
            </v-data-table>
          </div>
        </v-window-item>
      </v-window>
    </v-card>
  </v-container>
</template>

<script>
import { orderStore, calculateOrderTotal } from "@/services/orderData";
import { supplierStore, calculatePOTotal } from "@/services/supplierData";
import { catalogStore } from "@/services/catalogData";
import { promotionStore } from "@/services/promotionData";

export default {
  name: "ReportingModuleIndex",
  data() {
    return {
      activeTab: "sales",
      salesHeaders: [
        { title: "Order #", key: "orderNumber" },
        { title: "Customer", key: "customerName" },
        { title: "Date", key: "orderDate" },
        { title: "Payment", key: "paymentStatus" },
        { title: "Fulfillment", key: "status" },
        { title: "Total", key: "total" },
      ],
      inventoryHeaders: [
        { title: "SKU", key: "sku" },
        { title: "Product", key: "name" },
        { title: "Stock Qty", key: "stockQty" },
        { title: "Min Level", key: "minStockLevel" },
        { title: "Stock Health", key: "health" },
        { title: "Retail Valuation", key: "valuation" },
      ],
      poHeaders: [
        { title: "PO #", key: "poNumber" },
        { title: "Supplier", key: "supplierName" },
        { title: "Order Date", key: "orderDate" },
        { title: "Expected", key: "expectedDate" },
        { title: "Status", key: "status" },
        { title: "PO Value", key: "total" },
      ],
    };
  },
  computed: {
    orders() {
      return orderStore.orders;
    },
    purchaseOrders() {
      return supplierStore.purchaseOrders;
    },
    products() {
      return catalogStore.products;
    },
    totalSales() {
      return this.orders
        .filter((o) => o.status !== "Cancelled")
        .reduce((sum, o) => sum + calculateOrderTotal(o), 0);
    },
    totalPOValue() {
      return this.purchaseOrders
        .filter((p) => p.status !== "Cancelled")
        .reduce((sum, p) => sum + calculatePOTotal(p.items), 0);
    },
    catalogValuation() {
      return this.products.reduce(
        (sum, p) => sum + Number(p.stockQty || 0) * Number(p.sellingPrice || 0),
        0
      );
    },
    lowStockProducts() {
      return this.products.filter((p) => p.stockQty <= p.minStockLevel);
    },
    activePromotions() {
      return promotionStore.promotions.filter((p) => p.status === "Active").length;
    },
    totalRedemptions() {
      return promotionStore.promotions.reduce((sum, p) => sum + Number(p.usageCount || 0), 0);
    },
    orderRows() {
      return this.orders.map((o) => ({ ...o, total: calculateOrderTotal(o) }));
    },
    productRows() {
      return this.products.map((p) => ({
        ...p,
        valuation: Number(p.stockQty || 0) * Number(p.sellingPrice || 0),
        health: p.stockQty <= p.minStockLevel ? "Reorder Needed" : "Healthy",
      }));
    },
    poRows() {
      return this.purchaseOrders.map((p) => ({ ...p, total: calculatePOTotal(p.items) }));
    },
  },
  methods: {
    formatCurrency(val) {
      return Number(val || 0).toLocaleString("en-LK", {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
      });
    },
    printReport() {
      window.print();
    },
  },
};
</script>

<style scoped>
@media print {
  .no-print {
    display: none !important;
  }
}
</style>
