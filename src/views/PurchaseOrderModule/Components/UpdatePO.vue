<template>
  <v-dialog :model-value="modelValue" max-width="820" persistent @update:model-value="$emit('update:modelValue', $event)">
    <v-card v-if="form.id" rounded="lg">
      <v-card-title class="d-flex align-center justify-space-between pa-4 border-b">
        <div>
          <div class="text-h6 font-weight-bold">Update Purchase Order — {{ form.poNumber }}</div>
          <div class="text-caption text-medium-emphasis">
            Update PO status, expected delivery date, or line items
          </div>
        </div>
        <v-btn icon="mdi-close" variant="text" size="small" @click="closeDialog" />
      </v-card-title>

      <v-form ref="form" v-model="valid" @submit.prevent="submitForm">
        <v-card-text class="pa-4">
          <v-alert
            v-if="willReleaseToInventory"
            type="info"
            variant="tonal"
            density="compact"
            class="mb-4"
            icon="mdi-warehouse"
          >
            With status <strong>{{ form.status }}</strong>, this Purchase Order is visible to the Inventory team for Goods Received Note (GRN) processing.
          </v-alert>

          <v-row dense>
            <v-col cols="12" sm="6">
              <v-select
                v-model="form.supplierId"
                :items="suppliers"
                item-title="name"
                item-value="id"
                label="Supplier *"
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
                :items="statusChoices"
                label="PO Lifecycle Status *"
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

          <!-- Line Items -->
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
              Order Total: LKR {{ formatCurrency(orderTotal) }}
            </v-chip>
          </div>
        </v-card-text>

        <v-card-actions class="pa-4 border-t justify-end ga-2">
          <v-btn variant="text" @click="closeDialog">Cancel</v-btn>
          <v-btn type="submit" color="primary" variant="flat" prepend-icon="mdi-check">
            Update PO
          </v-btn>
        </v-card-actions>
      </v-form>
    </v-card>
  </v-dialog>
</template>

<script>
import { calculatePOTotal, isInventoryReadyStatus } from "@/services/supplierData";

export default {
  name: "UpdatePO",
  props: {
    modelValue: {
      type: Boolean,
      default: false,
    },
    purchaseOrder: {
      type: Object,
      default: null,
    },
    suppliers: {
      type: Array,
      default: () => [],
    },
  },
  emits: ["update:modelValue", "updated"],
  data() {
    return {
      valid: false,
      form: { items: [] },
      statusChoices: [
        "Draft",
        "Pending Approval",
        "Approved",
        "Sent to Supplier",
        "Partially Received",
        "Fully Received",
        "Cancelled",
        "Closed",
      ],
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
    willReleaseToInventory() {
      return isInventoryReadyStatus(this.form.status);
    },
  },
  watch: {
    purchaseOrder: {
      immediate: true,
      handler(val) {
        if (val) {
          this.form = JSON.parse(JSON.stringify(val));
        }
      },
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
      this.form.items.push({ sku: "", productName: "", quantity: 1, unitCost: 10000 });
    },
    removeLineItem(idx) {
      if (this.form.items.length > 1) {
        this.form.items.splice(idx, 1);
      }
    },
    closeDialog() {
      this.$emit("update:modelValue", false);
    },
    async submitForm() {
      const { valid } = await this.$refs.form.validate();
      if (!valid) return;
      this.$emit("updated", JSON.parse(JSON.stringify(this.form)));
    },
  },
};
</script>
