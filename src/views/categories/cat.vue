<template>
  <div class="category-module">
    <HorizantalBar />
    <mobilebar />

    <div class="category-content pa-4">
      <v-row class="align-center mb-4">
        <v-col cols="12" sm="6">
          <h1 class="text-h5 font-weight-bold">Category</h1>
        </v-col>
        <v-col cols="12" sm="6" class="d-flex justify-sm-end ga-2">
          <v-text-field
            v-model="search"
            label="Search category"
            prepend-inner-icon="mdi-magnify"
            density="compact"
            variant="outlined"
            hide-details
            style="max-width: 260px"
          />
          <v-btn
            color="primary"
            prepend-icon="mdi-plus"
            @click="addDialog = true"
          >
            Add Category
          </v-btn>
        </v-col>
      </v-row>

      <CategoryTable
        :category="filteredCategory"
        :loading="loading"
        @edit="openEditDialog"
        @delete="deleteCategory"
      />

      <AddCategory
        v-model="addDialog"
        @save="addCategory"
      />

      <UpdateCategory
        v-model="editDialog"
        :category="selectedCategory"
        @update="updateCategory"
      />
    </div>
  </div>
  
</template>

<script>
import HorizantalBar from "@/components/HorizantalBar.vue";
import mobilebar from "@/components/SideBar.vue";
import CategoryTable from "./catTable.vue";
import addCategory from "./addCat.vue";
import updateCategory from "./updateCat.vue";

export default {
  components: {
    HorizantalBar,
    mobilebar,
    CategoryTable,
    addCategory,
    updateCategory,
  },
  data() {
    return {
      category: [],
      search: "",
      loading: false,
      addDialog: false,
      editDialog: false,
      selectedCategory: null,
    };
  },
  computed: {
    filteredCategory() {
      const q = this.search.trim().toLowerCase();
      if (!q) return this.category;
      return this.category.filter(
        (c) =>
          (c.name && c.name.toLowerCase().includes(q))
          
      );
    },
  },
  mounted() {
    this.fetchCategory();
  },
  methods: {
    async fetchCategory() {
      this.loading = true;
      try {
        this.category = [
          {
            id: 1,
            name: "Convienence Products",  
            status: "Active",
          },
          {
            id: 2,
            name: "Shopping Products",
            status: "Active",
          },
        ];
      } finally {
        this.loading = false;
      }
    },
    addCategory(newCategory) {
      this.category.push({
        ...newCategory,
        id: Date.now(),
      });
      this.addDialog = false;
    },
    openEditDialog(category) {
      this.selectedCategory = { ...category };
      this.editDialog = true;
    },
    updateCategory(updated) {
      const idx = this.category.findIndex((c) => c.id === updated.id);
      if (idx !== -1) {
        this.category.splice(idx, 1, { ...updated });
      }
      this.editDialog = false;
    },
    deleteCategory(id) {
      this.category = this.category.filter((c) => c.id !== id);
    },
  },
};
</script>

<style lang="scss" scoped>
@use "@/assets/scss/customers.scss";
</style>
