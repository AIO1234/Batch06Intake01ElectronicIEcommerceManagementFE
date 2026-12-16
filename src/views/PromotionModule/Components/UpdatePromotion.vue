<template>
  <v-dialog :model-value="modelValue" max-width="620" persistent @update:model-value="$emit('update:modelValue', $event)">
    <v-card v-if="form.id" rounded="lg">
      <v-card-title class="d-flex align-center justify-space-between pa-4 border-b">
        <span class="text-h6 font-weight-bold">Update Promotion — {{ form.code }}</span>
        <v-btn icon="mdi-close" variant="text" size="small" @click="$emit('update:modelValue', false)" />
      </v-card-title>
      <v-form ref="form" v-model="valid" @submit.prevent="submitForm">
        <v-card-text class="pa-4">
          <v-row dense>
            <v-col cols="12" sm="5">
              <v-text-field v-model="form.code" label="Promo Code *" variant="outlined" density="compact" :rules="[rules.required]" />
            </v-col>
            <v-col cols="12" sm="7">
              <v-text-field v-model="form.name" label="Campaign Name *" variant="outlined" density="compact" :rules="[rules.required]" />
            </v-col>
            <v-col cols="12" sm="4">
              <v-select v-model="form.discountType" :items="['Percentage', 'Fixed']" label="Type *" variant="outlined" density="compact" />
            </v-col>
            <v-col cols="12" sm="4">
              <v-text-field v-model.number="form.discountValue" label="Discount Value *" type="number" min="1" variant="outlined" density="compact" :rules="[rules.positive]" />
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
              <v-select v-model="form.status" :items="['Active', 'Scheduled', 'Expired', 'Disabled']" label="Status" variant="outlined" density="compact" />
            </v-col>
          </v-row>
        </v-card-text>
        <v-card-actions class="pa-4 border-t justify-end ga-2">
          <v-btn variant="text" @click="$emit('update:modelValue', false)">Cancel</v-btn>
          <v-btn type="submit" color="primary" variant="flat">Update Promotion</v-btn>
        </v-card-actions>
      </v-form>
    </v-card>
  </v-dialog>
</template>

<script>
export default {
  name: "UpdatePromotion",
  props: {
    modelValue: { type: Boolean, default: false },
    promotion: { type: Object, default: null },
  },
  emits: ["update:modelValue", "updated"],
  data() {
    return {
      valid: false,
      form: {},
      rules: {
        required: (v) => !!(v && String(v).trim()) || "Required",
        positive: (v) => Number(v) > 0 || "Must be > 0",
      },
    };
  },
  watch: {
    promotion: {
      immediate: true,
      handler(val) {
        if (val) this.form = { ...val };
      },
    },
  },
  methods: {
    async submitForm() {
      const { valid } = await this.$refs.form.validate();
      if (!valid) return;
      this.$emit("updated", { ...this.form });
    },
  },
};
</script>
