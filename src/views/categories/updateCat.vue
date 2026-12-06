<template>
  <v-dialog
    :model-value="modelValue"
    max-width="500px"
    @update:model-value="$emit('update:modelValue', $event)"
  >
    <v-card>
      <v-card-title>Update Category</v-card-title>
      <v-card-text>
        <v-form ref="formRef" @submit.prevent="submit">
          <v-text-field
            v-model="form.name"
            label="Category Name"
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
        
      </v-card-actions>
    </v-card>
  </v-dialog>
</template>

<script setup>
import { ref, reactive, watch } from 'vue';

const props = defineProps({
  modelValue: Boolean,
  category: {
    type: Object,
    default: null,
  },
});

const emit = defineEmits(['update:modelValue', 'update']);

const formRef = ref(null);
const form = reactive({
  id: null,
  name: '',
  status: 'Active',
});

watch(
  () => props.category,
  (val) => {
    if (val) {
      Object.assign(form, val);
    }
  },
  { immediate: true }
);

const rules = {
  required: (v) => !!v || 'This field is required',
};

const submit = async () => {
  const { valid } = await formRef.value.validate();
  if (!valid) return;
  emit('update', { ...form });
};
</script>
