<template>
  <v-dialog :model-value="modelValue" max-width="620" persistent @update:model-value="$emit('update:modelValue', $event)">
    <v-card rounded="lg">
      <v-card-title class="d-flex align-center justify-space-between pa-4 border-b">
        <span class="text-h6 font-weight-bold">Create Promotion</span>
        <v-btn icon="mdi-close" variant="text" size="small" @click="closeDialog" />
      </v-card-title>
      <v-form ref="form" v-model="valid" @submit.prevent="submitForm">
        <v-card-text class="pa-4">
          <v-row dense>
            <v-col cols="12" sm="5">
              <v-text-field v-model="form.code" label="Promo Code *" placeholder="CARTEL15" variant="outlined" density="compact" :rules="[rules.required]" />
            </v-col>
            <v-col cols="12" sm="7">
              <v-text-field v-model="form.name" label="Campaign Name *" variant="outlined" density="compact" :rules="[rules.required]" />
            </v-col>
            <v-col cols="12" sm="4">
              <v-select v-model="form.discountType" :items="['Percentage', 'Fixed']" label="Type *" variant="outlined" density="compact" />
            </v-col>
            <v-col cols="12" sm="4">
              <v-text-field v-model.number="form.discountValue" :label="form.discountType === 'Percentage' ? 'Discount (%) *' : 'Discount (LKR) *'" type="number" min="1" variant="outlined" density="compact" :rules="[rules.positive]" />
            </v-col>
            <v-col cols="12" sm="4">
              <v-text-field v-model.number="form.minOrderAmount" label="Min Spend (LKR)" type="number" min="0" variant="outlined" density="compact" />
            </v-col>
            <v-col cols="12" sm="6">
              <v-text-field v-model="form.startDate" label="Start Date *" type="date" variant="outlined" density="compact" :rules="[rules.required]" />
            </v-col>
            <v-col cols="12" sm="6">
              <v-text-field v-model="form.endDate" label="End Date *" type="date" variant="outlined" density="compact" :rules="[rules.required]" />
            </v-col>
            <v-col cols="12" sm="6">
              <v-select v-model="form.applicableCategory" :items="['All Categories', 'Computers & Laptops', 'Mobile & Audio', 'Peripherals & Displays', 'Storage & Components']" label="Applicable Category" variant="outlined" density="compact" />
            </v-col>
            <v-col cols="12" sm="6">
              <v-select v-model="form.status" :items="['Active', 'Scheduled', 'Disabled']" label="Status" variant="outlined" density="compact" />
            </v-col>
          </v-row>
        </v-card-text>
        <v-card-actions class="pa-4 border-t justify-end ga-2">
          <v-btn variant="text" @click="closeDialog">Cancel</v-btn>
          <v-btn type="submit" color="primary" variant="flat">Save Promotion</v-btn>
        </v-card-actions>
      </v-form>
    </v-card>
  </v-dialog>
</template>

<script>
export default {
  name: "AddPromotion",
  props: { modelValue: { type: Boolean, default: false } },
  emits: ["update:modelValue", "saved"],
  data() {
    const today = new Date().toISOString().slice(0, 10);
    return {
      valid: false,
      form: {
        code: "",
        name: "",
        discountType: "Percentage",
        discountValue: 10,
        minOrderAmount: 25000,
        startDate: today,
        endDate: today,
        applicableCategory: "All Categories",
        status: "Active",
      },
      rules: {
        required: (v) => !!(v && String(v).trim()) || "Required",
        positive: (v) => Number(v) > 0 || "Must be > 0",
      },
    };
  },
  methods: {
    resetForm() {
      const today = new Date().toISOString().slice(0, 10);
      this.form = { code: "", name: "", discountType: "Percentage", discountValue: 10, minOrderAmount: 25000, startDate: today, endDate: today, applicableCategory: "All Categories", status: "Active" };
      if (this.$refs.form) this.$refs.form.resetValidation();
    },
    closeDialog() {
      this.resetForm();
      this.$emit("update:modelValue", false);
    },
    async submitForm() {
      const { valid } = await this.$refs.form.validate();
      if (!valid) return;
      this.$emit("saved", { ...this.form });
      this.resetForm();
    },
  },
};
</script>
