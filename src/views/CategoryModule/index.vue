<template>
  <v-container fluid class="pa-4 pa-md-6">
    <!-- KPI Row -->
    <v-row class="mb-4" dense>
      <v-col cols="12" sm="6" md="3">
        <v-card elevation="0" rounded="lg" class="border pa-4">
          <div class="d-flex align-center justify-space-between">
            <div>
              <div class="text-caption text-medium-emphasis font-weight-medium">Total Categories</div>
              <div class="text-h5 font-weight-bold mt-1">{{ categories.length }}</div>
            </div>
            <v-avatar color="primary" variant="tonal" size="44" rounded="lg">
              <v-icon icon="mdi-shape-outline" />
            </v-avatar>
          </div>
        </v-card>
      </v-col>

      <v-col cols="12" sm="6" md="3">
        <v-card elevation="0" rounded="lg" class="border pa-4">
          <div class="d-flex align-center justify-space-between">
            <div>
              <div class="text-caption text-medium-emphasis font-weight-medium">Parent Categories</div>
              <div class="text-h5 font-weight-bold text-info mt-1">{{ parentCategories.length }}</div>
            </div>
            <v-avatar color="info" variant="tonal" size="44" rounded="lg">
              <v-icon icon="mdi-folder-outline" />
            </v-avatar>
          </div>
        </v-card>
      </v-col>

      <v-col cols="12" sm="6" md="3">
        <v-card elevation="0" rounded="lg" class="border pa-4">
          <div class="d-flex align-center justify-space-between">
            <div>
              <div class="text-caption text-medium-emphasis font-weight-medium">Subcategories</div>
              <div class="text-h5 font-weight-bold text-deep-purple mt-1">{{ subcategoriesCount }}</div>
            </div>
            <v-avatar color="deep-purple" variant="tonal" size="44" rounded="lg">
              <v-icon icon="mdi-file-tree-outline" />
            </v-avatar>
          </div>
        </v-card>
      </v-col>

      <v-col cols="12" sm="6" md="3">
        <v-card elevation="0" rounded="lg" class="border pa-4">
          <div class="d-flex align-center justify-space-between">
            <div>
              <div class="text-caption text-medium-emphasis font-weight-medium">Assigned Products</div>
              <div class="text-h5 font-weight-bold text-success mt-1">{{ products.length }}</div>
            </div>
            <v-avatar color="success" variant="tonal" size="44" rounded="lg">
              <v-icon icon="mdi-package-variant-closed" />
            </v-avatar>
          </div>
        </v-card>
      </v-col>
    </v-row>

    <!-- Categories Data Table Card -->
    <v-card elevation="0" rounded="lg" class="border">
      <v-card-title class="d-flex flex-wrap align-center justify-space-between ga-3 pa-4 border-b">
        <div>
          <div class="text-h6 font-weight-bold">Categories & Subcategories</div>
          <div class="text-caption text-medium-emphasis">
            Organize electronics catalog hierarchy used for product assignment, browsing, and filtering
          </div>
        </div>
        <div class="d-flex flex-wrap align-center ga-2">
          <v-btn
            variant="outlined"
            color="primary"
            prepend-icon="mdi-cube-outline"
            to="/admin/products"
          >
            Products & SKUs
          </v-btn>
          <v-btn color="primary" prepend-icon="mdi-plus" @click="addDialog = true">
            Add Category
          </v-btn>
        </div>
      </v-card-title>

      <div class="pa-4 pb-2">
        <v-row dense align="center">
          <v-col cols="12" md="5">
            <v-text-field
              v-model="search"
              density="compact"
              variant="outlined"
              placeholder="Search category code, name, or description..."
              prepend-inner-icon="mdi-magnify"
              hide-details
              clearable
            />
          </v-col>
          <v-col cols="12" sm="6" md="4">
            <v-select
              v-model="levelFilter"
              :items="['All Levels', 'Parent Categories Only', 'Subcategories Only']"
              density="compact"
              variant="outlined"
              label="Hierarchy Level"
              hide-details
            />
          </v-col>
          <v-col cols="12" sm="6" md="3">
            <v-select
              v-model="statusFilter"
              :items="['All', 'Active', 'Inactive']"
              density="compact"
              variant="outlined"
              label="Status"
              hide-details
            />
          </v-col>
        </v-row>
      </div>

      <!-- Data Table (Mandatory table view, no cards) -->
      <CategoryTable
        :categories="filteredCategories"
        @edit="openEdit"
        @delete="handleDelete"
      />
    </v-card>

    <AddCategory
      v-model="addDialog"
      :parent-categories="parentCategories"
      @saved="handleAdd"
    />

    <UpdateCategory
      v-model="editDialog"
      :category="selectedCategory"
      :parent-categories="parentCategories"
      @updated="handleUpdate"
    />

    <v-snackbar v-model="snackbar.show" :color="snackbar.color" timeout="4000" location="top right">
      {{ snackbar.message }}
    </v-snackbar>
  </v-container>
</template>

<script>
import {
  catalogStore,
  addCategory,
  updateCategory,
  deleteCategory,
} from "@/services/catalogData";
import CategoryTable from "./Components/Table.vue";
import AddCategory from "./Components/AddCategory.vue";
import UpdateCategory from "./Components/UpdateCategory.vue";

export default {
  name: "CategoryModuleIndex",
  components: {
    CategoryTable,
    AddCategory,
    UpdateCategory,
  },
  data() {
    return {
      search: "",
      levelFilter: "All Levels",
      statusFilter: "All",
      addDialog: false,
      editDialog: false,
      selectedCategory: null,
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
    parentCategories() {
      return this.categories.filter((c) => !c.parentId);
    },
    subcategoriesCount() {
      return this.categories.filter((c) => !!c.parentId).length;
    },
    filteredCategories() {
      return this.categories.filter((cat) => {
        const matchesStatus = this.statusFilter === "All" || cat.status === this.statusFilter;
        const matchesLevel =
          this.levelFilter === "All Levels" ||
          (this.levelFilter === "Parent Categories Only" && !cat.parentId) ||
          (this.levelFilter === "Subcategories Only" && !!cat.parentId);
        const q = (this.search || "").trim().toLowerCase();
        const matchesSearch =
          !q ||
          cat.code.toLowerCase().includes(q) ||
          cat.name.toLowerCase().includes(q) ||
          (cat.description || "").toLowerCase().includes(q);
        return matchesStatus && matchesLevel && matchesSearch;
      });
    },
  },
  methods: {
    showNotice(message, color = "success") {
      this.snackbar = { show: true, message, color };
    },
    handleAdd(payload) {
      addCategory(payload);
      this.addDialog = false;
      this.showNotice(`Category "${payload.name}" created.`);
    },
    openEdit(cat) {
      this.selectedCategory = { ...cat };
      this.editDialog = true;
    },
    handleUpdate(payload) {
      updateCategory(payload.id, payload);
      this.editDialog = false;
      this.selectedCategory = null;
      this.showNotice(`Category "${payload.name}" updated.`);
    },
    handleDelete(cat) {
      const result = deleteCategory(cat.id);
      if (!result.ok) {
        this.showNotice(result.reason, "warning");
        return;
      }
      this.showNotice(`Category "${cat.name}" deleted.`, "info");
    },
  },
};
</script>
