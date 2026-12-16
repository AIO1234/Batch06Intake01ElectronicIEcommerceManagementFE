<template>
  <div>
    <v-data-table
      :headers="headers"
      :items="products"
      item-value="id"
      density="comfortable"
      hover
      class="elevation-0"
    >
      <template #item.sku="{ item }">
        <span class="font-weight-bold text-primary">{{ item.sku }}</span>
      </template>

      <template #item.name="{ item }">
        <div class="font-weight-medium">{{ item.name }}</div>
        <div class="text-caption text-medium-emphasis">{{ item.brand }} • {{ item.warranty }}</div>
      </template>

      <template #item.categoryId="{ item }">
        <div>
          <v-chip size="x-small" color="primary" variant="tonal" class="mr-1">
            {{ categoryName(item.categoryId) }}
          </v-chip>
          <v-chip v-if="item.subcategoryId" size="x-small" color="deep-purple" variant="tonal">
            {{ categoryName(item.subcategoryId) }}
          </v-chip>
        </div>
      </template>

      <template #item.sellingPrice="{ item }">
        <div class="font-weight-bold">LKR {{ formatCurrency(item.sellingPrice) }}</div>
        <div class="text-caption text-medium-emphasis">
          Cost: LKR {{ formatCurrency(item.costPrice) }}
        </div>
      </template>

      <template #item.stockQty="{ item }">
        <v-chip
          size="small"
          :color="item.stockQty === 0 ? 'error' : item.stockQty <= item.minStockLevel ? 'warning' : 'success'"
          variant="tonal"
        >
          {{ item.stockQty }} units (Min {{ item.minStockLevel }})
        </v-chip>
      </template>

      <template #item.status="{ item }">
        <v-chip
          size="small"
          :color="item.status === 'Active' ? 'success' : item.status === 'Out of Stock' ? 'error' : 'warning'"
          variant="tonal"
        >
          {{ item.status }}
        </v-chip>
      </template>

      <template #item.actions="{ item }">
        <div class="d-flex align-center justify-end ga-1">
          <v-btn
            icon="mdi-pencil-outline"
            size="small"
            variant="text"
            color="primary"
            title="Edit Product"
            @click="$emit('edit', item)"
          />
          <v-btn
            icon="mdi-delete-outline"
            size="small"
            variant="text"
            color="error"
            title="Delete Product"
            @click="confirmDelete(item)"
          />
        </div>
      </template>

      <template #no-data>
        <div class="text-center pa-8 text-medium-emphasis">
          <v-icon icon="mdi-cube-off-outline" size="40" class="mb-2" />
          <div>No products match your search or category filter.</div>
        </div>
      </template>
    </v-data-table>

    <v-dialog v-model="deleteDialog" max-width="420">
      <v-card rounded="lg">
        <v-card-title class="text-subtitle-1 font-weight-bold pa-4 border-b">
          Confirm Product Deletion
        </v-card-title>
        <v-card-text class="pa-4">
          Are you sure you want to remove
          <strong>{{ productToDelete ? productToDelete.name : "" }}</strong>?
        </v-card-text>
        <v-card-actions class="pa-4 pt-0 justify-end">
          <v-btn variant="text" @click="deleteDialog = false">Cancel</v-btn>
          <v-btn color="error" variant="flat" @click="executeDelete">Delete</v-btn>
        </v-card-actions>
      </v-card>
    </v-dialog>
  </div>
</template>

<script>
import { getCategoryName } from "@/services/catalogData";

export default {
  name: "ProductTable",
  props: {
    products: {
      type: Array,
      required: true,
    },
  },
  emits: ["edit", "delete"],
  data() {
    return {
      deleteDialog: false,
      productToDelete: null,
      headers: [
        { title: "SKU", key: "sku", sortable: true },
        { title: "Product & Brand", key: "name", sortable: true },
        { title: "Category / Subcategory", key: "categoryId", sortable: false },
        { title: "Pricing", key: "sellingPrice", sortable: true },
        { title: "Stock Level", key: "stockQty", sortable: true },
        { title: "Status", key: "status", sortable: true },
        { title: "Actions", key: "actions", sortable: false, align: "end" },
      ],
    };
  },
  methods: {
    categoryName(id) {
      return getCategoryName(id);
    },
    formatCurrency(val) {
      return Number(val || 0).toLocaleString("en-LK", {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
      });
    },
    confirmDelete(product) {
      this.productToDelete = product;
      this.deleteDialog = true;
    },
    executeDelete() {
      if (this.productToDelete) {
        this.$emit("delete", this.productToDelete);
      }
      this.deleteDialog = false;
      this.productToDelete = null;
    },
  },
};
</script>
