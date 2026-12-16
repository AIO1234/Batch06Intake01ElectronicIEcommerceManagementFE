<template>
  <v-dialog :model-value="modelValue" max-width="760" @update:model-value="$emit('update:modelValue', $event)">
    <v-card v-if="order" rounded="lg">
      <v-card-title class="d-flex align-center justify-space-between pa-4 border-b no-print">
        <span class="text-subtitle-1 font-weight-bold">Order & Dispatch Fulfillment Slip</span>
        <div class="d-flex ga-2">
          <v-btn size="small" color="primary" variant="flat" prepend-icon="mdi-printer" @click="printSlip">
            Print Slip
          </v-btn>
          <v-btn icon="mdi-close" size="small" variant="text" @click="$emit('update:modelValue', false)" />
        </div>
      </v-card-title>

      <v-card-text class="pa-6">
        <div class="slip-header">
          <div>
            <img
              :src="logoLight"
              alt="CARTEL Logo"
              class="slip-logo"
              style="height: 34px; max-width: 170px; width: auto; object-fit: contain; display: block;"
            />
            <div class="slip-subtitle">Customer Order & Dispatch Confirmation</div>
          </div>
          <div class="text-right">
            <div class="slip-number">{{ order.orderNumber }}</div>
            <v-chip size="small" color="primary" variant="tonal" class="mt-1">{{ order.status }}</v-chip>
          </div>
        </div>

        <v-divider class="my-4" />

        <v-row dense class="mb-4">
          <v-col cols="12" sm="6">
            <div class="meta-label">CUSTOMER & DELIVERY ADDRESS</div>
            <div class="meta-value">{{ order.customerName }}</div>
            <div class="text-caption text-medium-emphasis">{{ order.customerPhone }}</div>
            <div class="text-caption text-medium-emphasis">{{ order.shippingAddress }}</div>
          </v-col>
          <v-col cols="6" sm="3">
            <div class="meta-label">ORDER DATE</div>
            <div class="meta-value">{{ order.orderDate }}</div>
            <div class="meta-label mt-2">PAYMENT</div>
            <div class="meta-value">{{ order.paymentStatus }}</div>
          </v-col>
          <v-col cols="6" sm="3">
            <div class="meta-label">COURIER</div>
            <div class="meta-value">{{ order.courier || "Pending Assignment" }}</div>
            <div class="meta-label mt-2">TRACKING #</div>
            <div class="meta-value">{{ order.trackingNumber || "N/A" }}</div>
          </v-col>
        </v-row>

        <table class="slip-table">
          <thead>
            <tr>
              <th>SKU</th>
              <th>Product</th>
              <th class="text-right">Qty</th>
              <th class="text-right">Unit Price (LKR)</th>
              <th class="text-right">Total (LKR)</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="(item, idx) in order.items" :key="idx">
              <td><strong>{{ item.sku }}</strong></td>
              <td>{{ item.productName }}</td>
              <td class="text-right">{{ item.quantity }}</td>
              <td class="text-right">{{ formatCurrency(item.unitPrice) }}</td>
              <td class="text-right font-weight-bold">{{ formatCurrency(item.quantity * item.unitPrice) }}</td>
            </tr>
          </tbody>
        </table>

        <div class="slip-totals">
          <div class="total-line">
            <span>Subtotal</span>
            <span>LKR {{ formatCurrency(subtotal) }}</span>
          </div>
          <div v-if="order.discount > 0" class="total-line text-success">
            <span>Discount</span>
            <span>- LKR {{ formatCurrency(order.discount) }}</span>
          </div>
          <div class="total-line grand">
            <span>GRAND TOTAL</span>
            <span>LKR {{ formatCurrency(grandTotal) }}</span>
          </div>
        </div>
      </v-card-text>
    </v-card>
  </v-dialog>
</template>

<script>
import logoLight from "@/assets/images/cartel-logo-light.png";
import { calculateOrderSubtotal, calculateOrderTotal } from "@/services/orderData";

export default {
  name: "OrderSummary",
  props: {
    modelValue: {
      type: Boolean,
      default: false,
    },
    order: {
      type: Object,
      default: null,
    },
  },
  emits: ["update:modelValue"],
  data() {
    return {
      logoLight,
    };
  },
  computed: {
    subtotal() {
      return this.order ? calculateOrderSubtotal(this.order.items) : 0;
    },
    grandTotal() {
      return this.order ? calculateOrderTotal(this.order) : 0;
    },
  },
  methods: {
    formatCurrency(val) {
      return Number(val || 0).toLocaleString("en-LK", {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
      });
    },
    printSlip() {
      window.print();
    },
  },
};
</script>

<style lang="scss" scoped>
.slip-header {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  gap: 16px;
}

.slip-logo {
  height: 34px;
  max-width: 170px;
  width: auto;
  object-fit: contain;
  display: block;
}

.slip-subtitle {
  font-size: 12px;
  color: #64748b;
  margin-top: 6px;
}

.slip-number {
  font-size: 18px;
  font-weight: 700;
  color: #1e293b;
}

.meta-label {
  font-size: 11px;
  font-weight: 600;
  color: #64748b;
}

.meta-value {
  font-size: 13px;
  font-weight: 600;
  color: #0f172a;
}

.slip-table {
  width: 100%;
  border-collapse: collapse;
  font-size: 13px;

  th,
  td {
    border-bottom: 1px solid #e2e8f0;
    padding: 9px 8px;
    text-align: left;
  }

  th {
    background: #f8fafc;
    color: #475569;
    font-size: 12px;
  }
}

.slip-totals {
  margin-top: 16px;
  margin-left: auto;
  max-width: 300px;
}

.total-line {
  display: flex;
  justify-content: space-between;
  font-size: 13px;
  padding: 4px 0;

  &.grand {
    margin-top: 6px;
    padding-top: 8px;
    border-top: 2px solid #0f172a;
    font-size: 16px;
    font-weight: 800;
    color: #1e3a8a;
  }
}

@media print {
  .no-print {
    display: none !important;
  }
}
</style>
