<template>
  <v-dialog :model-value="modelValue" max-width="720" persistent @update:model-value="$emit('update:modelValue', $event)">
    <v-card v-if="form.id" rounded="lg">
      <v-card-title class="d-flex align-center justify-space-between pa-4 border-b">
        <div>
          <div class="text-h6 font-weight-bold">Manage Fulfillment — {{ form.orderNumber }}</div>
          <div class="text-caption text-medium-emphasis">
            {{ form.customerName }} • Update dispatch, courier tracking, and delivery status
          </div>
        </div>
        <v-btn icon="mdi-close" variant="text" size="small" @click="closeDialog" />
      </v-card-title>

      <v-form ref="form" v-model="valid" @submit.prevent="submitForm">
        <v-card-text class="pa-4">
          <v-row dense>
            <v-col cols="12" sm="6">
              <v-select
                v-model="form.status"
                :items="['Draft', 'Pending', 'Confirmed', 'Processing', 'Shipped', 'Delivered', 'Cancelled']"
                label="Fulfillment Status *"
                variant="outlined"
                density="compact"
                :rules="[rules.required]"
              />
            </v-col>
            <v-col cols="12" sm="6">
              <v-select
                v-model="form.paymentStatus"
                :items="['Paid', 'Partial', 'Unpaid']"
                label="Payment Status *"
                variant="outlined"
                density="compact"
              />
            </v-col>
            <v-col cols="12" sm="6">
              <v-select
                v-model="form.courier"
                :items="['Domex Courier', 'PromptX Express', 'Pronto Lanka', 'CARTEL Fleet Delivery', 'Store Pickup']"
                label="Courier / Delivery Partner"
                variant="outlined"
                density="compact"
                clearable
              />
            </v-col>
            <v-col cols="12" sm="6">
              <v-text-field
                v-model="form.trackingNumber"
                label="Tracking / Waybill Number"
                placeholder="e.g. DMX-551290"
                variant="outlined"
                density="compact"
              />
            </v-col>
            <v-col cols="12">
              <v-text-field
                v-model="form.shippingAddress"
                label="Shipping Address *"
                variant="outlined"
                density="compact"
                :rules="[rules.required]"
              />
            </v-col>
            <v-col cols="12">
              <v-textarea
                v-model="form.notes"
                label="Fulfillment / Dispatch Notes"
                rows="2"
                variant="outlined"
                density="compact"
              />
            </v-col>
          </v-row>
        </v-card-text>

        <v-card-actions class="pa-4 border-t justify-end ga-2">
          <v-btn variant="text" @click="closeDialog">Cancel</v-btn>
          <v-btn type="submit" color="primary" variant="flat" prepend-icon="mdi-check">
            Save Fulfillment Update
          </v-btn>
        </v-card-actions>
      </v-form>
    </v-card>
  </v-dialog>
</template>

<script>
export default {
  name: "UpdateOrder",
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
  emits: ["update:modelValue", "updated"],
  data() {
    return {
      valid: false,
      form: {},
      rules: {
        required: (v) => !!(v && String(v).trim()) || "Required",
      },
    };
  },
  watch: {
    order: {
      immediate: true,
      handler(val) {
        if (val) {
          this.form = JSON.parse(JSON.stringify(val));
        }
      },
    },
  },
  methods: {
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
