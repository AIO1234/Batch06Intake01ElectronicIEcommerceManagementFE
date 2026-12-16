<template>
  <!-- Inventory & Stock Levels Parent View (SRS FR-06.1, FR-06.6, FR-06.7, FR-06.8) -->
  <div class="inventory-module">
    <!-- Low Stock Alert Banner (FR-06.7 & FR-06.8) -->
    <v-alert
      v-if="lowStockItems.length > 0"
      type="warning"
      variant="tonal"
      border="start"
      class="mb-4 rounded-lg"
    >
      <div class="d-flex justify-space-between align-center flex-wrap ga-2">
        <div>
          <strong>Low / Out-of-Stock Alert:</strong>
          {{ lowStockItems.length }} product(s) are at or below minimum reorder level.
        </div>
        <div class="d-flex ga-2">
          <v-btn
            size="small"
            color="warning"
            variant="elevated"
            prepend-icon="mdi-swap-vertical"
            style="text-transform: capitalize"
            @click="openQuickAdjust(lowStockItems[0])"
          >
            Adjust Stock
          </v-btn>
          <v-btn
            size="small"
            color="primary"
            variant="outlined"
            prepend-icon="mdi-package-check"
            style="text-transform: capitalize"
            @click="$router.push('/admin/grn')"
          >
            Receive Goods (GRN)
          </v-btn>
        </div>
      </div>
    </v-alert>

    <!-- KPI Summary Cards -->
    <v-row class="mb-4">
      <v-col cols="12" sm="6" lg="3">
        <v-card class="pa-4 rounded-lg" elevation="1">
          <div class="text-caption text-grey-darken-1 font-weight-bold text-uppercase">
            Total SKUs
          </div>
          <div class="text-h5 font-weight-bold text-grey-darken-4 mt-1">
            {{ items.length }} Products
          </div>
        </v-card>
      </v-col>

      <v-col cols="12" sm="6" lg="3">
        <v-card class="pa-4 rounded-lg" elevation="1">
          <div class="text-caption text-grey-darken-1 font-weight-bold text-uppercase">
            Total Stock Units
          </div>
          <div class="text-h5 font-weight-bold text-primary mt-1">
            {{ totalUnits }} Units
          </div>
        </v-card>
      </v-col>

      <v-col cols="12" sm="6" lg="3">
        <v-card class="pa-4 rounded-lg" elevation="1">
          <div class="text-caption text-grey-darken-1 font-weight-bold text-uppercase">
            Low Stock Items
          </div>
          <div class="text-h5 font-weight-bold text-orange-darken-2 mt-1">
            {{ lowStockOnlyCount }} Items
          </div>
        </v-card>
      </v-col>

      <v-col cols="12" sm="6" lg="3">
        <v-card class="pa-4 rounded-lg" elevation="1">
          <div class="text-caption text-grey-darken-1 font-weight-bold text-uppercase">
            Out of Stock
          </div>
          <div class="text-h5 font-weight-bold text-red-darken-2 mt-1">
            {{ outOfStockCount }} Items
          </div>
        </v-card>
      </v-col>
    </v-row>

    <!-- Search, Filter & Primary Action Toolbar -->
    <v-card class="pa-4 mb-4 rounded-lg" elevation="1">
      <v-row align="center" dense>
        <v-col cols="12" md="5">
          <v-text-field
            v-model="search"
            label="Search by SKU, Product Name, or Category"
            prepend-inner-icon="mdi-magnify"
            variant="outlined"
            density="compact"
            hide-details
            clearable
          ></v-text-field>
        </v-col>

        <v-col cols="12" sm="6" md="3">
          <v-select
            v-model="statusFilter"
            :items="statusOptions"
            label="Stock Status"
            variant="outlined"
            density="compact"
            hide-details
          ></v-select>
        </v-col>

        <v-col cols="12" sm="6" md="4" class="d-flex justify-md-end ga-2">
          <v-btn
            color="secondary"
            variant="outlined"
            prepend-icon="mdi-history"
            style="text-transform: capitalize"
            @click="$router.push('/admin/stock-movements')"
          >
            Movements
          </v-btn>
          <v-btn
            color="primary"
            class="add_button"
            prepend-icon="mdi-plus"
            @click="openCreateForm()"
          >
            <span class="text">Add Inventory</span>
          </v-btn>
        </v-col>
      </v-row>
    </v-card>

    <!-- Child Component: Inventory Data Table -->
    <InventoryTable
      ref="inventoryTable"
      :items="filteredItems"
      :loading="loading"
      @updated="handleInventoryUpdated"
      @deleted="handleInventoryDeleted"
      @adjust="openQuickAdjust"
    />

    <!-- Add Inventory Card Popup Dialog -->
    <v-dialog v-model="showForm" max-width="620px" persistent>
      <v-card class="form rounded-lg" elevation="6">
        <v-card-title class="d-flex justify-space-between align-center pa-5 bg-grey-lighten-4">
          <div>
            <span class="header text-h6">Add Inventory</span>
            <div class="text-caption text-grey-darken-1 font-weight-regular">
              Fields marked with <span class="text-red font-weight-bold">*</span> are required. Other fields are optional.
            </div>
          </div>
          <v-btn icon variant="text" class="icon_btn" @click="closeAddForm">
            <v-icon color="primary">mdi-close</v-icon>
          </v-btn>
        </v-card-title>
        <v-divider></v-divider>
        <v-card-text class="pt-4">
          <AddInventory
            @closeForm="closeAddForm"
            @saved="handleInventoryAdded"
          />
        </v-card-text>
      </v-card>
    </v-dialog>

    <!-- Quick Stock Adjustment Dialog (Reuses StockMovementModule/Components/AddAdjustment.vue) -->
    <v-dialog v-model="showAdjustDialog" max-width="580px" persistent>
      <v-card class="form rounded-lg" elevation="6">
        <v-card-title class="d-flex justify-space-between align-center pa-5 bg-grey-lighten-4">
          <div>
            <span class="header text-h6">Stock Adjustment</span>
            <div class="text-caption text-grey-darken-1 font-weight-regular">
              Record a stock correction (Damaged, Missing, Excess, or Reconciliation).
            </div>
          </div>
          <v-btn icon variant="text" class="icon_btn" @click="showAdjustDialog = false">
            <v-icon color="primary">mdi-close</v-icon>
          </v-btn>
        </v-card-title>
        <v-divider></v-divider>
        <v-card-text class="pt-4">
          <AddAdjustment
            :preselectedProductId="adjustProductId"
            @closeForm="showAdjustDialog = false"
            @saved="handleAdjustmentSaved"
          />
        </v-card-text>
      </v-card>
    </v-dialog>

    <!-- Notification Snackbar -->
    <v-snackbar
      v-model="snackbar.show"
      :color="snackbar.color"
      location="top right"
      timeout="3200"
    >
      <div class="d-flex align-center">
        <v-icon start>mdi-check-circle-outline</v-icon>
        <span>{{ snackbar.message }}</span>
      </div>
    </v-snackbar>
  </div>
