<template>
  <div>
    <v-data-table
      :headers="headers"
      :items="purchaseOrders"
      item-value="id"
      density="comfortable"
      hover
      class="elevation-0"
    >
      <template #item.poNumber="{ item }">
        <span class="font-weight-bold text-primary">{{ item.poNumber }}</span>
      </template>

      <template #item.supplierName="{ item }">
        <div class="font-weight-medium">{{ item.supplierName }}</div>
        <div class="text-caption text-medium-emphasis">{{ item.items.length }} product line(s)</div>
      </template>

      <template #item.totalAmount="{ item }">
        <span class="font-weight-bold">LKR {{ formatCurrency(poTotal(item)) }}</span>
      </template>

      <template #item.availableForInventory="{ item }">
        <v-chip
          size="small"
          :color="item.availableForInventory ? 'success' : 'grey'"
          variant="tonal"
          :prepend-icon="item.availableForInventory ? 'mdi-check-circle-outline' : 'mdi-lock-outline'"
        >
          {{ item.availableForInventory ? "GRN Ready" : "Internal Only" }}
        </v-chip>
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
            v-if="item.status === 'Draft' || item.status === 'Pending Approval'"
            icon="mdi-check-decagram-outline"
            size="small"
            variant="text"
            color="success"
            title="Approve & Release to Inventory"
            @click="$emit('quick-status', { po: item, status: 'Approved' })"
          />
          <v-btn
            v-if="item.status === 'Approved'"
            icon="mdi-send-outline"
            size="small"
            variant="text"
            color="info"
            title="Mark as Sent to Supplier"
            @click="$emit('quick-status', { po: item, status: 'Sent to Supplier' })"
          />
          <v-btn
            icon="mdi-printer-outline"
            size="small"
            variant="text"
            color="secondary"
            title="View / Print Purchase Order"
            @click="$emit('view', item)"
          />
          <v-btn
            icon="mdi-pencil-outline"
            size="small"
            variant="text"
            color="primary"
            title="Edit Purchase Order"
            @click="$emit('edit', item)"
          />
          <v-btn
            icon="mdi-delete-outline"
            size="small"
            variant="text"
            color="error"
            title="Delete Purchase Order"
            @click="confirmDelete(item)"
          />
        </div>
      </template>

      <template #no-data>
        <div class="text-center pa-8 text-medium-emphasis">
          <v-icon icon="mdi-file-document-outline" size="40" class="mb-2" />
          <div>No purchase orders found.</div>
        </div>
      </template>
    </v-data-table>

    <!-- Delete Confirmation Dialog -->
    <v-dialog v-model="deleteDialog" max-width="420">
      <v-card rounded="lg">
        <v-card-title class="text-subtitle-1 font-weight-bold pa-4 border-b">
          Confirm PO Deletion
        </v-card-title>
        <v-card-text class="pa-4">
          Are you sure you want to delete purchase order
          <strong>{{ poToDelete ? poToDelete.poNumber : "" }}</strong>?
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
  name: "PurchaseOrderTable",
  props: {
    purchaseOrders: {
      type: Array,
      required: true,
    },
  },
  emits: ["view", "edit", "quick-status", "delete"],
  data() {
    return {
      deleteDialog: false,
      poToDelete: null,
      headers: [
        { title: "PO Number", key: "poNumber", sortable: true },
        { title: "Supplier", key: "supplierName", sortable: true },
        { title: "Order Date", key: "orderDate", sortable: true },
        { title: "Expected Delivery", key: "expectedDate", sortable: true },
        { title: "Total Value", key: "totalAmount", sortable: false },
        { title: "Inventory Sync", key: "availableForInventory", sortable: true },
        { title: "Status", key: "status", sortable: true },
        { title: "Actions", key: "actions", sortable: false, align: "end" },
      ],
    };
  },
  methods: {
    poTotal(po) {
      return calculatePOTotal(po.items);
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
        "Pending Approval": "warning",
        Approved: "primary",
        "Sent to Supplier": "info",
        "Partially Received": "deep-purple",
        "Fully Received": "success",
        Cancelled: "error",
        Closed: "secondary",
      };
      return map[status] || "default";
    },
    confirmDelete(po) {
      this.poToDelete = po;
      this.deleteDialog = true;
    },
    executeDelete() {
      if (this.poToDelete) {
        this.$emit("delete", this.poToDelete);
      }
      this.deleteDialog = false;
      this.poToDelete = null;
    },
  },
};
</script>
