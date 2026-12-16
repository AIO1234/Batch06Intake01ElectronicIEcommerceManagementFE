<template>
  <!-- Customer Payments Data Table Component (Child of PaymentModule/index.vue, Parent of UpdatePayment & PaymentReceipt) -->
  <div>
    <v-card class="pa-4 rounded-lg" elevation="2">
      <v-data-table
        :items="items"
        :headers="headers"
        :loading="loading"
        item-value="id"
      >
        <template
          v-for="header in headers"
          :key="header.value"
          v-slot:[`item.${header.value}`]="props"
        >
          <!-- Receipt & Invoice Number -->
          <div v-if="header.value === 'receipt_no'">
            <div class="font-weight-bold text-primary">{{ props.item.receipt_no }}</div>
            <div class="text-caption text-grey-darken-1">{{ props.item.invoice_no }}</div>
          </div>

          <!-- Linked Customer Order ID -->
          <div v-if="header.value === 'order_id'" class="font-weight-medium">
            {{ props.item.order_id }}
          </div>

          <!-- Customer Name & Contact -->
          <div v-if="header.value === 'customer_name'">
            <div class="font-weight-medium">{{ props.item.customer_name }}</div>
            <div v-if="props.item.customer_phone" class="text-caption text-grey-darken-1">
              {{ props.item.customer_phone }}
            </div>
          </div>

          <!-- Invoice Total Amount -->
          <div v-if="header.value === 'invoice_total'">
            Rs. {{ formatAmount(props.item.invoice_total) }}
          </div>

          <!-- Paid Amount -->
          <div v-if="header.value === 'amount_paid'" class="font-weight-bold text-green-darken-2">
            Rs. {{ formatAmount(props.item.amount_paid) }}
          </div>

          <!-- Auto-Calculated Outstanding Balance (FR-10.4) -->
          <div v-if="header.value === 'balance'">
            <span
              :class="getOutstandingBalance(props.item) > 0 ? 'font-weight-bold text-red-darken-2' : 'text-grey-darken-1'"
            >
              Rs. {{ formatAmount(getOutstandingBalance(props.item)) }}
            </span>
          </div>

          <!-- Payment Method & Date -->
          <div v-if="header.value === 'payment_method'">
            <div class="font-weight-medium">{{ props.item.payment_method }}</div>
            <div class="text-caption text-grey-darken-1">{{ props.item.payment_date }}</div>
          </div>

          <!-- Payment Status Chip (FR-10.7) -->
          <div v-if="header.value === 'status'">
            <v-chip
              size="small"
              :color="getStatusColor(props.item.status)"
              variant="flat"
              class="font-weight-bold"
            >
              {{ props.item.status }}
            </v-chip>
          </div>

          <!-- Action Buttons: Receipt / Edit / Delete -->
          <div v-if="header.value === 'action'" class="d-flex align-center ga-2 py-2">
            <v-btn
              size="small"
              color="primary"
              variant="tonal"
              prepend-icon="mdi-receipt-text-outline"
              style="text-transform: capitalize"
              @click="openReceiptDialog(props.item)"
            >
              Receipt
            </v-btn>

            <v-btn
              size="small"
              color="success"
              style="text-transform: capitalize"
              @click="openEditForm(props.item)"
            >
              Edit
            </v-btn>

            <v-btn
              size="small"
              color="red"
              style="text-transform: capitalize"
              @click="openDeleteDialog(props.item)"
            >
              Delete
            </v-btn>
          </div>
        </template>
      </v-data-table>
    </v-card>

    <!-- Payment Confirmation & Receipt Dialog (FR-10.9) -->
    <v-dialog v-model="showReceiptDialog" max-width="640px">
      <v-card class="form rounded-lg" elevation="6">
        <v-card-title class="d-flex justify-space-between align-center pa-4 bg-grey-lighten-4">
          <span class="header text-h6">Payment Confirmation &amp; Receipt</span>
          <v-btn icon variant="text" class="icon_btn" @click="showReceiptDialog = false">
            <v-icon color="primary">mdi-close</v-icon>
          </v-btn>
        </v-card-title>
        <v-divider></v-divider>
        <v-card-text class="pa-5">
          <PaymentReceipt
            :payment="selectedItem"
            @close="showReceiptDialog = false"
          />
        </v-card-text>
      </v-card>
    </v-dialog>

    <!-- Edit Payment Card Popup Dialog -->
    <v-dialog v-model="showEditForm" max-width="680px" persistent>
      <v-card class="form rounded-lg" elevation="6">
        <v-card-title class="d-flex justify-space-between align-center pa-5 bg-grey-lighten-4">
          <div>
            <span class="header text-h6">Update Payment Record</span>
            <div class="text-caption text-grey-darken-1 font-weight-regular">
              Update payment amount, method, reference number, or process a refund.
            </div>
          </div>
          <v-btn icon variant="text" class="icon_btn" @click="closeEditForm">
            <v-icon color="primary">mdi-close</v-icon>
          </v-btn>
        </v-card-title>
        <v-divider></v-divider>
        <v-card-text class="pt-4">
          <UpdatePayment
            :selectedItem="selectedItem"
            @closeModal="closeEditForm"
            @updated="handleUpdatePayment"
          />
        </v-card-text>
      </v-card>
    </v-dialog>

    <!-- Delete Confirmation Popup Dialog (Inside Table.vue per tutor standard) -->
    <v-dialog v-model="showDeleteDialog" max-width="450px" persistent>
      <v-card class="form rounded-lg pa-2" elevation="6">
        <v-card-title class="d-flex justify-space-between align-center">
          <span class="header text-h6 text-red">Delete Payment Record</span>
          <v-btn icon variant="text" class="icon_btn" @click="showDeleteDialog = false">
            <v-icon color="grey-darken-1">mdi-close</v-icon>
          </v-btn>
        </v-card-title>
        <v-card-text class="pt-2 pb-4 text-body-1">
          Are you sure you want to remove payment receipt
          <strong>{{ selectedItem.receipt_no }}</strong>
          for order <strong>{{ selectedItem.order_id }}</strong>
          ({{ selectedItem.customer_name }})?
          <v-alert
            v-if="selectedItem.status === 'Paid'"
            type="warning"
            variant="tonal"
            density="compact"
            class="mt-3 text-caption"
          >
            Note (BR-10): This payment is already marked <strong>Paid</strong>. For audit accuracy, consider updating its status to <strong>Refunded</strong> instead of deleting.
          </v-alert>
        </v-card-text>
        <v-card-actions class="justify-end ga-2 px-4 pb-4">
          <v-btn
            variant="outlined"
            color="grey-darken-1"
            style="text-transform: capitalize"
            @click="showDeleteDialog = false"
          >
            Cancel
          </v-btn>
          <v-btn
            variant="flat"
            color="red"
            style="text-transform: capitalize"
            @click="confirmDeletePayment()"
          >
            Delete
          </v-btn>
        </v-card-actions>
      </v-card>
    </v-dialog>
  </div>