</template>

<script>
import { inventoryState } from "@/services/inventoryData";
import InventoryTable from "@/views/InventoryModule/Components/Table.vue";
import AddInventory from "@/views/InventoryModule/Components/AddInventory.vue";
import AddAdjustment from "@/views/StockMovementModule/Components/AddAdjustment.vue";

export default {
  name: "InventoryModuleIndex",
  components: {
    InventoryTable,
    AddInventory,
    AddAdjustment,
  },

  data() {
    return {
      loading: false,
      showForm: false,
      showAdjustDialog: false,
      adjustProductId: null,
      search: "",
      statusFilter: "All",
      statusOptions: ["All", "In Stock", "Low Stock", "Out of Stock"],
      snackbar: {
        show: false,
        message: "",
        color: "success",
      },
    };
  },

  computed: {
    // Reactive inventory items shared across Inventory, GRN, and Stock Movements
    items() {
      return inventoryState.items;
    },

    // Items at or below their minimum reorder level
    lowStockItems() {
      return this.items.filter((item) => {
        const qty = Number(item.quantity || 0);
        const reorder = Number(item.reorder_level || 5);
        return qty <= reorder;
      });
    },

    lowStockOnlyCount() {
      return this.items.filter((item) => {
        const qty = Number(item.quantity || 0);
        const reorder = Number(item.reorder_level || 5);
        return qty > 0 && qty <= reorder;
      }).length;
    },

    outOfStockCount() {
      return this.items.filter((item) => Number(item.quantity || 0) <= 0).length;
    },

    totalUnits() {
      return this.items.reduce((sum, item) => sum + Number(item.quantity || 0), 0);
    },

    // Filtered inventory list by search keyword and status dropdown
    filteredItems() {
      const q = (this.search || "").trim().toLowerCase();
      return this.items.filter((item) => {
        const matchesSearch =
          !q ||
          (item.sku && item.sku.toLowerCase().includes(q)) ||
          (item.product_name && item.product_name.toLowerCase().includes(q)) ||
          (item.category && item.category.toLowerCase().includes(q));

        const status = this.getStatusText(item);
        const matchesStatus =
          this.statusFilter === "All" || status === this.statusFilter;

        return matchesSearch && matchesStatus;
      });
    },
  },

  async created() {
    await this.getInventory();
  },

  methods: {
    // Ready for Laravel REST API connection (GET /api/inventory)
    async getInventory() {
      this.loading = false;
    },

    getStatusText(item) {
      const qty = Number(item.quantity || 0);
      const reorder = Number(item.reorder_level || 5);
      if (qty <= 0) return "Out of Stock";
      if (qty <= reorder) return "Low Stock";
      return "In Stock";
    },

    openCreateForm() {
      this.showForm = true;
    },

    closeAddForm() {
      this.showForm = false;
    },

    // Add newly created inventory item to shared state
    handleInventoryAdded(newItem) {
      const nextId = inventoryState.items.length
        ? Math.max(...inventoryState.items.map((i) => i.id)) + 1
        : 1;
      inventoryState.items.unshift({
        id: nextId,
        ...newItem,
      });
      this.showForm = false;
      this.showToast("Inventory item added successfully!", "success");
    },

    // Update existing inventory item in shared state
    handleInventoryUpdated(updatedItem) {
      const idx = inventoryState.items.findIndex((i) => i.id === updatedItem.id);
      if (idx !== -1) {
        inventoryState.items.splice(idx, 1, { ...updatedItem });
      }
      this.showToast("Inventory item updated successfully!", "info");
    },

    // Delete inventory item from shared state
    handleInventoryDeleted(itemId) {
      const idx = inventoryState.items.findIndex((i) => i.id === itemId);
      if (idx !== -1) {
        inventoryState.items.splice(idx, 1);
      }
      this.showToast("Inventory item deleted.", "red-darken-1");
    },

    // Open Quick Stock Adjustment dialog preselected with the chosen product
    openQuickAdjust(item) {
      this.adjustProductId = item ? item.id : null;
      this.showAdjustDialog = true;
    },

    handleAdjustmentSaved(result) {
      this.showAdjustDialog = false;
      this.showToast(
        `Stock adjusted (${result.reference}). New stock: ${result.new_stock} units.`,
        "success"
      );
    },

    showToast(message, color) {
      this.snackbar.message = message;
      this.snackbar.color = color;
      this.snackbar.show = true;
    },
  },
};
</script>
