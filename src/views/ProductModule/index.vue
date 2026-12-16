<template>
  <v-container fluid class="pa-4 pa-md-6">
    <!-- KPI Row -->
    <v-row class="mb-4" dense>
      <v-col cols="12" sm="6" md="3">
        <v-card elevation="0" rounded="lg" class="border pa-4">
          <div class="d-flex align-center justify-space-between">
            <div>
              <div class="text-caption text-medium-emphasis font-weight-medium">Total Products / SKUs</div>
              <div class="text-h5 font-weight-bold mt-1">{{ products.length }}</div>
            </div>
            <v-avatar color="primary" variant="tonal" size="44" rounded="lg">
              <v-icon icon="mdi-cube-outline" />
            </v-avatar>
          </div>
        </v-card>
      </v-col>

      <v-col cols="12" sm="6" md="3">
        <v-card elevation="0" rounded="lg" class="border pa-4">
          <div class="d-flex align-center justify-space-between">
            <div>
              <div class="text-caption text-medium-emphasis font-weight-medium">Active SKUs</div>
              <div class="text-h5 font-weight-bold text-success mt-1">{{ activeCount }}</div>
            </div>
            <v-avatar color="success" variant="tonal" size="44" rounded="lg">
              <v-icon icon="mdi-check-circle-outline" />
            </v-avatar>
          </div>
        </v-card>
      </v-col>

      <v-col cols="12" sm="6" md="3">
        <v-card elevation="0" rounded="lg" class="border pa-4">
          <div class="d-flex align-center justify-space-between">
            <div>
              <div class="text-caption text-medium-emphasis font-weight-medium">Low / Out of Stock</div>
              <div class="text-h5 font-weight-bold text-error mt-1">{{ lowStockCount }}</div>
            </div>
            <v-avatar color="error" variant="tonal" size="44" rounded="lg">
              <v-icon icon="mdi-alert-outline" />
            </v-avatar>
          </div>
        </v-card>
      </v-col>

      <v-col cols="12" sm="6" md="3">
        <v-card elevation="0" rounded="lg" class="border pa-4">
          <div class="d-flex align-center justify-space-between">
            <div>
              <div class="text-caption text-medium-emphasis font-weight-medium">Catalog Retail Value</div>
              <div class="text-h6 font-weight-bold text-primary mt-1">
                LKR {{ formatCurrency(catalogValue) }}
              </div>
            </div>
            <v-avatar color="info" variant="tonal" size="44" rounded="lg">
              <v-icon icon="mdi-tag-multiple-outline" />
            </v-avatar>
          </div>
        </v-card>
      </v-col>
    </v-row>

    <!-- Main Products Card -->
    <v-card elevation="0" rounded="lg" class="border">
      <v-card-title class="d-flex flex-wrap align-center justify-space-between ga-3 pa-4 border-b">
        <div>
          <div class="text-h6 font-weight-bold">Products & SKUs Catalog</div>
          <div class="text-caption text-medium-emphasis">
            Manage electronics SKUs, pricing, category assignments, and browsing filters
          </div>
        </div>
        <div class="d-flex flex-wrap align-center ga-2">
          <v-btn
            variant="outlined"
            color="primary"
            prepend-icon="mdi-shape-outline"
            to="/admin/categories"
          >
            Categories
          </v-btn>
          <v-btn color="primary" prepend-icon="mdi-plus" @click="addDialog = true">
            Add Product / SKU
          </v-btn>
        </div>
      </v-card-title>

      <!-- Browsing & Filtering Toolbar -->
      <div class="pa-4 pb-2">
        <v-row dense align="center">
          <v-col cols="12" md="4">
            <v-text-field
              v-model="search"
              density="compact"
              variant="outlined"
              placeholder="Search SKU, product name, or brand..."
              prepend-inner-icon="mdi-magnify"
              hide-details
              clearable
            />
          </v-col>
          <v-col cols="12" sm="6" md="4">
            <v-select
              v-model="categoryFilter"
              :items="categoryFilterItems"
              item-title="title"
              item-value="value"
              density="compact"
              variant="outlined"
              label="Filter by Category"
              hide-details
            />
          </v-col>
          <v-col cols="12" sm="6" md="4">
            <v-select
              v-model="statusFilter"
              :items="['All', 'Active', 'Out of Stock', 'Inactive']"
              density="compact"
              variant="outlined"
              label="Status"
              hide-details
            />
          </v-col>
        </v-row>
      </div>

      <ProductTable
        :products="filteredProducts"
        @edit="openEdit"
        @delete="handleDelete"
      />
    </v-card>

    <AddProduct
      v-model="addDialog"
      :categories="categories"
      @saved="handleAdd"
    />

    <UpdateProduct
      v-model="editDialog"
      :product="selectedProduct"
      :categories="categories"
      @updated="handleUpdate"
    />

    <v-snackbar v-model="snackbar.show" :color="snackbar.color" timeout="3000" location="top right">
      {{ snackbar.message }}
    </v-snackbar>
  </v-container>
