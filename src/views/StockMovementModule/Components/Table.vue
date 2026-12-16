<template>
  <!-- Stock Movement Audit Ledger Table Component (Child of StockMovementModule/index.vue) -->
  <div>
    <v-card class="pa-4 rounded-lg" elevation="2">
      <v-data-table :items="items" :headers="headers" :loading="loading" item-value="id">
        <template
          v-for="header in headers"
          :key="header.value"
          v-slot:[`item.${header.value}`]="props"
        >
          <div v-if="header.value === 'date'" class="text-caption font-weight-medium">
            {{ props.item.date }}
          </div>

          <div v-if="header.value === 'reference'" class="font-weight-bold text-primary">
            {{ props.item.reference }}
          </div>

          <div v-if="header.value === 'product_name'">
            <div class="font-weight-medium">{{ props.item.product_name }}</div>
            <div class="text-caption text-grey-darken-1">{{ props.item.sku }}</div>
          </div>

          <div v-if="header.value === 'movement_type'">
            <v-chip
              size="small"
              :color="getTypeColor(props.item.movement_type)"
              variant="flat"
              class="font-weight-bold"
            >
              {{ props.item.movement_type }}
            </v-chip>
          </div>

          <div v-if="header.value === 'quantity_change'">
            <span
              :class="props.item.quantity_change >= 0 ? 'font-weight-bold text-green-darken-2' : 'font-weight-bold text-red-darken-2'"
            >
              {{ props.item.quantity_change >= 0 ? `+${props.item.quantity_change}` : props.item.quantity_change }}
            </span>
          </div>

          <div v-if="header.value === 'stock_transition'" class="text-caption">
            {{ props.item.previous_stock }} → <strong>{{ props.item.new_stock }}</strong>
          </div>

          <div v-if="header.value === 'reason'" class="text-caption">
            {{ formatReason(props.item.reason) }}
          </div>

          <div v-if="header.value === 'staff_name'">
            {{ props.item.staff_name }}
          </div>

          <div v-if="header.value === 'action'">
            <v-btn
              size="small"
              color="info"
              variant="tonal"
              style="text-transform: capitalize"
              @click="openViewDialog(props.item)"
            >
              Details
            </v-btn>
          </div>
        </template>
      </v-data-table>
    </v-card>

    <!-- View Movement Audit Entry Details Dialog -->
    <v-dialog v-model="showViewDialog" max-width="500px">
      <v-card class="form rounded-lg" elevation="6">
        <v-card-title class="d-flex justify-space-between align-center pa-4 bg-grey-lighten-4">
          <span class="header text-h6">Movement Audit Details</span>
          <v-btn icon variant="text" class="icon_btn" @click="showViewDialog = false">
            <v-icon color="primary">mdi-close</v-icon>
          </v-btn>
        </v-card-title>
        <v-divider></v-divider>
        <v-card-text class="pa-5">
          <v-row dense>
            <v-col cols="6" class="mb-3">
              <div class="text-caption text-grey-darken-1">Reference</div>
              <div class="font-weight-bold text-primary">{{ selectedItem.reference }}</div>
            </v-col>
            <v-col cols="6" class="mb-3">
              <div class="text-caption text-grey-darken-1">Timestamp</div>
              <div class="font-weight-medium">{{ selectedItem.date }}</div>
            </v-col>
            <v-col cols="12" class="mb-3">
              <div class="text-caption text-grey-darken-1">Product / SKU</div>
              <div class="font-weight-bold">{{ selectedItem.product_name }} ({{ selectedItem.sku }})</div>
            </v-col>
            <v-col cols="6" class="mb-3">
              <div class="text-caption text-grey-darken-1">Type &amp; Reason</div>
              <div>{{ selectedItem.movement_type }} — {{ formatReason(selectedItem.reason) }}</div>
            </v-col>
            <v-col cols="6" class="mb-3">
              <div class="text-caption text-grey-darken-1">Stock Change</div>
              <div class="font-weight-bold">
                {{ selectedItem.previous_stock }} → {{ selectedItem.new_stock }}
                ({{ selectedItem.quantity_change >= 0 ? `+${selectedItem.quantity_change}` : selectedItem.quantity_change }})
              </div>
            </v-col>
            <v-col cols="12" class="mb-2">
              <div class="text-caption text-grey-darken-1">Responsible Staff</div>
              <div class="font-weight-medium">{{ selectedItem.staff_name }}</div>
            </v-col>
            <v-col cols="12">
              <div class="text-caption text-grey-darken-1">Audit Notes</div>
              <div>{{ selectedItem.notes || "No remarks" }}</div>
            </v-col>
          </v-row>
        </v-card-text>
        <v-divider></v-divider>
        <v-card-actions class="pa-4 justify-end">
          <v-btn color="primary" variant="flat" @click="showViewDialog = false">
            Close
          </v-btn>
        </v-card-actions>
      </v-card>
    </v-dialog>
  </div>
</template>

<script>
export default {
  name: "StockMovementTable",

  props: {
    items: {
      type: Array,
      default: () => [],
    },
    loading: {
      type: Boolean,
      default: false,
    },
  },

  data() {
    return {
      showViewDialog: false,
      selectedItem: {},
      headers: [
        { title: "Date / Time", value: "date" },
        { title: "Reference", value: "reference" },
        { title: "Product / SKU", value: "product_name" },
        { title: "Type", value: "movement_type" },
        { title: "Change", value: "quantity_change" },
        { title: "Stock Level", value: "stock_transition" },
        { title: "Reason", value: "reason" },
        { title: "Staff", value: "staff_name" },
        { title: "Action", value: "action" },
      ],
    };
  },

  methods: {
    getTypeColor(type) {
      if (type === "IN") return "green-darken-1";
      if (type === "OUT") return "red-darken-1";
      return "blue-darken-1";
    },

    formatReason(reason) {
      return (reason || "").replace(/_/g, " ");
    },

    openViewDialog(item) {
      this.selectedItem = { ...item };
      this.showViewDialog = true;
    },
  },
};
</script>
