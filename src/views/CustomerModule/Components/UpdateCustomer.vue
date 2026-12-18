<template>
  <v-dialog
    :model-value="modelValue"
    max-width="500px"
    @update:model-value="$emit('update:modelValue', $event)"
  >
    <v-card>
      <v-card-title class="pt-5 px-6">
        {{ readOnly ? "Customer Details" : "Update Customer" }}
      </v-card-title>
      <v-card-text class="px-6">
        <v-form ref="formRef" @submit.prevent="submit">
          <v-text-field
            v-model="form.name"
            label="Customer / Company Name"
            :rules="[rules.required]"
            :readonly="readOnly"
            variant="outlined"
            class="mb-3"
          />
          <v-text-field
            v-model="form.city"
            label="City"
            :rules="[rules.required]"
            :readonly="readOnly"
            variant="outlined"
            class="mb-3"
          />
          <v-text-field
            v-model="form.email"
            label="Email"
            type="email"
            :rules="[rules.required, rules.email]"
            :readonly="readOnly"
            variant="outlined"
            class="mb-3"
          />
          <v-text-field
            v-model="form.phone"
            label="Phone Number"
            :rules="[rules.required]"
            :readonly="readOnly"
            variant="outlined"
            class="mb-3"
          />
          <v-select
            v-model="form.status"
            label="Status"
            :items="['Active', 'On hold', 'Inactive']"
            :readonly="readOnly"
            variant="outlined"
          />
        </v-form>
      </v-card-text>
      <v-card-actions class="justify-end px-6 pb-5">
        <v-btn variant="text" @click="$emit('update:modelValue', false)">
          {{ readOnly ? "Close" : "Cancel" }}
        </v-btn>
        <v-btn
          v-if="!readOnly"
          class="tc-btn-primary px-4"
          @click="submit"
        >
          Update
        </v-btn>
      </v-card-actions>
    </v-card>
  </v-dialog>
</template>

<script>
export default {
  props: {
    modelValue: { type: Boolean, default: false },
    customer: { type: Object, default: null },
    readOnly: { type: Boolean, default: false },
  },
  emits: ["update:modelValue", "update"],
  data() {
    return {
      form: {
        id: null,
        code: "",
        name: "",
        city: "",
        email: "",
        phone: "",
        orders: 0,
        balance: 0,
        lifetimeValue: 0,
        status: "Active",
      },
      rules: {
        required: (v) => !!v || "This field is required",
        email: (v) => /.+@.+\..+/.test(v) || "Enter a valid email",
      },
    };
  },
  watch: {
    customer: {
      immediate: true,
      handler(val) {
        if (val) {
          this.form = { ...val };
        }
      },
    },
  },
  methods: {
    async submit() {
      if (this.readOnly) return;
      const result = await this.$refs.formRef?.validate();
      if (result && result.valid === false) return;
      this.$emit("update", { ...this.form });
    },
  },
};
</script>