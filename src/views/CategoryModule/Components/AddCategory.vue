<template>
  <v-dialog :model-value="modelValue" max-width="560" persistent @update:model-value="$emit('update:modelValue', $event)">
    <v-card rounded="lg">
      <v-card-title class="d-flex align-center justify-space-between pa-4 border-b">
        <div>
          <div class="text-h6 font-weight-bold">Add Category / Subcategory</div>
          <div class="text-caption text-medium-emphasis">
            Leave Parent Category blank to create a top-level category
          </div>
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
                :items="parentCategories"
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
          <v-btn type="submit" color="primary" variant="flat" prepend-icon="mdi-content-save-outline">
            Save Category
          </v-btn>
        </v-card-actions>
      </v-form>
    </v-card>
  </v-dialog>
</template>

<script>
export default {
  name: "AddCategory",
  props: {
    modelValue: {
      type: Boolean,
      default: false,
    },
    parentCategories: {
      type: Array,
      default: () => [],
    },
  },
  emits: ["update:modelValue", "saved"],
  data() {
    return {
      valid: false,
      form: {
        name: "",
        parentId: null,
        description: "",
        status: "Active",
      },
      rules: {
        required: (v) => !!(v && String(v).trim()) || "Category name is required",
      },
    };
  },
  methods: {
    resetForm() {
      this.form = { name: "", parentId: null, description: "", status: "Active" };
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
