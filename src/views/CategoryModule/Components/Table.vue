<template>
  <div>
    <v-data-table
      :headers="headers"
      :items="categories"
      item-value="id"
      density="comfortable"
      hover
      class="elevation-0"
    >
      <template #item.code="{ item }">
        <span class="font-weight-bold text-primary">{{ item.code }}</span>
      </template>

      <template #item.name="{ item }">
        <div class="font-weight-medium">{{ item.name }}</div>
        <div class="text-caption text-medium-emphasis">{{ item.description || "No description" }}</div>
      </template>

      <template #item.parentId="{ item }">
        <v-chip
          v-if="!item.parentId"
          size="small"
          color="primary"
          variant="tonal"
          prepend-icon="mdi-folder-outline"
        >
          Parent Category
        </v-chip>
        <v-chip
          v-else
          size="small"
          color="deep-purple"
          variant="tonal"
          prepend-icon="mdi-subdirectory-arrow-right"
        >
          Sub of: {{ parentName(item.parentId) }}
        </v-chip>
      </template>

      <template #item.productCount="{ item }">
        <v-chip size="small" color="info" variant="tonal">
          {{ productCount(item.id) }} SKU(s)
        </v-chip>
      </template>

      <template #item.status="{ item }">
        <v-chip
          size="small"
          :color="item.status === 'Active' ? 'success' : 'warning'"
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
            title="Edit Category"
            @click="$emit('edit', item)"
          />
          <v-btn
            icon="mdi-delete-outline"
            size="small"
            variant="text"
            color="error"
            title="Delete Category"
            @click="confirmDelete(item)"
          />
        </div>
      </template>

      <template #no-data>
        <div class="text-center pa-8 text-medium-emphasis">
          <v-icon icon="mdi-shape-outline" size="40" class="mb-2" />
          <div>No categories found.</div>
        </div>
      </template>
    </v-data-table>

    <v-dialog v-model="deleteDialog" max-width="440">
      <v-card rounded="lg">
        <v-card-title class="text-subtitle-1 font-weight-bold pa-4 border-b">
          Confirm Category Deletion
        </v-card-title>
        <v-card-text class="pa-4">
          Are you sure you want to delete
          <strong>{{ categoryToDelete ? categoryToDelete.name : "" }}</strong>?
          Categories with assigned products or subcategories are protected (SRS FR-03.6).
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
import { getCategoryName, getProductCountForCategory } from "@/services/catalogData";

export default {
  name: "CategoryTable",
  props: {
    categories: {
      type: Array,
      required: true,
    },
  },
  emits: ["edit", "delete"],
  data() {
    return {
      deleteDialog: false,
      categoryToDelete: null,
      headers: [
        { title: "Code", key: "code", sortable: true },
        { title: "Category Name", key: "name", sortable: true },
        { title: "Hierarchy", key: "parentId", sortable: false },
        { title: "Products", key: "productCount", sortable: false },
        { title: "Status", key: "status", sortable: true },
        { title: "Actions", key: "actions", sortable: false, align: "end" },
      ],
    };
  },
  methods: {
    parentName(parentId) {
      return getCategoryName(parentId);
    },
    productCount(categoryId) {
      return getProductCountForCategory(categoryId);
    },
    confirmDelete(cat) {
      this.categoryToDelete = cat;
      this.deleteDialog = true;
    },
    executeDelete() {
      if (this.categoryToDelete) {
        this.$emit("delete", this.categoryToDelete);
      }
      this.deleteDialog = false;
      this.categoryToDelete = null;
    },
  },
};
</script>
