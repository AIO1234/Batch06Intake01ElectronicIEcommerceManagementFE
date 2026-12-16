<template>
  <v-dialog :model-value="modelValue" max-width="600" persistent @update:model-value="$emit('update:modelValue', $event)">
    <v-card rounded="lg">
      <v-card-title class="d-flex align-center justify-space-between pa-4 border-b">
        <span class="text-h6 font-weight-bold">Add Employee</span>
        <v-btn icon="mdi-close" variant="text" size="small" @click="closeDialog" />
      </v-card-title>
      <v-form ref="form" v-model="valid" @submit.prevent="submitForm">
        <v-card-text class="pa-4">
          <v-row dense>
            <v-col cols="12" sm="6">
              <v-text-field v-model="form.name" label="Full Name *" variant="outlined" density="compact" :rules="[rules.required]" />
            </v-col>
            <v-col cols="12" sm="6">
              <v-text-field v-model="form.email" label="Work Email *" type="email" variant="outlined" density="compact" :rules="[rules.required, rules.email]" />
            </v-col>
            <v-col cols="12" sm="6">
              <v-text-field v-model="form.phone" label="Phone Number *" variant="outlined" density="compact" :rules="[rules.required]" />
            </v-col>
            <v-col cols="12" sm="6">
              <v-select v-model="form.role" :items="roles" label="Assigned Role *" variant="outlined" density="compact" :rules="[rules.required]" />
            </v-col>
            <v-col cols="12" sm="6">
              <v-text-field v-model="form.department" label="Department *" variant="outlined" density="compact" :rules="[rules.required]" />
            </v-col>
            <v-col cols="12" sm="6">
              <v-select v-model="form.status" :items="['Active', 'Inactive']" label="Status" variant="outlined" density="compact" />
            </v-col>
          </v-row>
        </v-card-text>
        <v-card-actions class="pa-4 border-t justify-end ga-2">
          <v-btn variant="text" @click="closeDialog">Cancel</v-btn>
          <v-btn type="submit" color="primary" variant="flat">Save Employee</v-btn>
        </v-card-actions>
      </v-form>
    </v-card>
  </v-dialog>
</template>

<script>
export default {
  name: "AddUser",
  props: { modelValue: { type: Boolean, default: false } },
  emits: ["update:modelValue", "saved"],
  data() {
    return {
      valid: false,
      roles: ["Admin", "Inventory Manager", "Procurement Staff", "Order Fulfillment", "Finance Staff", "Catalog Manager"],
      form: { name: "", email: "", phone: "", role: "Order Fulfillment", department: "Operations", status: "Active" },
      rules: {
        required: (v) => !!(v && String(v).trim()) || "Required",
        email: (v) => /.+@.+\..+/.test(v) || "Enter a valid email",
      },
    };
  },
  methods: {
    resetForm() {
      this.form = { name: "", email: "", phone: "", role: "Order Fulfillment", department: "Operations", status: "Active" };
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