</template>

<script>
import UpdatePayment from "@/views/PaymentModule/Components/UpdatePayment.vue";
import PaymentReceipt from "@/views/PaymentModule/Components/PaymentReceipt.vue";

export default {
  name: "PaymentTable",
  components: {
    UpdatePayment,
    PaymentReceipt,
  },

  props: {
    items: {
      type: Array,
      default: () => [],
    },
    loading: {
      type: Boolean,
      default: false,
    },
  },

  emits: ["updated", "deleted"],

  data() {
    return {
      showReceiptDialog: false,
      showEditForm: false,
      showDeleteDialog: false,
      selectedItem: {},
      headers: [
        { title: "Receipt / Invoice", value: "receipt_no" },
        { title: "Order ID", value: "order_id" },
        { title: "Customer", value: "customer_name" },
        { title: "Invoice Total", value: "invoice_total" },
        { title: "Paid Amount", value: "amount_paid" },
        { title: "Balance", value: "balance" },
        { title: "Method & Date", value: "payment_method" },
        { title: "Status", value: "status" },
        { title: "Action", value: "action" },
      ],
    };
  },

  methods: {
    // Calculate remaining unpaid balance (0 if refunded or fully settled)
    getOutstandingBalance(item) {
      if (!item || item.status === "Refunded") return 0;
      const balance = Number(item.invoice_total || 0) - Number(item.amount_paid || 0);
      return balance > 0 ? balance : 0;
    },

    // Format numbers as Sri Lankan Rupees
    formatAmount(value) {
      return Number(value || 0).toLocaleString("en-LK", {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
      });
    },

    // Return Vuetify color for each payment status badge
    getStatusColor(status) {
      if (status === "Paid") return "green-darken-1";
      if (status === "Partially Paid") return "orange-darken-2";
      if (status === "Refunded") return "purple-darken-1";
      return "red-darken-1";
    },

    // Open Payment Confirmation & Receipt modal
    openReceiptDialog(item) {
      this.selectedItem = { ...item };
      this.showReceiptDialog = true;
    },

    // Open Edit Payment modal and pass selectedItem via props
    openEditForm(item) {
      this.selectedItem = { ...item };
      this.showEditForm = true;
    },

    // Close Edit Payment modal
    closeEditForm() {
      this.showEditForm = false;
    },

    // Forward updated payment object up to parent index.vue
    handleUpdatePayment(updatedItem) {
      this.showEditForm = false;
      this.$emit("updated", updatedItem);
    },

    // Open Delete Confirmation modal inside Table.vue
    openDeleteDialog(item) {
      this.selectedItem = { ...item };
      this.showDeleteDialog = true;
    },

    // Confirm deletion and emit id to parent index.vue
    confirmDeletePayment() {
      this.showDeleteDialog = false;
      this.$emit("deleted", this.selectedItem.id);
    },
  },
};
</script>
