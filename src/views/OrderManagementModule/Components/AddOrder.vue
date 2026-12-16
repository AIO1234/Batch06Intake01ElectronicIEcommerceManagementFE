<template>
  <v-dialog :model-value="modelValue" max-width="820" persistent @update:model-value="$emit('update:modelValue', $event)">
    <v-card rounded="lg">
      <v-card-title class="d-flex align-center justify-space-between pa-4 border-b">
        <div>
          <div class="text-h6 font-weight-bold">Create Customer Order</div>
          <div class="text-caption text-medium-emphasis">
            Record a customer order with products, shipping address, and optional discount
          </div>
        </div>
        <v-btn icon="mdi-close" variant="text" size="small" @click="closeDialog" />
      </v-card-title>

      <v-form ref="form" v-model="valid" @submit.prevent="submitForm">
        <v-card-text class="pa-4">
          <!-- Quick Existing Customer Selector (Linked to Customer Directory) -->
          <v-select
            v-model="selectedCustomerId"
            :items="customers"
            item-title="name"
            item-value="id"
            label="Quick-Fill from Registered Customers (Optional)"
            prepend-inner-icon="mdi-account-search-outline"
            variant="outlined"
            density="compact"
            clearable
            class="mb-3"
            @update:model-value="onSelectCustomer"
          />

          <v-row dense>
            <v-col cols="12" sm="4">
              <v-text-field
                v-model="form.customerName"
                label="Customer Name *"
                variant="outlined"
                density="compact"
                :rules="[rules.required]"
              />
            </v-col>
            <v-col cols="12" sm="4">
              <v-text-field
                v-model="form.customerPhone"
                label="Phone Number *"
                variant="outlined"
                density="compact"
                :rules="[rules.required]"
              />
            </v-col>
            <v-col cols="12" sm="4">
              <v-text-field
                v-model="form.customerEmail"
                label="Email Address"
                type="email"
                variant="outlined"
                density="compact"
              />
            </v-col>
            <v-col cols="12" sm="8">
              <v-text-field
                v-model="form.shippingAddress"
                label="Delivery Address *"
                variant="outlined"
                density="compact"
                :rules="[rules.required]"
              />
            </v-col>
            <v-col cols="12" sm="4">
              <v-select
                v-model="form.paymentStatus"
                :items="['Paid', 'Partial', 'Unpaid']"
                label="Payment Status *"
                variant="outlined"
                density="compact"
              />
            </v-col>
          </v-row>

          <!-- Line Items -->
          <div class="d-flex align-center justify-space-between mt-3 mb-2">
            <div class="text-subtitle-2 font-weight-bold">Ordered Products</div>
            <v-btn size="small" variant="tonal" color="primary" prepend-icon="mdi-plus" @click="addLineItem">
              Add Product
            </v-btn>
          </div>

          <div
            v-for="(item, idx) in form.items"
            :key="idx"
            class="border rounded-lg pa-3 mb-2 bg-grey-lighten-5"
          >
            <v-row dense align="center">
              <v-col cols="12" sm="5">
                <v-select
                  v-model="item.sku"
                  :items="catalog"
                  item-title="productName"
                  item-value="sku"
                  label="Select Product *"
                  variant="outlined"
                  density="compact"
                  bg-color="white"
                  hide-details="auto"
                  :rules="[rules.required]"
                  @update:model-value="onSelectProduct(item, $event)"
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
              <v-col cols="5" sm="4">
                <v-text-field
                  v-model.number="item.unitPrice"
                  label="Unit Price (LKR) *"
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

          <v-row dense class="mt-3" align="center">
            <v-col cols="12" sm="4">
              <v-text-field
                v-model.number="form.discount"
                label="Discount (LKR)"
                type="number"
                min="0"
                variant="outlined"
                density="compact"
                hide-details
              />
            </v-col>
            <v-col cols="12" sm="8" class="text-right">
              <div class="text-caption text-medium-emphasis">
                Subtotal: LKR {{ formatCurrency(subtotal) }}
              </div>
              <div class="text-h6 font-weight-bold text-primary">
                Grand Total: LKR {{ formatCurrency(grandTotal) }}
              </div>
            </v-col>
          </v-row>
        </v-card-text>

        <v-card-actions class="pa-4 border-t justify-end ga-2">
          <v-btn variant="text" @click="closeDialog">Cancel</v-btn>
          <v-btn type="submit" color="primary" variant="flat" prepend-icon="mdi-content-save-outline">
            Place Order
          </v-btn>
        </v-card-actions>
      </v-form>
    </v-card>
  </v-dialog>
</template>

<script>
import { calculateOrderSubtotal } from "@/services/orderData";
import { customerStore } from "@/services/customerData";

export default {
  name: "AddOrder",
  props: {
    modelValue: {
      type: Boolean,
      default: false,
    },
    catalog: {
      type: Array,
      default: () => [],
    },
  },
  emits: ["update:modelValue", "saved"],
  data() {
    return {
      valid: false,
      selectedCustomerId: null,
      form: {
        customerName: "",
        customerPhone: "",
        customerEmail: "",
        shippingAddress: "",
        status: "Pending",
        paymentStatus: "Unpaid",
        discount: 0,
        notes: "",
        items: [{ sku: "", productName: "", quantity: 1, unitPrice: 0 }],
      },
      rules: {
        required: (v) => (v !== null && v !== undefined && String(v).trim() !== "") || "Required",
        positive: (v) => Number(v) > 0 || "Must be > 0",
      },
    };
  },
  computed: {
    customers() {
      return customerStore.customers.filter((c) => c.status === "Active");
    },
    subtotal() {
      return calculateOrderSubtotal(this.form.items);
    },
    grandTotal() {
      return Math.max(0, this.subtotal - Number(this.form.discount || 0));
    },
  },
  methods: {
    onSelectCustomer(customerId) {
      const found = customerStore.customers.find((c) => c.id === customerId);
      if (found) {
        this.form.customerName = found.name;
        this.form.customerPhone = found.phone;
        this.form.customerEmail = found.email;
      }
    },
    formatCurrency(val) {
      return Number(val || 0).toLocaleString("en-LK", {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
      });
    },
    onSelectProduct(item, sku) {
      const found = this.catalog.find((p) => p.sku === sku);
      if (found) {
        item.productName = found.productName;
        item.unitPrice = found.unitPrice;
      }
    },
    addLineItem() {
      this.form.items.push({ sku: "", productName: "", quantity: 1, unitPrice: 0 });
    },
    removeLineItem(idx) {
      if (this.form.items.length > 1) {
        this.form.items.splice(idx, 1);
      }
    },
    resetForm() {
      this.form = {
        customerName: "",
        customerPhone: "",
        customerEmail: "",
        shippingAddress: "",
        status: "Pending",
        paymentStatus: "Unpaid",
        discount: 0,
        notes: "",
        items: [{ sku: "", productName: "", quantity: 1, unitPrice: 0 }],
      };
      if (this.$refs.form) this.$refs.form.resetValidation();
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
