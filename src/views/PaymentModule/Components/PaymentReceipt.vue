<template>
  <!-- Printable Payment Confirmation & Receipt Component (FR-10.9) -->
  <div>
    <div id="cartel-receipt-area" class="receipt-paper">
      <!-- Receipt Brand Header -->
      <div class="receipt-brand-header">
        <div>
          <img
            :src="logoLight"
            alt="CARTEL"
            class="receipt-logo"
            style="height: 34px; max-width: 170px; width: auto; object-fit: contain; display: block;"
          />
          <div class="text-caption text-grey-darken-1 mt-1">
            Official Payment Confirmation &amp; Customer Receipt
          </div>
        </div>
        <div class="text-right">
          <div class="text-subtitle-1 font-weight-bold text-primary">
            {{ payment.receipt_no }}
          </div>
          <span
            class="receipt-stamp mt-1"
            :style="statusStampStyle"
          >
            {{ payment.status }}
          </span>
        </div>
      </div>

      <!-- Transaction Metadata Grid -->
      <v-row dense class="text-body-2">
        <v-col cols="6" class="mb-2">
          <div class="text-caption text-grey-darken-1">Customer Name</div>
          <div class="font-weight-bold">{{ payment.customer_name }}</div>
          <div v-if="payment.customer_phone" class="text-caption text-grey-darken-1">
            {{ payment.customer_phone }}
          </div>
        </v-col>

        <v-col cols="6" class="mb-2 text-right">
          <div class="text-caption text-grey-darken-1">Payment Date</div>
          <div class="font-weight-bold">{{ payment.payment_date }}</div>
        </v-col>

        <v-col cols="6" class="mb-2">
          <div class="text-caption text-grey-darken-1">Order Reference</div>
          <div class="font-weight-bold">{{ payment.order_id }}</div>
        </v-col>

        <v-col cols="6" class="mb-2 text-right">
          <div class="text-caption text-grey-darken-1">Invoice Number</div>
          <div class="font-weight-bold">{{ payment.invoice_no }}</div>
        </v-col>

        <v-col cols="6" class="mb-2">
          <div class="text-caption text-grey-darken-1">Payment Method</div>
          <div class="font-weight-medium">{{ payment.payment_method }}</div>
        </v-col>

        <v-col cols="6" class="mb-2 text-right">
          <div class="text-caption text-grey-darken-1">Transaction Reference</div>
          <div class="font-weight-medium">{{ payment.reference_no || "N/A" }}</div>
        </v-col>
      </v-row>

      <!-- Financial Breakdown Box -->
      <div class="receipt-summary-box">
        <div class="d-flex justify-space-between mb-2 text-body-2">
          <span class="text-grey-darken-2">Order / Invoice Total</span>
          <span class="font-weight-bold">Rs. {{ formatAmount(payment.invoice_total) }}</span>
        </div>
        <div class="d-flex justify-space-between mb-2 text-body-2">
          <span class="text-grey-darken-2">Amount Paid</span>
          <span class="font-weight-bold text-green-darken-2">
            Rs. {{ formatAmount(payment.amount_paid) }}
          </span>
        </div>
        <v-divider class="my-2"></v-divider>
        <div class="d-flex justify-space-between text-subtitle-1 font-weight-bold">
          <span>Outstanding Balance</span>
          <span :class="outstandingBalance > 0 ? 'text-red-darken-2' : 'text-green-darken-2'">
            Rs. {{ formatAmount(outstandingBalance) }}
          </span>
        </div>
      </div>

      <!-- Footer Audit Info -->
      <div class="mt-4 d-flex justify-space-between align-center text-caption text-grey-darken-1">
        <span><strong>Recorded By:</strong> {{ payment.recorded_by || "Authorized Staff" }}</span>
        <span>Thank you for your business with CARTEL.</span>
      </div>

      <div v-if="payment.remarks" class="mt-2 text-caption text-grey-darken-2">
        <strong>Note:</strong> {{ payment.remarks }}
      </div>
    </div>

    <!-- Modal Action Buttons -->
    <div class="d-flex justify-end ga-3 mt-5">
      <v-btn
        variant="outlined"
        color="grey-darken-1"
        style="text-transform: capitalize"
        @click="$emit('close')"
      >
        Close
      </v-btn>
      <v-btn
        color="primary"
        prepend-icon="mdi-printer"
        style="text-transform: capitalize"
        @click="printReceipt()"
      >
        Print / Save Receipt
      </v-btn>
    </div>
  </div>
