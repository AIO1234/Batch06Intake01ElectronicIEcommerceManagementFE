<template>
  <div>
    <v-data-table
      :headers="headers"
      :items="orders"
      item-value="id"
      density="comfortable"
      hover
      class="elevation-0"
    >
      <template #item.orderNumber="{ item }">
        <span class="font-weight-bold text-primary">{{ item.orderNumber }}</span>
        <div class="text-caption text-medium-emphasis">{{ item.orderDate }}</div>
      </template>

      <template #item.customerName="{ item }">
        <div class="font-weight-medium">{{ item.customerName }}</div>
        <div class="text-caption text-medium-emphasis">{{ item.customerPhone }}</div>
      </template>

      <template #item.totalAmount="{ item }">
        <div class="font-weight-bold">LKR {{ formatCurrency(orderTotal(item)) }}</div>
        <div class="text-caption text-medium-emphasis">{{ item.items.length }} item(s)</div>
      </template>

      <template #item.paymentStatus="{ item }">
        <v-chip
          size="small"
          :color="item.paymentStatus === 'Paid' ? 'success' : item.paymentStatus === 'Partial' ? 'warning' : 'error'"
          variant="tonal"
        >
          {{ item.paymentStatus }}
        </v-chip>
      </template>

      <template #item.courier="{ item }">
        <div v-if="item.courier" class="text-body-2 font-weight-medium">{{ item.courier }}</div>
        <div v-if="item.trackingNumber" class="text-caption text-medium-emphasis">
          #{{ item.trackingNumber }}
        </div>
        <span v-if="!item.courier && !item.trackingNumber" class="text-caption text-medium-emphasis">
          Unassigned
        </span>
      </template>

      <template #item.status="{ item }">
        <v-chip
          size="small"
          :color="statusColor(item.status)"
          variant="tonal"
          class="font-weight-medium"
        >
          {{ item.status }}
        </v-chip>
      </template>

      <template #item.actions="{ item }">
        <div class="d-flex align-center justify-end ga-1">
          <v-btn
            v-if="nextFulfillmentStep(item.status)"
            :icon="nextFulfillmentStep(item.status).icon"
            size="small"
            variant="text"
            :color="nextFulfillmentStep(item.status).color"
            :title="nextFulfillmentStep(item.status).label"
            @click="$emit('advance-status', { order: item, nextStatus: nextFulfillmentStep(item.status).status })"
          />
          <v-btn
            icon="mdi-printer-outline"
            size="small"
            variant="text"
            color="secondary"
            title="View / Print Order & Dispatch Slip"
            @click="$emit('view', item)"
          />
          <v-btn
            icon="mdi-pencil-outline"
            size="small"
            variant="text"
            color="primary"
            title="Manage Fulfillment & Tracking"
            @click="$emit('edit', item)"
          />
          <v-btn
            icon="mdi-delete-outline"
            size="small"
            variant="text"
            color="error"
            title="Delete Order"
            @click="confirmDelete(item)"
          />
        </div>
      </template>

      <template #no-data>
        <div class="text-center pa-8 text-medium-emphasis">
          <v-icon icon="mdi-cart-off" size="40" class="mb-2" />
          <div>No customer orders match your current filters.</div>
        </div>
      </template>
    </v-data-table>

    <!-- Delete Confirmation -->
    <v-dialog v-model="deleteDialog" max-width="420">
      <v-card rounded="lg">
        <v-card-title class="text-subtitle-1 font-weight-bold pa-4 border-b">
          Confirm Order Deletion
        </v-card-title>
        <v-card-text class="pa-4">
          Are you sure you want to delete order
          <strong>{{ orderToDelete ? orderToDelete.orderNumber : "" }}</strong>?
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
import { calculateOrderTotal } from "@/services/orderData";

export default {
  name: "OrderTable",
  props: {
    orders: {
      type: Array,
      required: true,
    },
  },
  emits: ["view", "edit", "advance-status", "delete"],
  data() {
    return {
      deleteDialog: false,
      orderToDelete: null,
      headers: [
        { title: "Order #", key: "orderNumber", sortable: true },
        { title: "Customer", key: "customerName", sortable: true },
        { title: "Total", key: "totalAmount", sortable: false },
        { title: "Payment", key: "paymentStatus", sortable: true },
        { title: "Dispatch / Tracking", key: "courier", sortable: false },
        { title: "Fulfillment Status", key: "status", sortable: true },
        { title: "Actions", key: "actions", sortable: false, align: "end" },
      ],
    };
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
    statusColor(status) {
      const map = {
        Draft: "grey",
        Pending: "warning",
        Confirmed: "info",
        Processing: "deep-purple",
        Shipped: "primary",
        Delivered: "success",
        Cancelled: "error",
      };
      return map[status] || "default";
    },
    nextFulfillmentStep(status) {
      const flow = {
        Pending: { status: "Confirmed", label: "Confirm Order", icon: "mdi-check-circle-outline", color: "info" },
        Confirmed: { status: "Processing", label: "Start Packing / Processing", icon: "mdi-package-variant", color: "deep-purple" },
        Processing: { status: "Shipped", label: "Dispatch / Mark Shipped", icon: "mdi-truck-fast-outline", color: "primary" },
        Shipped: { status: "Delivered", label: "Mark as Delivered", icon: "mdi-check-all", color: "success" },
      };
      return flow[status] || null;
    },
    confirmDelete(order) {
      this.orderToDelete = order;
      this.deleteDialog = true;
    },
    executeDelete() {
      if (this.orderToDelete) {
        this.$emit("delete", this.orderToDelete);
      }
      this.deleteDialog = false;
      this.orderToDelete = null;
    },
  },
};
</script>
