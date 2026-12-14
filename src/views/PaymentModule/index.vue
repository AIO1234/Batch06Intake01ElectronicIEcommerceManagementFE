<template>
  <!-- Customer Payment Management Parent View (FR-10) -->
  <div class="payment-module">
    <!-- Top Action Bar & Search / Filter Controls -->
    <v-card class="filter-bar pa-4 mb-5" elevation="1">
      <v-row align="center" dense>
        <!-- Search by Receipt No, Invoice No, Order ID, or Customer Name -->
        <v-col cols="12" md="4">
          <v-text-field
            v-model="search"
            label="Search by Order ID, Invoice, Receipt, or Customer"
            prepend-inner-icon="mdi-magnify"
            variant="outlined"
            density="compact"
            hide-details
            clearable
          ></v-text-field>
        </v-col>

        <!-- Filter by Payment Status (FR-10.7) -->
        <v-col cols="12" sm="6" md="2">
          <v-select
            v-model="statusFilter"
            :items="statusOptions"
            label="Payment Status"
            variant="outlined"
            density="compact"
            hide-details
          ></v-select>
        </v-col>

        <!-- Filter by Payment Method (FR-10.6) -->
        <v-col cols="12" sm="6" md="3">
          <v-select
            v-model="methodFilter"
            :items="methodOptions"
            label="Payment Method"
            variant="outlined"
            density="compact"
            hide-details
          ></v-select>
        </v-col>

        <!-- Primary Action: Record New Customer Payment -->
        <v-col cols="12" md="3" class="d-flex justify-md-end">
          <v-btn
            color="primary"
            class="add_button"
            prepend-icon="mdi-cash-plus"
            @click="openCreateForm()"
          >
            <span class="text">Record Payment</span>
          </v-btn>
        </v-col>
      </v-row>
    </v-card>

    <!-- Financial KPI Summary Cards (FR-10.4 & FR-10.10) -->
    <v-row class="mb-4">
      <v-col cols="12" sm="6" lg="3">
        <v-card class="kpi-card pa-4" elevation="1">
          <div class="d-flex justify-space-between align-center">
            <div>
              <div class="kpi-label">Total Collected</div>
              <div class="kpi-value text-green-darken-2 mt-1">
                Rs. {{ formatAmount(totalCollected) }}
              </div>
              <div class="text-caption text-grey-darken-1 mt-1">
                Verified non-refunded receipts
              </div>
            </div>
            <v-avatar color="green-lighten-5" size="46">
              <v-icon color="green-darken-2">mdi-cash-check</v-icon>
            </v-avatar>
          </div>
        </v-card>
      </v-col>

      <v-col cols="12" sm="6" lg="3">
        <v-card class="kpi-card pa-4" elevation="1">
          <div class="d-flex justify-space-between align-center">
            <div>
              <div class="kpi-label">Outstanding Balance</div>
              <div class="kpi-value text-red-darken-2 mt-1">
                Rs. {{ formatAmount(totalOutstanding) }}
              </div>
              <div class="text-caption text-grey-darken-1 mt-1">
                Pending across open orders
              </div>
            </div>
            <v-avatar color="red-lighten-5" size="46">
              <v-icon color="red-darken-2">mdi-clock-alert-outline</v-icon>
            </v-avatar>
          </div>
        </v-card>
      </v-col>

      <v-col cols="12" sm="6" lg="3">
        <v-card class="kpi-card pa-4" elevation="1">
          <div class="d-flex justify-space-between align-center">
            <div>
              <div class="kpi-label">Fully Paid Orders</div>
              <div class="kpi-value text-primary mt-1">
                {{ paidCount }} Orders
              </div>
              <div class="text-caption text-grey-darken-1 mt-1">
                Receipts issued &amp; settled
              </div>
            </div>
            <v-avatar color="blue-lighten-5" size="46">
              <v-icon color="primary">mdi-receipt-text-check-outline</v-icon>
            </v-avatar>
          </div>
        </v-card>
      </v-col>

      <v-col cols="12" sm="6" lg="3">
        <v-card class="kpi-card pa-4" elevation="1">
          <div class="d-flex justify-space-between align-center">
            <div>
              <div class="kpi-label">Partial / Unpaid</div>
              <div class="kpi-value text-orange-darken-3 mt-1">
                {{ pendingCount }} Orders
              </div>
              <div class="text-caption text-grey-darken-1 mt-1">
                Follow-up required
              </div>
            </div>
            <v-avatar color="orange-lighten-5" size="46">
              <v-icon color="orange-darken-3">mdi-progress-clock</v-icon>
            </v-avatar>
          </div>
        </v-card>
      </v-col>
    </v-row>

    <!-- Child Component: Payments Data Table -->
    <PaymentTable
      ref="paymentTable"
      :items="filteredPayments"
      :loading="loading"
      @updated="handlePaymentUpdated"
      @deleted="handlePaymentDeleted"
    />

    <!-- Record Payment Card Popup Dialog -->
    <v-dialog v-model="showForm" max-width="680px" persistent>
      <v-card class="form rounded-lg" elevation="6">
        <v-card-title class="d-flex justify-space-between align-center pa-5 bg-grey-lighten-4">
          <div>
            <span class="header text-h6">Record Customer Payment</span>
            <div class="text-caption text-grey-darken-1 font-weight-regular">
              Fields marked with <span class="text-red font-weight-bold">*</span> are required. Other fields are optional (not mandatory).
            </div>
          </div>
          <v-btn icon variant="text" class="icon_btn" @click="closeAddForm">
            <v-icon color="primary">mdi-close</v-icon>
          </v-btn>
        </v-card-title>

        <v-divider></v-divider>

        <v-card-text class="pt-4">
          <AddPayment
            @closeForm="closeAddForm"
            @saved="handlePaymentAdded"
          />
        </v-card-text>
      </v-card>
    </v-dialog>

    <!-- Status Notification Snackbar -->
    <v-snackbar
      v-model="snackbar.show"
      :color="snackbar.color"
      location="top right"
      timeout="3500"
    >
      <div class="d-flex align-center">
        <v-icon start>mdi-check-circle-outline</v-icon>
        <span>{{ snackbar.message }}</span>
      </div>
    </v-snackbar>
  </div>