</template>

<script>
import {
  catalogStore,
  addProduct,
  updateProduct,
  deleteProduct,
} from "@/services/catalogData";
import ProductTable from "./Components/Table.vue";
import AddProduct from "./Components/AddProduct.vue";
import UpdateProduct from "./Components/UpdateProduct.vue";

export default {
  name: "ProductModuleIndex",
  components: {
    ProductTable,
    AddProduct,
    UpdateProduct,
  },
  data() {
    return {
      search: "",
      categoryFilter: "All",
      statusFilter: "All",
      addDialog: false,
      editDialog: false,
      selectedProduct: null,
      snackbar: {
        show: false,
        message: "",
        color: "success",
      },
    };
  },
  computed: {
    categories() {
      return catalogStore.categories;
    },
    products() {
      return catalogStore.products;
    },
    categoryFilterItems() {
      return [
        { title: "All Categories", value: "All" },
        ...this.categories
          .filter((c) => !c.parentId)
          .map((c) => ({ title: c.name, value: c.id })),
      ];
    },
    activeCount() {
      return this.products.filter((p) => p.status === "Active").length;
    },
    lowStockCount() {
      return this.products.filter((p) => p.stockQty <= p.minStockLevel).length;
    },
    catalogValue() {
      return this.products.reduce(
        (sum, p) => sum + Number(p.stockQty || 0) * Number(p.sellingPrice || 0),
        0
      );
    },
    filteredProducts() {
      return this.products.filter((p) => {
        const matchesCat =
          this.categoryFilter === "All" || p.categoryId === this.categoryFilter;
        const matchesStatus =
          this.statusFilter === "All" || p.status === this.statusFilter;
        const q = (this.search || "").trim().toLowerCase();
        const matchesSearch =
          !q ||
          p.sku.toLowerCase().includes(q) ||
          p.name.toLowerCase().includes(q) ||
          p.brand.toLowerCase().includes(q);
        return matchesCat && matchesStatus && matchesSearch;
      });
    },
  },
  methods: {
    formatCurrency(val) {
      return Number(val || 0).toLocaleString("en-LK", {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
      });
    },
    showNotice(message, color = "success") {
      this.snackbar = { show: true, message, color };
    },
    handleAdd(payload) {
      addProduct(payload);
      this.addDialog = false;
      this.showNotice(`Product "${payload.name}" (${payload.sku}) added.`);
    },
    openEdit(product) {
      this.selectedProduct = { ...product };
      this.editDialog = true;
    },
    handleUpdate(payload) {
      updateProduct(payload.id, payload);
      this.editDialog = false;
      this.selectedProduct = null;
      this.showNotice(`Product "${payload.name}" updated.`);
    },
    handleDelete(product) {
      deleteProduct(product.id);
      this.showNotice(`Product "${product.name}" deleted.`, "info");
    },
  },
};
</script>
