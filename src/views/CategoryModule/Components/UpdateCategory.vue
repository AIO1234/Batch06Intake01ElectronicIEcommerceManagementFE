<template>
  <v-dialog :model-value="modelValue" max-width="560" persistent @update:model-value="$emit('update:modelValue', $event)">
    <v-card v-if="form.id" rounded="lg">
      <v-card-title class="d-flex align-center justify-space-between pa-4 border-b">
        <div>
          <div class="text-h6 font-weight-bold">Update Category — {{ form.code }}</div>
          <div class="text-caption text-medium-emphasis">Edit hierarchy, description, or status</div>
        </div>
        <v-btn icon="mdi-close" variant="text" size="small" @click="closeDialog" />
      </v-card-title>

      <v-form ref="form" v-model="valid" @submit.prevent="submitForm">
        <v-card-text class="pa-4">
          <v-row dense>
            <v-col cols="12">
              <v-text-field
                v-model="form.name"
                label="Category Name *"
                variant="outlined"
                density="compact"
                :rules="[rules.required]"
              />
            </v-col>
            <v-col cols="12" sm="6">
              <v-select
                v-model="form.parentId"
                :items="eligibleParents"
                item-title="name"
                item-value="id"
                label="Parent Category (Optional)"
                variant="outlined"
                density="compact"
                clearable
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
            <v-col cols="12">
              <v-textarea
                v-model="form.description"
                label="Description"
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
            Update Category
          </v-btn>
        </v-card-actions>
      </v-form>
    </v-card>
  </v-dialog>
</template>

<script>
export default {
  name: "UpdateCategory",
  props: {
    modelValue: {
      type: Boolean,
      default: false,
    },
    category: {
      type: Object,
      default: null,
    },
    parentCategories: {
      type: Array,
      default: () => [],
    },
  },
  emits: ["update:modelValue", "updated"],
  data() {
    return {
      valid: false,
      form: {},
      rules: {
        required: (v) => !!(v && String(v).trim()) || "Category name is required",
      },
    };
  },
  computed: {
    eligibleParents() {
      return this.parentCategories.filter((c) => c.id !== this.form.id);
    },
  },
  watch: {
    category: {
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