</template>

<script>
import PaymentTable from "@/views/PaymentModule/Components/Table.vue";
import AddPayment from "@/views/PaymentModule/Components/AddPayment.vue";

export default {
  name: "PaymentModuleIndex",
  components: {
    PaymentTable,
    AddPayment,
  },

  data() {
    return {
      showForm: false,
      loading: false,
      search: "",
      statusFilter: "All",
      methodFilter: "All",
      statusOptions: ["All", "Paid", "Partially Paid", "Unpaid", "Refunded"],
      methodOptions: ["All", "Cash", "Bank Transfer", "Card Payment", "Online / QR"],
      snackbar: {
        show: false,
        message: "",
        color: "success",
      },
      // Sample customer payment records aligned with SRS FR-10 (ready for Laravel API integration)
      payments: [
        {
          id: 1,
          receipt_no: "RCP-2026-0001",
          invoice_no: "INV-2026-0101",
          order_id: "ORD-2026-0045",
          customer_name: "Kirana Sankalpa",
          customer_phone: "+94 77 123 4567",
          invoice_total: 425000,
          amount_paid: 425000,
          payment_method: "Bank Transfer",
          payment_date: "2026-12-08",
          reference_no: "BOC-TRF-884920",
          status: "Paid",
          recorded_by: "Shashi Martenstyne",
          remarks: "Full settlement verified via bank statement",
        },
        {
          id: 2,
          receipt_no: "RCP-2026-0002",
          invoice_no: "INV-2026-0102",
          order_id: "ORD-2026-0048",
          customer_name: "Kamala Silva",
          customer_phone: "+94 71 987 6543",
          invoice_total: 150000,
          amount_paid: 90000,
          payment_method: "Card Payment",
          payment_date: "2026-12-09",
          reference_no: "VISA-AUTH-44102",
          status: "Partially Paid",
          recorded_by: "Shashi Martenstyne",
          remarks: "Balance Rs. 60,000 due upon delivery",
        },
        {
          id: 3,
          receipt_no: "RCP-2026-0003",
          invoice_no: "INV-2026-0103",
          order_id: "ORD-2026-0051",
          customer_name: "Nimal Perera",
          customer_phone: "+94 76 554 1122",
          invoice_total: 98500,
          amount_paid: 0,
          payment_method: "Cash",
          payment_date: "2026-12-10",
          reference_no: "",
          status: "Unpaid",
          recorded_by: "Admin Staff",
          remarks: "Invoice issued, awaiting customer payment",
        },
        {
          id: 4,
          receipt_no: "RCP-2026-0004",
          invoice_no: "INV-2026-0104",
          order_id: "ORD-2026-0052",
          customer_name: "Tharushi Fernando",
          customer_phone: "+94 77 889 3344",
          invoice_total: 34500,
          amount_paid: 34500,
          payment_method: "Online / QR",
          payment_date: "2026-12-07",
          reference_no: "LANKAQR-77319",
          status: "Refunded",
          recorded_by: "Shashi Martenstyne",
          remarks: "Order cancelled by customer — full refund processed",
        },
      ],
    };
  },

  computed: {
    // Filter payments by search query, payment status, and payment method
    filteredPayments() {
      const q = (this.search || "").trim().toLowerCase();
      return this.payments.filter((item) => {
        const matchesSearch =
          !q ||
          (item.receipt_no && item.receipt_no.toLowerCase().includes(q)) ||
          (item.invoice_no && item.invoice_no.toLowerCase().includes(q)) ||
          (item.order_id && item.order_id.toLowerCase().includes(q)) ||
          (item.customer_name && item.customer_name.toLowerCase().includes(q)) ||
          (item.reference_no && item.reference_no.toLowerCase().includes(q));

        const matchesStatus =
          this.statusFilter === "All" || item.status === this.statusFilter;

        const matchesMethod =
          this.methodFilter === "All" || item.payment_method === this.methodFilter;

        return matchesSearch && matchesStatus && matchesMethod;
      });
    },

    // Sum of all collected payments (excluding refunded transactions per FR-10.13)
    totalCollected() {
      return this.payments
        .filter((p) => p.status !== "Refunded")
        .reduce((sum, p) => sum + Number(p.amount_paid || 0), 0);
    },

    // Total outstanding balance across non-refunded invoices (FR-10.4)
    totalOutstanding() {
      return this.payments
        .filter((p) => p.status !== "Refunded")
        .reduce((sum, p) => {
          const bal = Number(p.invoice_total || 0) - Number(p.amount_paid || 0);
          return sum + (bal > 0 ? bal : 0);
        }, 0);
    },

    paidCount() {
      return this.payments.filter((p) => p.status === "Paid").length;
    },

    pendingCount() {
      return this.payments.filter(
        (p) => p.status === "Partially Paid" || p.status === "Unpaid"
      ).length;
    },
  },

  async created() {
    await this.getPayments();
  },

  methods: {
    // Ready for Laravel REST API connection (GET /api/payments)
    async getPayments() {
      this.loading = false;
    },

    // Format Sri Lankan Rupee currency values cleanly
    formatAmount(value) {
      return Number(value || 0).toLocaleString("en-LK", {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
      });
    },

    // Open Add Payment popup dialog
    openCreateForm() {
      this.showForm = true;
    },

    // Close Add Payment popup dialog
    closeAddForm() {
      this.showForm = false;
    },

    // Handle emitted 'saved' event from AddPayment child component
    handlePaymentAdded(newPayment) {
      const nextId = this.payments.length
        ? Math.max(...this.payments.map((p) => p.id)) + 1
        : 1;
      const padded = String(nextId).padStart(4, "0");

      const record = {
        id: nextId,
        receipt_no: `RCP-2026-${padded}`,
        invoice_no: newPayment.invoice_no || `INV-2026-01${padded.slice(-2)}`,
        ...newPayment,
      };

      this.payments.unshift(record);
      this.showForm = false;
      this.showToast(`Payment ${record.receipt_no} recorded successfully!`, "success");
    },

    // Handle emitted 'updated' event from PaymentTable child component
    handlePaymentUpdated(updatedItem) {
      const idx = this.payments.findIndex((p) => p.id === updatedItem.id);
      if (idx !== -1) {
        this.payments.splice(idx, 1, { ...updatedItem });
      }
      this.showToast(`Payment ${updatedItem.receipt_no} updated successfully!`, "info");
    },

    // Handle emitted 'deleted' event from PaymentTable child component
    handlePaymentDeleted(paymentId) {
      this.payments = this.payments.filter((p) => p.id !== paymentId);
      this.showToast("Payment record removed.", "red-darken-1");
    },

    showToast(message, color) {
      this.snackbar.message = message;
      this.snackbar.color = color;
      this.snackbar.show = true;
    },
  },
};
</script>

<style lang="scss" scoped>
@use "@/assets/scss/payment.scss";
</style>
