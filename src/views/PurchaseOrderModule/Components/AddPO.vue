<template>
  <v-dialog :model-value="modelValue" max-width="820" persistent @update:model-value="$emit('update:modelValue', $event)">
    <v-card rounded="lg">
      <v-card-title class="d-flex align-center justify-space-between pa-4 border-b">
        <div>
          <div class="text-h6 font-weight-bold">Create Purchase Order</div>
          <div class="text-caption text-medium-emphasis">
            Order stock from an active supplier and schedule delivery
          </div>
        </div>
        <v-btn icon="mdi-close" variant="text" size="small" @click="closeDialog" />
      </v-card-title>

      <v-form ref="form" v-model="valid" @submit.prevent="submitForm">
        <v-card-text class="pa-4">
          <v-row dense>
            <v-col cols="12" sm="6">
              <v-select
                v-model="form.supplierId"
                :items="suppliers"
                item-title="name"
                item-value="id"
                label="Select Active Supplier *"
                variant="outlined"
                density="compact"
                :rules="[rules.required]"
              />
            </v-col>
            <v-col cols="12" sm="3">
              <v-text-field
                v-model="form.orderDate"
                label="Order Date *"
                type="date"
                variant="outlined"
                density="compact"
                :rules="[rules.required]"
              />
            </v-col>
            <v-col cols="12" sm="3">
              <v-text-field
                v-model="form.expectedDate"
                label="Expected Delivery *"
                type="date"
                variant="outlined"
                density="compact"
                :rules="[rules.required]"
              />
            </v-col>
            <v-col cols="12" sm="6">
              <v-select
                v-model="form.status"
                :items="['Draft', 'Pending Approval', 'Approved', 'Sent to Supplier']"
                label="Initial Status *"
                variant="outlined"
                density="compact"
                :rules="[rules.required]"
              />
            </v-col>
            <v-col cols="12" sm="6">
              <v-text-field
                v-model="form.notes"
                label="Procurement Notes"
                variant="outlined"
                density="compact"
              />
            </v-col>
          </v-row>

          <!-- Line Items Section -->
          <div class="d-flex align-center justify-space-between mt-3 mb-2">
            <div class="text-subtitle-2 font-weight-bold">Order Line Items</div>
            <v-btn size="small" variant="tonal" color="primary" prepend-icon="mdi-plus" @click="addLineItem">
              Add Item
            </v-btn>
          </div>

          <div
            v-for="(item, idx) in form.items"
            :key="idx"
            class="border rounded-lg pa-3 mb-2 bg-grey-lighten-5"
          >
            <v-row dense align="center">
              <v-col cols="12" sm="3">
                <v-text-field
                  v-model="item.sku"
                  label="SKU *"
                  placeholder="SKU-LAP-001"
                  variant="outlined"
                  density="compact"
                  bg-color="white"
                  hide-details="auto"
                  :rules="[rules.required]"
                />
              </v-col>
              <v-col cols="12" sm="4">
                <v-text-field
                  v-model="item.productName"
                  label="Product Name *"
                  variant="outlined"
                  density="compact"
                  bg-color="white"
                  hide-details="auto"
                  :rules="[rules.required]"
                />
              </v-col>
              <v-col cols="5" sm="2">
                <v-text-field
                  v-model.number="item.quantity"
                  label="Qty *"
                  type="number"
                  min="1"
                  variant="outlined"
                  density="compact"
                  bg-color="white"
                  hide-details="auto"
                  :rules="[rules.positive]"
                />
              </v-col>
              <v-col cols="5" sm="2">
                <v-text-field
                  v-model.number="item.unitCost"
                  label="Unit Cost *"
                  type="number"
                  min="1"
                  variant="outlined"
                  density="compact"
                  bg-color="white"
                  hide-details="auto"
                  :rules="[rules.positive]"
                />
              </v-col>
              <v-col cols="2" sm="1" class="text-right">
                <v-btn
                  icon="mdi-delete-outline"
                  size="small"
                  variant="text"
                  color="error"
                  :disabled="form.items.length === 1"
                  @click="removeLineItem(idx)"
                />
              </v-col>
            </v-row>
          </div>

          <div class="d-flex justify-end mt-3">
            <v-chip color="primary" variant="tonal" size="large" class="font-weight-bold">
              Estimated Total: LKR {{ formatCurrency(orderTotal) }}
            </v-chip>
          </div>
        </v-card-text>

        <v-card-actions class="pa-4 border-t justify-end ga-2">
          <v-btn variant="text" @click="closeDialog">Cancel</v-btn>
          <v-btn type="submit" color="primary" variant="flat" prepend-icon="mdi-content-save-outline">
            Create PO
          </v-btn>
        </v-card-actions>
      </v-form>
    </v-card>
  </v-dialog>
</template>

<script>
import { calculatePOTotal } from "@/services/supplierData";

export default {
  name: "AddPO",
  props: {
    modelValue: {
      type: Boolean,
      default: false,
    },
    suppliers: {
      type: Array,
      default: () => [],
    },
  },
  emits: ["update:modelValue", "saved"],
  data() {
    const today = new Date().toISOString().slice(0, 10);
    return {
      valid: false,
      form: {
        supplierId: null,
        orderDate: today,
        expectedDate: today,
        status: "Pending Approval",
        notes: "",
        items: [{ sku: "", productName: "", quantity: 10, unitCost: 25000 }],
      },
      rules: {
        required: (v) => (v !== null && v !== undefined && String(v).trim() !== "") || "Required",
        positive: (v) => Number(v) > 0 || "Must be > 0",
      },
    };
  },
  computed: {
    orderTotal() {
      return calculatePOTotal(this.form.items);
    },
  },
  methods: {
    formatCurrency(val) {
      return Number(val || 0).toLocaleString("en-LK", {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
      });
    },
    addLineItem() {
      this.form.items.push({ sku: "", productName: "", quantity: 5, unitCost: 15000 });
    },
    removeLineItem(idx) {
      if (this.form.items.length > 1) {
        this.form.items.splice(idx, 1);
      }
    },
    resetForm() {
      const today = new Date().toISOString().slice(0, 10);
      this.form = {
        supplierId: null,
        orderDate: today,
        expectedDate: today,
        status: "Pending Approval",
        notes: "",
        items: [{ sku: "", productName: "", quantity: 10, unitCost: 25000 }],
      };
      if (this.$refs.form) {
        this.$refs.form.resetValidation();
      }
    },
    closeDialog() {
      this.resetForm();
      this.$emit("update:modelValue", false);
    },
    async submitForm() {
      const { valid } = await this.$refs.form.validate();
      if (!valid) return;
      this.$emit("saved", JSON.parse(JSON.stringify(this.form)));
      this.resetForm();
    },
  },
};
</script>
