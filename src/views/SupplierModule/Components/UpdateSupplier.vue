<template>
  <v-dialog :model-value="modelValue" max-width="640" persistent @update:model-value="$emit('update:modelValue', $event)">
    <v-card rounded="lg">
      <v-card-title class="d-flex align-center justify-space-between pa-4 border-b">
        <div>
          <div class="text-h6 font-weight-bold">Update Supplier</div>
          <div class="text-caption text-medium-emphasis">
            {{ form.supplierCode }} — Modify supplier details or active status
          </div>
        </div>
        <v-btn icon="mdi-close" variant="text" size="small" @click="closeDialog" />
      </v-card-title>

      <v-form ref="form" v-model="valid" @submit.prevent="submitForm">
        <v-card-text class="pa-4">
          <v-row dense>
            <v-col cols="12" sm="6">
              <v-text-field
                v-model="form.name"
                label="Supplier / Company Name *"
                variant="outlined"
                density="compact"
                :rules="[rules.required]"
              />
            </v-col>
            <v-col cols="12" sm="6">
              <v-text-field
                v-model="form.contactPerson"
                label="Contact Person *"
                variant="outlined"
                density="compact"
                :rules="[rules.required]"
              />
            </v-col>
            <v-col cols="12" sm="6">
              <v-text-field
                v-model="form.email"
                label="Email Address *"
                type="email"
                variant="outlined"
                density="compact"
                :rules="[rules.required, rules.email]"
              />
            </v-col>
            <v-col cols="12" sm="6">
              <v-text-field
                v-model="form.phone"
                label="Phone Number *"
                variant="outlined"
                density="compact"
                :rules="[rules.required]"
              />
            </v-col>
            <v-col cols="12" sm="6">
              <v-select
                v-model="form.category"
                :items="categories"
                label="Supply Category *"
                variant="outlined"
                density="compact"
                :rules="[rules.required]"
              />
            </v-col>
            <v-col cols="12" sm="6">
              <v-select
                v-model="form.paymentTerms"
                :items="['COD', 'Net 15', 'Net 30', 'Net 45', 'Net 60']"
                label="Payment Terms *"
                variant="outlined"
                density="compact"
                :rules="[rules.required]"
              />
            </v-col>
            <v-col cols="12">
              <v-text-field
                v-model="form.address"
                label="Business Address *"
                variant="outlined"
                density="compact"
                :rules="[rules.required]"
              />
            </v-col>
            <v-col cols="12" sm="6">
              <v-select
                v-model="form.status"
                :items="['Active', 'Inactive']"
                label="Status"
                variant="outlined"
                density="compact"
              />
            </v-col>
          </v-row>
        </v-card-text>

        <v-card-actions class="pa-4 border-t justify-end ga-2">
          <v-btn variant="text" @click="closeDialog">Cancel</v-btn>
          <v-btn type="submit" color="primary" variant="flat" prepend-icon="mdi-check">
            Update Supplier
          </v-btn>
        </v-card-actions>
      </v-form>
    </v-card>
  </v-dialog>
</template>

<script>
export default {
  name: "UpdateSupplier",
  props: {
    modelValue: {
      type: Boolean,
      default: false,
    },
    supplier: {
      type: Object,
      default: null,
    },
  },
  emits: ["update:modelValue", "updated"],
  data() {
    return {
      valid: false,
      categories: [
        "Laptops & Computing",
        "Mobile & Audio",
        "Peripherals & Displays",
        "PC Components & Storage",
        "Accessories & Power",
        "Networking & Smart Home",
      ],
      form: {},
      rules: {
        required: (v) => !!(v && String(v).trim()) || "This field is required",
        email: (v) => /.+@.+\..+/.test(v) || "Enter a valid email address",
      },
    };
  },
  watch: {
    supplier: {
      immediate: true,
      handler(val) {
        if (val) {
          this.form = { ...val };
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
      this.$emit("updated", { ...this.form });
    },
  },
};
</script>
