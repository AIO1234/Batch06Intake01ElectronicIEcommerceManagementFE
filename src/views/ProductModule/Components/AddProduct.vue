<template>
  <v-dialog :model-value="modelValue" max-width="680" persistent @update:model-value="$emit('update:modelValue', $event)">
    <v-card rounded="lg">
      <v-card-title class="d-flex align-center justify-space-between pa-4 border-b">
        <div>
          <div class="text-h6 font-weight-bold">Add Product / SKU</div>
          <div class="text-caption text-medium-emphasis">
            Create a new product and assign it to a category and optional subcategory
          </div>
        </div>
        <v-btn icon="mdi-close" variant="text" size="small" @click="closeDialog" />
      </v-card-title>

      <v-form ref="form" v-model="valid" @submit.prevent="submitForm">
        <v-card-text class="pa-4">
          <v-row dense>
            <v-col cols="12" sm="4">
              <v-text-field
                v-model="form.sku"
                label="SKU Code *"
                placeholder="SKU-LAP-010"
                variant="outlined"
                density="compact"
                :rules="[rules.required]"
              />
            </v-col>
            <v-col cols="12" sm="8">
              <v-text-field
                v-model="form.name"
                label="Product Name *"
                variant="outlined"
                density="compact"
                :rules="[rules.required]"
              />
            </v-col>
            <v-col cols="12" sm="4">
              <v-text-field
                v-model="form.brand"
                label="Brand *"
                variant="outlined"
                density="compact"
                :rules="[rules.required]"
              />
            </v-col>
            <v-col cols="12" sm="4">
              <v-select
                v-model="form.categoryId"
                :items="parentCategories"
                item-title="name"
                item-value="id"
                label="Category *"
                variant="outlined"
                density="compact"
                :rules="[rules.required]"
                @update:model-value="form.subcategoryId = null"
              />
            </v-col>
            <v-col cols="12" sm="4">
              <v-select
                v-model="form.subcategoryId"
                :items="availableSubcategories"
                item-title="name"
                item-value="id"
                label="Subcategory (Optional)"
                variant="outlined"
                density="compact"
                clearable
                :disabled="!availableSubcategories.length"
              />
            </v-col>
            <v-col cols="12" sm="6">
              <v-text-field
                v-model.number="form.costPrice"
                label="Cost Price (LKR) *"
                type="number"
                min="1"
                variant="outlined"
                density="compact"
                :rules="[rules.positive]"
              />
            </v-col>
            <v-col cols="12" sm="6">
              <v-text-field
                v-model.number="form.sellingPrice"
                label="Selling Price (LKR) *"
                type="number"
                min="1"
                variant="outlined"
                density="compact"
                :rules="[rules.positive]"
              />
            </v-col>
            <v-col cols="12" sm="4">
              <v-text-field
                v-model.number="form.stockQty"
                label="Opening Stock *"
                type="number"
                min="0"
                variant="outlined"
                density="compact"
              />
            </v-col>
            <v-col cols="12" sm="4">
              <v-text-field
                v-model.number="form.minStockLevel"
                label="Min Stock Alert *"
                type="number"
                min="1"
                variant="outlined"
                density="compact"
              />
            </v-col>
            <v-col cols="12" sm="4">
              <v-select
                v-model="form.status"
                :items="['Active', 'Out of Stock', 'Inactive']"
                label="Status"
                variant="outlined"
                density="compact"
              />
            </v-col>
            <v-col cols="12">
              <v-text-field
                v-model="form.warranty"
                label="Warranty Terms"
                placeholder="e.g. 1 Year Official"
                variant="outlined"
                density="compact"
              />
            </v-col>
          </v-row>
        </v-card-text>

        <v-card-actions class="pa-4 border-t justify-end ga-2">
          <v-btn variant="text" @click="closeDialog">Cancel</v-btn>
          <v-btn type="submit" color="primary" variant="flat" prepend-icon="mdi-content-save-outline">
            Save Product
          </v-btn>
        </v-card-actions>
      </v-form>
    </v-card>
  </v-dialog>
</template>

<script>
export default {
  name: "AddProduct",
  props: {
    modelValue: {
      type: Boolean,
      default: false,
    },
    categories: {
      type: Array,
      default: () => [],
    },
  },
  emits: ["update:modelValue", "saved"],
  data() {
    return {
      valid: false,
      form: {
        sku: "",
        name: "",
        brand: "",
        categoryId: null,
        subcategoryId: null,
        costPrice: 0,
        sellingPrice: 0,
        stockQty: 10,
        minStockLevel: 5,
        warranty: "1 Year Official",
        status: "Active",
      },
      rules: {
        required: (v) => (v !== null && v !== undefined && String(v).trim() !== "") || "Required",
        positive: (v) => Number(v) > 0 || "Must be > 0",
      },
    };
  },
  computed: {
    parentCategories() {
      return this.categories.filter((c) => !c.parentId && c.status === "Active");
    },
    availableSubcategories() {
      if (!this.form.categoryId) return [];
      return this.categories.filter(
        (c) => c.parentId === this.form.categoryId && c.status === "Active"
      );
    },
  },
  methods: {
    resetForm() {
      this.form = {
        sku: "",
        name: "",
        brand: "",
        categoryId: null,
        subcategoryId: null,
        costPrice: 0,
        sellingPrice: 0,
        stockQty: 10,
        minStockLevel: 5,
        warranty: "1 Year Official",
        status: "Active",
      };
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