</template>

<script>
import logoLight from "@/assets/images/cartel-logo-light.png";

export default {
  name: "PaymentReceipt",

  // Receive selected payment object from parent Table.vue
  props: {
    payment: {
      type: Object,
      default: () => ({}),
    },
  },

  emits: ["close"],

  data() {
    return {
      logoLight,
    };
  },

  computed: {
    outstandingBalance() {
      if (!this.payment || this.payment.status === "Refunded") return 0;
      const bal =
        Number(this.payment.invoice_total || 0) - Number(this.payment.amount_paid || 0);
      return bal > 0 ? bal : 0;
    },

    statusStampStyle() {
      const s = this.payment ? this.payment.status : "";
      if (s === "Paid") {
        return { backgroundColor: "#dcfce7", color: "#166534", border: "1px solid #86efac" };
      }
      if (s === "Partially Paid") {
        return { backgroundColor: "#ffedd5", color: "#9a3412", border: "1px solid #fdba74" };
      }
      if (s === "Refunded") {
        return { backgroundColor: "#f3e8ff", color: "#6b21a8", border: "1px solid #d8b4fe" };
      }
      return { backgroundColor: "#fee2e2", color: "#991b1b", border: "1px solid #fca5a5" };
    },
  },

  methods: {
    formatAmount(value) {
      return Number(value || 0).toLocaleString("en-LK", {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
      });
    },

    // Open clean print window for saving as PDF or printing physical receipt
    printReceipt() {
      const content = document.getElementById("cartel-receipt-area");
      if (!content) return;
      const win = window.open("", "_blank", "width=760,height=650");
      if (!win) return;
      win.document.write(`
        <html>
          <head>
            <title>Payment Receipt - ${this.payment.receipt_no}</title>
            <style>
              body { font-family: 'Segoe UI', Arial, sans-serif; padding: 28px; color: #1e293b; }
              .receipt-paper { border: 1px solid #cbd5e1; border-radius: 10px; padding: 24px; max-width: 640px; margin: 0 auto; }
              .receipt-brand-header { display: flex; justify-content: space-between; align-items: center; border-bottom: 2px solid #1d63dc; padding-bottom: 12px; margin-bottom: 16px; }
              .receipt-logo { height: 34px; max-width: 170px; width: auto; object-fit: contain; display: block; }
              .receipt-summary-box { background: #f8fafc; border: 1px solid #e2e8f0; border-radius: 8px; padding: 14px; margin-top: 16px; }
            </style>
          </head>
          <body>${content.outerHTML}</body>
        </html>
      `);
      win.document.close();
      win.focus();
      setTimeout(() => {
        win.print();
      }, 300);
    },
  },
};
</script>

<style lang="scss" scoped>
.receipt-paper {
  background: #ffffff;
  border: 1px solid #e2e8f0;
  border-radius: 10px;
  padding: 20px 22px;
  color: #1e293b;
}

.receipt-brand-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 12px;
  border-bottom: 2px solid #1d63dc;
  padding-bottom: 14px;
  margin-bottom: 16px;
}

.receipt-logo {
  height: 34px;
  max-width: 170px;
  width: auto;
  object-fit: contain;
  display: block;
}

.receipt-stamp {
  display: inline-block;
  padding: 3px 10px;
  border-radius: 6px;
  font-weight: 800;
  font-size: 11px;
  letter-spacing: 0.8px;
  text-transform: uppercase;
}

.receipt-summary-box {
  background: #f8fafc;
  border: 1px solid #e2e8f0;
  border-radius: 8px;
  padding: 14px 16px;
  margin-top: 14px;
}
</style>
