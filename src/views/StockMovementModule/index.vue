<template>
  <!-- Stock Movement History & Adjustments Parent View (SRS FR-06.2 to FR-06.6, FR-06.14, BR-04) -->
  <div class="stock-movement-module">
    <!-- KPI Summary Cards -->
    <v-row class="mb-4">
      <v-col cols="12" sm="6" lg="3">
        <v-card class="pa-4 rounded-lg" elevation="1">
          <div class="text-caption text-grey-darken-1 font-weight-bold text-uppercase">
            Total Ledger Entries
          </div>
          <div class="text-h5 font-weight-bold text-grey-darken-4 mt-1">
            {{ movements.length }} Logs
          </div>
        </v-card>
      </v-col>

      <v-col cols="12" sm="6" lg="3">
        <v-card class="pa-4 rounded-lg" elevation="1">
          <div class="text-caption text-grey-darken-1 font-weight-bold text-uppercase">
            Stock In (GRN / Excess)
          </div>
          <div class="text-h5 font-weight-bold text-green-darken-2 mt-1">
            +{{ totalInUnits }} Units
          </div>
        </v-card>
      </v-col>

      <v-col cols="12" sm="6" lg="3">
        <v-card class="pa-4 rounded-lg" elevation="1">
          <div class="text-caption text-grey-darken-1 font-weight-bold text-uppercase">
            Stock Out (Orders / Loss)
          </div>
          <div class="text-h5 font-weight-bold text-red-darken-2 mt-1">
            -{{ totalOutUnits }} Units
          </div>
        </v-card>
      </v-col>

      <v-col cols="12" sm="6" lg="3">
        <v-card class="pa-4 rounded-lg" elevation="1">
          <div class="text-caption text-grey-darken-1 font-weight-bold text-uppercase">
            Manual Adjustments
          </div>
          <div class="text-h5 font-weight-bold text-primary mt-1">
            {{ adjustmentCount }} Entries
          </div>
        </v-card>
      </v-col>
    </v-row>

    <!-- Search, Type Filter & Record Adjustment Toolbar -->
    <v-card class="pa-4 mb-4 rounded-lg" elevation="1">
      <v-row align="center" dense>
        <v-col cols="12" md="5">
          <v-text-field
            v-model="search"
            label="Search by Reference, SKU, Product, or Staff"
            prepend-inner-icon="mdi-magnify"
            variant="outlined"
            density="compact"
            hide-details
            clearable
          ></v-text-field>
        </v-col>

        <v-col cols="12" sm="6" md="3">
          <v-select
            v-model="typeFilter"
            :items="typeOptions"
            label="Movement Type"
            variant="outlined"
            density="compact"
            hide-details
          ></v-select>
        </v-col>

        <v-col cols="12" sm="6" md="4" class="d-flex justify-md-end ga-2">
          <v-btn
            color="primary"
            class="add_button"
            prepend-icon="mdi-swap-vertical"
            @click="showForm = true"
          >
            <span class="text">Record Adjustment</span>
          </v-btn>
        </v-col>
      </v-row>
    </v-card>

    <!-- Child Component: Stock Movements Ledger Table -->
    <StockMovementTable
      :items="filteredMovements"
      :loading="loading"
    />

    <!-- Record Stock Adjustment Popup Dialog -->
    <v-dialog v-model="showForm" max-width="580px" persistent>
      <v-card class="form rounded-lg" elevation="6">
        <v-card-title class="d-flex justify-space-between align-center pa-5 bg-grey-lighten-4">
          <div>
            <span class="header text-h6">Record Stock Adjustment</span>
            <div class="text-caption text-grey-darken-1 font-weight-regular">
              Automatically updates Inventory stock and logs an audit entry (FR-06.14).
            </div>
          </div>
          <v-btn icon variant="text" class="icon_btn" @click="showForm = false">
            <v-icon color="primary">mdi-close</v-icon>
          </v-btn>
        </v-card-title>
        <v-divider></v-divider>
        <v-card-text class="pt-4">
          <AddAdjustment
            @closeForm="showForm = false"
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
      timeout="3500"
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
import StockMovementTable from "@/views/StockMovementModule/Components/Table.vue";
import AddAdjustment from "@/views/StockMovementModule/Components/AddAdjustment.vue";

export default {
  name: "StockMovementModuleIndex",
  components: {
    StockMovementTable,
    AddAdjustment,
  },

  data() {
    return {
      loading: false,
      showForm: false,
      search: "",
      typeFilter: "All",
      typeOptions: ["All", "IN", "OUT", "ADJUSTMENT"],
      snackbar: {
        show: false,
        message: "",
        color: "success",
      },
    };
  },

  computed: {
    movements() {
      return inventoryState.movements;
    },

    totalInUnits() {
      return this.movements
        .filter((m) => Number(m.quantity_change) > 0)
        .reduce((sum, m) => sum + Number(m.quantity_change), 0);
    },

    totalOutUnits() {
      return this.movements
        .filter((m) => Number(m.quantity_change) < 0)
        .reduce((sum, m) => sum + Math.abs(Number(m.quantity_change)), 0);
    },

    adjustmentCount() {
      return this.movements.filter((m) => m.movement_type === "ADJUSTMENT").length;
    },

    filteredMovements() {
      const q = (this.search || "").trim().toLowerCase();
      return this.movements.filter((m) => {
        const matchesSearch =
          !q ||
          (m.reference && m.reference.toLowerCase().includes(q)) ||
          (m.sku && m.sku.toLowerCase().includes(q)) ||
          (m.product_name && m.product_name.toLowerCase().includes(q)) ||
          (m.staff_name && m.staff_name.toLowerCase().includes(q));

        const matchesType =
          this.typeFilter === "All" || m.movement_type === this.typeFilter;

        return matchesSearch && matchesType;
      });
    },
  },

  async created() {
    await this.getMovements();
  },

  methods: {
    // Ready for Laravel REST API connection (GET /api/stock-movements)
    async getMovements() {
      this.loading = false;
    },

    handleAdjustmentSaved(result) {
      this.showForm = false;
      this.snackbar.message = `Stock movement ${result.reference} logged! New stock: ${result.new_stock} units.`;
      this.snackbar.color = "success";
      this.snackbar.show = true;
    },
  },
};
</script>
