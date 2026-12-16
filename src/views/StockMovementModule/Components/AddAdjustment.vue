<template>
  <!-- Record Stock Adjustment Form Component (Used in StockMovementModule & InventoryModule) -->
  <div class="pl-2 pr-2 mt-1">
    <v-container class="form pa-0">
      <v-form v-model="isFormValid">
        <v-row>
          <!-- Validation / Insufficient Stock Error Banner -->
          <v-col cols="12" v-if="errorMessage">
            <v-alert type="error" variant="tonal" density="compact" class="mb-1">
              {{ errorMessage }}
            </v-alert>
          </v-col>

          <!-- REQUIRED: Product Selector -->
          <v-col cols="12">
            <label class="label">
              Product / SKU <span class="text-red">*</span>
              <span class="text-caption text-red ml-1">(Required)</span>
            </label>
            <div class="mt-2"></div>
            <v-select
              v-model="form.product_id"
              :items="products"
              item-title="product_name"
              item-value="id"
              variant="outlined"
              density="comfortable"
              placeholder="Select Product"
              :rules="[required]"
            ></v-select>
          </v-col>

          <!-- REQUIRED: Movement Direction (IN / OUT / ADJUSTMENT) -->
          <v-col cols="12" md="6">
            <label class="label">
              Movement Type <span class="text-red">*</span>
            </label>
            <div class="mt-2"></div>
            <v-select
              v-model="form.movement_type"
              :items="movementTypes"
              item-title="label"
              item-value="value"
              variant="outlined"
              density="comfortable"
              :rules="[required]"
            ></v-select>
          </v-col>

          <!-- REQUIRED: Adjustment Reason (FR-06.4 & FR-06.5) -->
          <v-col cols="12" md="6">
            <label class="label">
              Adjustment Reason <span class="text-red">*</span>
            </label>
            <div class="mt-2"></div>
            <v-select
              v-model="form.reason"
              :items="reasonOptions"
              variant="outlined"
              density="comfortable"
              :rules="[required]"
            ></v-select>
          </v-col>

          <!-- REQUIRED: Quantity -->
          <v-col cols="12" md="6">
            <label class="label">
              Quantity <span class="text-red">*</span>
            </label>
            <div class="mt-2"></div>
            <v-text-field
              v-model.number="form.quantity"
              type="number"
              variant="outlined"
              density="comfortable"
              placeholder="e.g. 5"
              :rules="[required, positiveQty]"
            ></v-text-field>
          </v-col>

          <!-- REQUIRED: Responsible Staff (FR-06.14) -->
          <v-col cols="12" md="6">
            <label class="label">
              Responsible Staff <span class="text-red">*</span>
            </label>
            <div class="mt-2"></div>
            <v-text-field
              v-model="form.staff_name"
              variant="outlined"
              density="comfortable"
              :rules="[required]"
            ></v-text-field>
          </v-col>

          <!-- Live Current Stock -> New Stock Preview Banner -->
          <v-col cols="12" v-if="selectedProduct">
            <v-alert
              density="compact"
              variant="tonal"
              :color="previewNewStock < 0 ? 'error' : 'info'"
              class="mb-1"
            >
              <div class="d-flex justify-space-between align-center flex-wrap ga-2">
                <span><strong>Current Stock:</strong> {{ selectedProduct.quantity }} units</span>
                <span><strong>Resulting Stock:</strong> {{ previewNewStock }} units</span>
              </div>
            </v-alert>
          </v-col>

          <!-- OPTIONAL: Audit Notes -->
          <v-col cols="12">
            <label class="label">
              Notes / Audit Remarks
              <span class="text-caption text-grey-darken-1 font-weight-regular ml-1">(Optional)</span>
            </label>
            <div class="mt-2"></div>
            <v-textarea
              v-model="form.notes"
              variant="outlined"
              density="comfortable"
              rows="2"
              placeholder="Optional explanation for this stock adjustment..."
            ></v-textarea>
          </v-col>

          <v-col cols="12">
            <v-btn
              variant="none"
              block
              class="submit_button"
              :disabled="!isFormValid || previewNewStock < 0"
              @click="saveAdjustment()"
            >
              <span class="text">Save Stock Adjustment</span>
            </v-btn>
          </v-col>
        </v-row>
      </v-form>
    </v-container>
  </div>
</template>

<script>
import { inventoryState, applyStockAdjustment } from "@/services/inventoryData";

export default {
  name: "AddAdjustment",

  props: {
    preselectedProductId: {
      type: Number,
      default: null,
    },
  },

  emits: ["closeForm", "saved"],

  data() {
    return {
      isFormValid: false,
      errorMessage: "",
      movementTypes: [
        { label: "Stock In (+ Add Units)", value: "IN" },
        { label: "Stock Out (- Deduct Units)", value: "OUT" },
        { label: "Reconciliation (+ Add Units)", value: "ADJUSTMENT" },
      ],
      reasonOptions: [
        "DAMAGED",
        "MISSING",
        "EXCESS",
        "RECONCILIATION",
        "SUPPLIER_DELIVERY",
        "ORDER_FULFILMENT",
      ],
      form: {
        product_id: null,
        movement_type: "IN",
        reason: "RECONCILIATION",
        quantity: 1,
        staff_name: "Dinitha Navanith",
        notes: "",
      },
    };
  },

  computed: {
    products() {
      return inventoryState.items;
    },

    selectedProduct() {
      return this.products.find((p) => p.id === this.form.product_id) || null;
    },

    previewNewStock() {
      if (!this.selectedProduct) return 0;
      const current = Number(this.selectedProduct.quantity || 0);
      const qty = Math.abs(Number(this.form.quantity || 0));
      return this.form.movement_type === "OUT" ? current - qty : current + qty;
    },
  },

  created() {
    if (this.preselectedProductId) {
      this.form.product_id = this.preselectedProductId;
    }
  },

  methods: {
    required(v) {
      return (v !== null && v !== undefined && String(v).trim() !== "") || "Field is required";
    },
    positiveQty(v) {
      return (!isNaN(v) && Number(v) > 0) || "Quantity must be at least 1";
    },

    saveAdjustment() {
      if (!this.isFormValid) return;
      this.errorMessage = "";

      const res = applyStockAdjustment({
        product_id: this.form.product_id,
        movement_type: this.form.movement_type,
        reason: this.form.reason,
        quantity: Number(this.form.quantity),
        staff_name: this.form.staff_name.trim(),
        notes: this.form.notes ? this.form.notes.trim() : "",
      });

      if (!res.ok) {
        this.errorMessage = res.message;
        return;
      }

      this.$emit("saved", res);
    },
  },
};
</script>
