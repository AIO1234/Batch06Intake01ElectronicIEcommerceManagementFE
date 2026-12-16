<template>
  <!-- Update Inventory Form Component (Child of InventoryModule/Components/Table.vue) -->
  <div class="pl-3 pr-3 mt-1">
    <v-container class="form pa-0">
      <v-form v-model="isFormValid">
        <v-row>
          <v-col lg="6" md="6" cols="12">
            <label class="label">
              SKU / Item Code <span class="text-red">*</span>
            </label>
            <div class="mt-2"></div>
            <v-text-field
              v-model="form.sku"
              variant="outlined"
              density="comfortable"
              :rules="[required]"
            ></v-text-field>
          </v-col>

          <v-col lg="6" md="6" cols="12">
            <label class="label">
              Category <span class="text-red">*</span>
            </label>
            <div class="mt-2"></div>
            <v-select
              v-model="form.category"
              :items="categoryOptions"
              variant="outlined"
              density="comfortable"
              :rules="[required]"
            ></v-select>
          </v-col>

          <v-col lg="12" cols="12">
            <label class="label">
              Product / Item Name <span class="text-red">*</span>
            </label>
            <div class="mt-2"></div>
            <v-text-field
              v-model="form.product_name"
              variant="outlined"
              density="comfortable"
              :rules="[required]"
            ></v-text-field>
          </v-col>

          <v-col lg="6" md="6" cols="12">
            <label class="label">
              Stock Quantity <span class="text-red">*</span>
            </label>
            <div class="mt-2"></div>
            <v-text-field
              v-model="form.quantity"
              type="number"
              variant="outlined"
              density="comfortable"
              :rules="[required, nonNegativeInteger]"
            ></v-text-field>
          </v-col>

          <v-col lg="6" md="6" cols="12">
            <label class="label">
              Unit Price (Rs.) <span class="text-red">*</span>
            </label>
            <div class="mt-2"></div>
            <v-text-field
              v-model="form.unit_price"
              type="number"
              variant="outlined"
              density="comfortable"
              :rules="[required, positiveNumber]"
            ></v-text-field>
          </v-col>

          <v-col lg="6" md="6" cols="12">
            <label class="label">
              Reorder Alert Level
              <span class="text-caption text-grey-darken-1 font-weight-regular ml-1">(Optional)</span>
            </label>
            <div class="mt-2"></div>
            <v-text-field
              v-model="form.reorder_level"
              type="number"
              variant="outlined"
              density="comfortable"
            ></v-text-field>
          </v-col>

          <v-col lg="6" md="6" cols="12">
            <label class="label">
              Warehouse / Rack Location
              <span class="text-caption text-grey-darken-1 font-weight-regular ml-1">(Optional)</span>
            </label>
            <div class="mt-2"></div>
            <v-text-field
              v-model="form.location"
              variant="outlined"
              density="comfortable"
            ></v-text-field>
          </v-col>

          <v-col lg="12" cols="12">
            <label class="label">
              Remarks / Description
              <span class="text-caption text-grey-darken-1 font-weight-regular ml-1">(Optional)</span>
            </label>
            <div class="mt-2"></div>
            <v-textarea
              v-model="form.remarks"
              variant="outlined"
              density="comfortable"
              rows="2"
            ></v-textarea>
          </v-col>

          <v-col cols="12">
            <v-btn
              variant="none"
              block
              class="update_button"
              :loading="showloader"
              :disabled="!isFormValid"
              @click="updateInventory()"
            >
              <span class="text">Update</span>
            </v-btn>
          </v-col>
        </v-row>
      </v-form>
    </v-container>
  </div>
</template>

<script>
export default {
  name: "UpdateInventory",

  // Receive selected row from parent Table.vue via one-way prop
  props: {
    selectedItem: {
      type: Object,
      default: () => ({}),
    },
  },

  emits: ["closeModal", "updated"],

  data() {
    return {
      isFormValid: false,
      showloader: false,
      categoryOptions: [
        "Laptops & Computers",
        "Monitors & Displays",
        "Computer Accessories",
        "Audio & Headphones",
        "Smartphones & Tablets",
        "Networking & Storage",
      ],
      form: {
        id: null,
        sku: "",
        product_name: "",
        category: "",
        quantity: 0,
        unit_price: 0,
        reorder_level: 5,
        location: "",
        remarks: "",
      },
    };
  },

  // Copy prop into local form so we never mutate parent props directly
  created() {
    if (this.selectedItem) {
      this.form = { ...this.selectedItem };
    }
  },

  methods: {
    required(v) {
      return (v !== null && v !== undefined && String(v).trim() !== "") || "Field is required";
    },
    nonNegativeInteger(v) {
      return (/^\d+$/.test(String(v)) && Number(v) >= 0) || "Must be a valid quantity (0 or more)";
    },
    positiveNumber(v) {
      return (!isNaN(v) && Number(v) > 0) || "Must be a valid price greater than 0";
    },

    // Emit updated record back to parent Table.vue
    updateInventory() {
      if (!this.isFormValid) return;
      this.showloader = true;

      const updated = {
        ...this.form,
        sku: String(this.form.sku).trim(),
        product_name: String(this.form.product_name).trim(),
        quantity: Number(this.form.quantity),
        unit_price: Number(this.form.unit_price),
        reorder_level: this.form.reorder_level !== "" ? Number(this.form.reorder_level) : 5,
      };

      this.showloader = false;
      this.$emit("updated", updated);
    },
  },
};
</script>
