<template>
  <v-dialog
    :model-value="modelValue"
    max-width="500px"
    @update:model-value="$emit('update:modelValue', $event)"
  >
    <v-card>
      <v-card-title class="pt-5 px-6">Add Customer</v-card-title>
      <v-card-text class="px-6">
        <v-form ref="formRef" @submit.prevent="submit">
          <v-text-field
            v-model="form.name"
            label="Customer / Company Name"
            :rules="[rules.required]"
            variant="outlined"
            class="mb-3"
          />
          <v-text-field
            v-model="form.city"
            label="City"
            :rules="[rules.required]"
            variant="outlined"
            class="mb-3"
          />
          <v-text-field
            v-model="form.email"
            label="Email"
            type="email"
            :rules="[rules.required, rules.email]"
            variant="outlined"
            class="mb-3"
          />
          <v-text-field
            v-model="form.phone"
            label="Phone Number"
            :rules="[rules.required]"
            variant="outlined"
            class="mb-3"
          />
          <v-select
            v-model="form.status"
            label="Status"
            :items="['Active', 'On hold', 'Inactive']"
            variant="outlined"
          />
        </v-form>
      </v-card-text>
      <v-card-actions class="justify-end px-6 pb-5">
        <v-btn variant="text" @click="$emit('update:modelValue', false)">
          Cancel
        </v-btn>
        <v-btn class="tc-btn-primary px-4" @click="submit">Save</v-btn>
      </v-card-actions>
    </v-card>
  </v-dialog>
</template>

<script>
export default {
  props: {
    modelValue: { type: Boolean, default: false },
  },
  emits: ["update:modelValue", "save"],
  data() {
    return {
      form: {
        name: "",
        city: "Colombo",
        email: "",
        phone: "",
        status: "Active",
      },
      rules: {
        required: (v) => !!v || "This field is required",
        email: (v) => /.+@.+\..+/.test(v) || "Enter a valid email",
      },
    };
  },
  methods: {
    async submit() {
      const result = await this.$refs.formRef?.validate();
      if (result && result.valid === false) return;
      this.$emit("save", { ...this.form });
      this.form = {
        name: "",
        city: "Colombo",
        email: "",
        phone: "",
        status: "Active",
      };
    },
  },
};
</script>