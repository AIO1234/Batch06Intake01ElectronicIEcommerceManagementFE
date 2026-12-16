<template>
  <v-container fluid class="pa-4 pa-md-6">
    <!-- KPI Summary Row -->
    <v-row class="mb-4" dense>
      <v-col cols="12" sm="6" md="3">
        <v-card elevation="0" rounded="lg" class="border pa-4">
          <div class="d-flex align-center justify-space-between">
            <div>
              <div class="text-caption text-medium-emphasis font-weight-medium">Total Campaigns</div>
              <div class="text-h5 font-weight-bold mt-1">{{ promotions.length }}</div>
            </div>
            <v-avatar color="primary" variant="tonal" size="44" rounded="lg">
              <v-icon icon="mdi-sale-outline" />
            </v-avatar>
          </div>
        </v-card>
      </v-col>

      <v-col cols="12" sm="6" md="3">
        <v-card elevation="0" rounded="lg" class="border pa-4">
          <div class="d-flex align-center justify-space-between">
            <div>
              <div class="text-caption text-medium-emphasis font-weight-medium">Active Promotions</div>
              <div class="text-h5 font-weight-bold text-success mt-1">{{ activeCount }}</div>
            </div>
            <v-avatar color="success" variant="tonal" size="44" rounded="lg">
              <v-icon icon="mdi-check-decagram-outline" />
            </v-avatar>
          </div>
        </v-card>
      </v-col>

      <v-col cols="12" sm="6" md="3">
        <v-card elevation="0" rounded="lg" class="border pa-4">
          <div class="d-flex align-center justify-space-between">
            <div>
              <div class="text-caption text-medium-emphasis font-weight-medium">Scheduled</div>
              <div class="text-h5 font-weight-bold text-info mt-1">{{ scheduledCount }}</div>
            </div>
            <v-avatar color="info" variant="tonal" size="44" rounded="lg">
              <v-icon icon="mdi-calendar-clock-outline" />
            </v-avatar>
          </div>
        </v-card>
      </v-col>

      <v-col cols="12" sm="6" md="3">
        <v-card elevation="0" rounded="lg" class="border pa-4">
          <div class="d-flex align-center justify-space-between">
            <div>
              <div class="text-caption text-medium-emphasis font-weight-medium">Total Redemptions</div>
              <div class="text-h5 font-weight-bold text-deep-purple mt-1">{{ totalRedemptions }}</div>
            </div>
            <v-avatar color="deep-purple" variant="tonal" size="44" rounded="lg">
              <v-icon icon="mdi-ticket-percent-outline" />
            </v-avatar>
          </div>
        </v-card>
      </v-col>
    </v-row>

    <v-card elevation="0" rounded="lg" class="border">
      <v-card-title class="d-flex flex-wrap align-center justify-space-between ga-3 pa-4 border-b">
        <div>
          <div class="text-h6 font-weight-bold">Promotions & Discounts</div>
          <div class="text-caption text-medium-emphasis">
            Configure percentage or fixed-amount promo codes, minimum spend rules, and campaign validity dates
          </div>
        </div>
        <v-btn color="primary" prepend-icon="mdi-plus" @click="addDialog = true">
          Create Promotion
        </v-btn>
      </v-card-title>

      <div class="pa-4 pb-2">
        <v-row dense align="center">
          <v-col cols="12" md="5">
            <v-text-field
              v-model="search"
              density="compact"
              variant="outlined"
              placeholder="Search promo code, campaign name, or category..."
              prepend-inner-icon="mdi-magnify"
              hide-details
              clearable
            />
          </v-col>
          <v-col cols="12" sm="6" md="4">
            <v-select
              v-model="statusFilter"
              :items="['All', 'Active', 'Scheduled', 'Expired', 'Disabled']"
              density="compact"
              variant="outlined"
              label="Campaign Status"
              hide-details
            />
          </v-col>
          <v-col cols="12" sm="6" md="3">
            <v-select
              v-model="typeFilter"
              :items="['All', 'Percentage', 'Fixed']"
              density="compact"
              variant="outlined"
              label="Discount Type"
              hide-details
            />
          </v-col>
        </v-row>
      </div>

      <PromotionTable
        :promotions="filteredPromotions"
        @edit="openEdit"
        @delete="handleDelete"
      />
    </v-card>

    <AddPromotion v-model="addDialog" @saved="handleAdd" />
    <UpdatePromotion v-model="editDialog" :promotion="selectedPromotion" @updated="handleUpdate" />

    <v-snackbar v-model="snackbar.show" :color="snackbar.color" timeout="3000" location="top right">
      {{ snackbar.message }}
    </v-snackbar>
  </v-container>
</template>

<script>
import {
  promotionStore,
  addPromotion,
  updatePromotion,
  deletePromotion,
} from "@/services/promotionData";
import PromotionTable from "./Components/Table.vue";
import AddPromotion from "./Components/AddPromotion.vue";
import UpdatePromotion from "./Components/UpdatePromotion.vue";

export default {
  name: "PromotionModuleIndex",
  components: {
    PromotionTable,
    AddPromotion,
    UpdatePromotion,
  },
  data() {
    return {
      search: "",
      statusFilter: "All",
      typeFilter: "All",
      addDialog: false,
      editDialog: false,
      selectedPromotion: null,
      snackbar: { show: false, message: "", color: "success" },
    };
  },
  computed: {
    promotions() {
      return promotionStore.promotions;
    },
    activeCount() {
      return this.promotions.filter((p) => p.status === "Active").length;
    },
    scheduledCount() {
      return this.promotions.filter((p) => p.status === "Scheduled").length;
    },
    totalRedemptions() {
      return this.promotions.reduce((sum, p) => sum + Number(p.usageCount || 0), 0);
    },
    filteredPromotions() {
      return this.promotions.filter((p) => {
        const matchesStatus = this.statusFilter === "All" || p.status === this.statusFilter;
        const matchesType = this.typeFilter === "All" || p.discountType === this.typeFilter;
        const q = (this.search || "").trim().toLowerCase();
        const matchesSearch =
          !q ||
          p.code.toLowerCase().includes(q) ||
          p.name.toLowerCase().includes(q) ||
          p.applicableCategory.toLowerCase().includes(q);
        return matchesStatus && matchesType && matchesSearch;
      });
    },
  },
  methods: {
    showNotice(message, color = "success") {
      this.snackbar = { show: true, message, color };
    },
    handleAdd(payload) {
      addPromotion(payload);
      this.addDialog = false;
      this.showNotice(`Promotion "${payload.code}" created.`);
    },
    openEdit(promo) {
      this.selectedPromotion = { ...promo };
      this.editDialog = true;
    },
    handleUpdate(payload) {
      updatePromotion(payload.id, payload);
      this.editDialog = false;
      this.selectedPromotion = null;
      this.showNotice(`Promotion "${payload.code}" updated.`);
    },
    handleDelete(promo) {
      deletePromotion(promo.id);
      this.showNotice(`Promotion "${promo.code}" deleted.`, "info");
    },
  },
};
</script>
