<template>
  <!-- Goods Received Note (GRN) Management Parent View (SRS FR-09.1 to FR-09.13) -->
  <div class="grn-module">
    <!-- KPI Summary Cards -->
    <v-row class="mb-4">
      <v-col cols="12" sm="6" lg="3">
        <v-card class="pa-4 rounded-lg" elevation="1">
          <div class="text-caption text-grey-darken-1 font-weight-bold text-uppercase">
            Total GRNs
          </div>
          <div class="text-h5 font-weight-bold text-grey-darken-4 mt-1">
            {{ grns.length }} Notes
          </div>
        </v-card>
      </v-col>

      <v-col cols="12" sm="6" lg="3">
        <v-card class="pa-4 rounded-lg" elevation="1">
          <div class="text-caption text-grey-darken-1 font-weight-bold text-uppercase">
            Approved &amp; Posted
          </div>
          <div class="text-h5 font-weight-bold text-green-darken-2 mt-1">
            {{ approvedCount }} Posted
          </div>
        </v-card>
      </v-col>

      <v-col cols="12" sm="6" lg="3">
        <v-card class="pa-4 rounded-lg" elevation="1">
          <div class="text-caption text-grey-darken-1 font-weight-bold text-uppercase">
            Pending Approval
          </div>
          <div class="text-h5 font-weight-bold text-orange-darken-2 mt-1">
            {{ pendingCount }} Pending
          </div>
        </v-card>
      </v-col>

      <v-col cols="12" sm="6" lg="3">
        <v-card class="pa-4 rounded-lg" elevation="1">
          <div class="text-caption text-grey-darken-1 font-weight-bold text-uppercase">
            Total Accepted Units
          </div>
          <div class="text-h5 font-weight-bold text-primary mt-1">
            {{ totalAcceptedUnits }} Units
          </div>
        </v-card>
      </v-col>
    </v-row>

    <!-- Search, Filter & Create GRN Toolbar -->
    <v-card class="pa-4 mb-4 rounded-lg" elevation="1">
      <v-row align="center" dense>
        <v-col cols="12" md="5">
          <v-text-field
            v-model="search"
            label="Search by GRN No, PO ID, Supplier, or Product"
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
            label="GRN Status"
            variant="outlined"
            density="compact"
            hide-details
          ></v-select>
        </v-col>

        <v-col cols="12" sm="6" md="4" class="d-flex justify-md-end ga-2">
          <v-btn
            color="primary"
            class="add_button"
            prepend-icon="mdi-package-variant-plus"
            @click="openCreateForm()"
          >
            <span class="text">Create GRN</span>
          </v-btn>
        </v-col>
      </v-row>
    </v-card>

    <!-- Child Component: GRN Data Table -->
    <GRNTable
      :items="filteredGRNs"
      :loading="loading"
      @approve="handleApproveGRN"
      @updated="handleGRNUpdated"
      @deleted="handleGRNDeleted"
    />

    <!-- Create GRN Card Popup Dialog -->
    <v-dialog v-model="showForm" max-width="680px" persistent>
      <v-card class="form rounded-lg" elevation="6">
        <v-card-title class="d-flex justify-space-between align-center pa-5 bg-grey-lighten-4">
          <div>
            <span class="header text-h6">Create Goods Received Note (GRN)</span>
            <div class="text-caption text-grey-darken-1 font-weight-regular">
              Receive supplier goods against an approved Purchase Order (BR-06 &amp; BR-07).
            </div>
          </div>
          <v-btn icon variant="text" class="icon_btn" @click="closeAddForm">
            <v-icon color="primary">mdi-close</v-icon>
          </v-btn>
        </v-card-title>
        <v-divider></v-divider>
        <v-card-text class="pt-4">
          <AddGRN
            @closeForm="closeAddForm"
            @saved="handleGRNAdded"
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
import { inventoryState, postGRNToStock } from "@/services/inventoryData";
import GRNTable from "@/views/GRNModule/Components/Table.vue";
import AddGRN from "@/views/GRNModule/Components/AddGRN.vue";

export default {
  name: "GRNModuleIndex",
  components: {
    GRNTable,
    AddGRN,
  },

  data() {
    return {
      loading: false,
      showForm: false,
      search: "",
      statusFilter: "All",
      statusOptions: ["All", "Approved & Posted", "Pending Approval"],
      snackbar: {
        show: false,
        message: "",
        color: "success",
      },
    };
  },

  computed: {
    grns() {
      return inventoryState.grns;
    },

    approvedCount() {
      return this.grns.filter((g) => g.stock_posted).length;
    },

    pendingCount() {
      return this.grns.filter((g) => !g.stock_posted).length;
    },

    totalAcceptedUnits() {
      return this.grns.reduce((sum, g) => sum + Number(g.accepted_qty || 0), 0);
    },

    filteredGRNs() {
      const q = (this.search || "").trim().toLowerCase();
      return this.grns.filter((g) => {
        const matchesSearch =
          !q ||
          (g.grn_no && g.grn_no.toLowerCase().includes(q)) ||
          (g.po_id && g.po_id.toLowerCase().includes(q)) ||
          (g.supplier_name && g.supplier_name.toLowerCase().includes(q)) ||
          (g.product_name && g.product_name.toLowerCase().includes(q));

        const matchesStatus =
          this.statusFilter === "All" || g.status === this.statusFilter;

        return matchesSearch && matchesStatus;
      });
    },
  },

  async created() {
    await this.getGRNs();
  },

  methods: {
    // Ready for Laravel REST API connection (GET /api/grns)
    async getGRNs() {
      this.loading = false;
    },

    openCreateForm() {
      this.showForm = true;
    },

    closeAddForm() {
      this.showForm = false;
    },

    // Save new GRN and optionally approve & post stock immediately
    handleGRNAdded(payload) {
      const nextId = inventoryState.grns.length
        ? Math.max(...inventoryState.grns.map((g) => g.id)) + 1
        : 1;
      const grnNo = `GRN-2026-${String(nextId).padStart(4, "0")}`;

      const record = {
        id: nextId,
        grn_no: grnNo,
        ...payload,
        status: "Pending Approval",
        stock_posted: false,
      };

      inventoryState.grns.unshift(record);
      this.showForm = false;

      if (payload.approve_immediately) {
        const res = postGRNToStock(record.id);
        this.showToast(res.message, res.ok ? "success" : "warning");
      } else {
        this.showToast(`${grnNo} saved as Pending Approval.`, "info");
      }
    },

    // Approve a pending GRN and increase inventory stock (FR-09.13 prevents duplicates)
    handleApproveGRN(grnId) {
      const res = postGRNToStock(grnId);
      this.showToast(res.message, res.ok ? "success" : "warning");
    },

    handleGRNUpdated(updatedItem) {
      const idx = inventoryState.grns.findIndex((g) => g.id === updatedItem.id);
      if (idx !== -1) {
        inventoryState.grns.splice(idx, 1, { ...updatedItem });
      }
      this.showToast(`${updatedItem.grn_no} updated successfully!`, "info");
    },

    handleGRNDeleted(grnId) {
      const idx = inventoryState.grns.findIndex((g) => g.id === grnId);
      if (idx !== -1) {
        inventoryState.grns.splice(idx, 1);
      }
      this.showToast("GRN record removed.", "red-darken-1");
    },

    showToast(message, color) {
      this.snackbar.message = message;
      this.snackbar.color = color;
      this.snackbar.show = true;
    },
  },
};
</script>
