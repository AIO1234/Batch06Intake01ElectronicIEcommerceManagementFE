<template>
  <v-dialog
    :model-value="modelValue"
    max-width="500px"
    @update:model-value="$emit('update:modelValue', $event)"
  >
    <v-card>
      <v-card-title>Update Customer</v-card-title>
      <v-card-text>
        <v-form ref="formRef" @submit.prevent="submit">
          <v-text-field
            v-model="form.name"
            label="Full Name"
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
            :items="['Active', 'Inactive']"
            variant="outlined"
          />
        </v-form>
      </v-card-text>
      <v-card-actions class="justify-end">
        <v-btn variant="text" @click="$emit('update:modelValue', false)">
          Cancel
        </v-btn>
        <v-btn color="primary" @click="submit">Update</v-btn>
        //sample
      </v-card-actions>
    </v-card>
  </v-dialog>
</template>

<script setup>
import { ref, reactive, watch } from 'vue';

const props = defineProps({
  modelValue: Boolean,
  customer: {
    type: Object,
    default: null,
  },
});

const emit = defineEmits(['update:modelValue', 'update']);

const formRef = ref(null);
const form = reactive({
  id: null,
  name: '',
  email: '',
  phone: '',
  status: 'Active',
});

watch(
  () => props.customer,
  (val) => {
    if (val) {
      Object.assign(form, val);
    }
  },
  { immediate: true }
);

const rules = {
  required: (v) => !!v || 'This field is required',
  email: (v) => /.+@.+\..+/.test(v) || 'Enter a valid email',
};

const submit = async () => {
  const { valid } = await formRef.value.validate();
  if (!valid) return;
  emit('update', { ...form });
};
</script>
