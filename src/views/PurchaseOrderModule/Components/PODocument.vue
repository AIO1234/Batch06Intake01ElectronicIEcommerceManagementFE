<template>
  <v-dialog :model-value="modelValue" max-width="760" @update:model-value="$emit('update:modelValue', $event)">
    <v-card v-if="purchaseOrder" rounded="lg" class="po-doc-card">
      <v-card-title class="d-flex align-center justify-space-between pa-4 border-b no-print">
        <span class="text-subtitle-1 font-weight-bold">Purchase Order Document</span>
        <div class="d-flex ga-2">
          <v-btn size="small" color="primary" variant="flat" prepend-icon="mdi-printer" @click="printPO">
            Print PO
          </v-btn>
          <v-btn icon="mdi-close" size="small" variant="text" @click="$emit('update:modelValue', false)" />
        </div>
      </v-card-title>

      <v-card-text class="pa-6 po-sheet">
        <!-- Brand Header -->
        <div class="po-header">
          <div>
            <img
              :src="logoLight"
              alt="CARTEL Logo"
              class="po-logo"
              style="height: 34px; max-width: 170px; width: auto; object-fit: contain; display: block;"
            />
            <div class="po-subtitle">Official Supplier Purchase Order</div>
          </div>
          <div class="po-meta-right">
            <div class="po-number">{{ purchaseOrder.poNumber }}</div>
            <v-chip size="small" color="primary" variant="tonal" class="mt-1">
              {{ purchaseOrder.status }}
            </v-chip>
          </div>
        </div>

        <v-divider class="my-4" />

        <!-- Supplier & Dates -->
        <v-row dense class="mb-4">
          <v-col cols="12" sm="6">
            <div class="meta-label">SUPPLIER</div>
            <div class="meta-value">{{ purchaseOrder.supplierName }}</div>
          </v-col>
          <v-col cols="6" sm="3">
            <div class="meta-label">ORDER DATE</div>
            <div class="meta-value">{{ purchaseOrder.orderDate }}</div>
          </v-col>
          <v-col cols="6" sm="3">
            <div class="meta-label">EXPECTED DELIVERY</div>
            <div class="meta-value">{{ purchaseOrder.expectedDate }}</div>
          </v-col>
        </v-row>

        <!-- Items Table -->
        <table class="po-items-table">
          <thead>
            <tr>
              <th>SKU</th>
              <th>Product Description</th>
              <th class="text-right">Qty</th>
              <th class="text-right">Unit Cost (LKR)</th>
              <th class="text-right">Line Total (LKR)</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="(item, i) in purchaseOrder.items" :key="i">
              <td><strong>{{ item.sku }}</strong></td>
              <td>{{ item.productName }}</td>
              <td class="text-right">{{ item.quantity }}</td>
              <td class="text-right">{{ formatCurrency(item.unitCost) }}</td>
              <td class="text-right font-weight-bold">{{ formatCurrency(item.quantity * item.unitCost) }}</td>
            </tr>
          </tbody>
        </table>

        <!-- Grand Total -->
        <div class="po-total-row">
          <span class="po-total-label">GRAND TOTAL</span>
          <span class="po-total-amount">LKR {{ formatCurrency(totalAmount) }}</span>
        </div>

        <div v-if="purchaseOrder.notes" class="mt-4 pa-3 rounded bg-grey-lighten-4 text-caption">
          <strong>Notes:</strong> {{ purchaseOrder.notes }}
        </div>
      </v-card-text>
    </v-card>
  </v-dialog>
</template>

<script>
import logoLight from "@/assets/images/cartel-logo-light.png";
import { calculatePOTotal } from "@/services/supplierData";

export default {
  name: "PODocument",
  props: {
    modelValue: {
      type: Boolean,
      default: false,
    },
    purchaseOrder: {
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
    totalAmount() {
      return this.purchaseOrder ? calculatePOTotal(this.purchaseOrder.items) : 0;
    },
  },
  methods: {
    formatCurrency(val) {
      return Number(val || 0).toLocaleString("en-LK", {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
      });
    },
    printPO() {
      window.print();
    },
  },
};
</script>

<style lang="scss" scoped>
.po-header {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  gap: 16px;
}

.po-logo {
  height: 34px;
  max-width: 170px;
  width: auto;
  object-fit: contain;
  display: block;
}

.po-subtitle {
  font-size: 12px;
  color: #64748b;
  margin-top: 6px;
}

.po-meta-right {
  text-align: right;
}

.po-number {
  font-size: 18px;
  font-weight: 700;
  color: #1e293b;
}

.meta-label {
  font-size: 11px;
  font-weight: 600;
  color: #64748b;
  letter-spacing: 0.4px;
}

.meta-value {
  font-size: 14px;
  font-weight: 600;
  color: #0f172a;
  margin-top: 2px;
}

.po-items-table {
  width: 100%;
  border-collapse: collapse;
  font-size: 13px;

  th,
  td {
    border-bottom: 1px solid #e2e8f0;
    padding: 10px 8px;
    text-align: left;
  }

  th {
    background: #f8fafc;
    color: #475569;
    font-weight: 600;
    font-size: 12px;
  }
}

.po-total-row {
  display: flex;
  justify-content: flex-end;
  align-items: center;
  gap: 16px;
  margin-top: 16px;
  padding-top: 12px;
  border-top: 2px solid #0f172a;
}

.po-total-label {
  font-size: 13px;
  font-weight: 700;
  color: #475569;
}

.po-total-amount {
  font-size: 18px;
  font-weight: 800;
  color: #1e3a8a;
}

@media print {
  .no-print {
    display: none !important;
  }
}
</style>
