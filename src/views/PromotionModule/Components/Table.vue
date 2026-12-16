<template>
  <div>
    <v-data-table
      :headers="headers"
      :items="promotions"
      item-value="id"
      density="comfortable"
      hover
      class="elevation-0"
    >
      <template #item.code="{ item }">
        <v-chip size="small" color="primary" variant="tonal" class="font-weight-bold">
          {{ item.code }}
        </v-chip>
      </template>

      <template #item.discountValue="{ item }">
        <span class="font-weight-bold text-success">
          {{ item.discountType === "Percentage" ? `${item.discountValue}% OFF` : `LKR ${formatCurrency(item.discountValue)}` }}
        </span>
        <div class="text-caption text-medium-emphasis">
          Min Spend: LKR {{ formatCurrency(item.minOrderAmount) }}
        </div>
      </template>

      <template #item.validity="{ item }">
        <div class="text-body-2">{{ item.startDate }} → {{ item.endDate }}</div>
      </template>

      <template #item.status="{ item }">
        <v-chip size="small" :color="statusColor(item.status)" variant="tonal">
          {{ item.status }}
        </v-chip>
      </template>

      <template #item.actions="{ item }">
        <div class="d-flex align-center justify-end ga-1">
          <v-btn icon="mdi-pencil-outline" size="small" variant="text" color="primary" @click="$emit('edit', item)" />
          <v-btn icon="mdi-delete-outline" size="small" variant="text" color="error" @click="confirmDelete(item)" />
        </div>
      </template>
    </v-data-table>

    <v-dialog v-model="deleteDialog" max-width="420">
      <v-card rounded="lg">
        <v-card-title class="text-subtitle-1 font-weight-bold pa-4 border-b">Confirm Deletion</v-card-title>
        <v-card-text class="pa-4">
          Delete promotion <strong>{{ promoToDelete ? promoToDelete.code : "" }}</strong>?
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
export default {
  name: "PromotionTable",
  props: {
    promotions: { type: Array, required: true },
  },
  emits: ["edit", "delete"],
  data() {
    return {
      deleteDialog: false,
      promoToDelete: null,
      headers: [
        { title: "Promo Code", key: "code", sortable: true },
        { title: "Campaign Name", key: "name", sortable: true },
        { title: "Discount", key: "discountValue", sortable: false },
        { title: "Category", key: "applicableCategory", sortable: true },
        { title: "Validity Period", key: "validity", sortable: false },
        { title: "Used", key: "usageCount", sortable: true },
        { title: "Status", key: "status", sortable: true },
        { title: "Actions", key: "actions", sortable: false, align: "end" },
      ],
    };
  },
  methods: {
    formatCurrency(val) {
      return Number(val || 0).toLocaleString("en-LK", {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
      });
    },
    statusColor(status) {
      const map = { Active: "success", Scheduled: "info", Expired: "grey", Disabled: "error" };
      return map[status] || "default";
    },
    confirmDelete(promo) {
      this.promoToDelete = promo;
      this.deleteDialog = true;
    },
    executeDelete() {
      if (this.promoToDelete) this.$emit("delete", this.promoToDelete);
      this.deleteDialog = false;
      this.promoToDelete = null;
    },
  },
};
</script>
