<template>
  <!-- Inventory Data Table Component (Child of InventoryModule/index.vue, Parent of UpdateInventory.vue) -->
  <div>
    <v-card class="pa-4 rounded-lg" elevation="2">
      <v-data-table :items="items" :headers="headers" :loading="loading" item-value="id">
        <template
          v-for="header in headers"
          :key="header.value"
          v-slot:[`item.${header.value}`]="props"
        >
          <div v-if="header.value === 'sku'" class="font-weight-bold text-primary">
            {{ props.item.sku }}
          </div>

          <div v-if="header.value === 'product_name'" class="font-weight-medium">
            {{ props.item.product_name }}
          </div>

          <div v-if="header.value === 'category'">
            {{ props.item.category }}
          </div>

          <div v-if="header.value === 'quantity'">
            <span class="font-weight-bold">{{ props.item.quantity }}</span> Units
            <div class="text-caption text-grey-darken-1">
              Min: {{ props.item.reorder_level || 5 }}
            </div>
          </div>

          <div v-if="header.value === 'unit_price'">
            Rs. {{ Number(props.item.unit_price).toLocaleString("en-LK", { minimumFractionDigits: 2 }) }}
          </div>

          <div v-if="header.value === 'location'">
            <span v-if="props.item.location">{{ props.item.location }}</span>
            <span v-else class="text-grey font-italic">Not Specified</span>
          </div>

          <div v-if="header.value === 'status'">
            <v-chip
              size="small"
              :color="getStatusColor(props.item)"
              variant="flat"
              class="font-weight-bold"
            >
              {{ getStatusText(props.item) }}
            </v-chip>
          </div>

          <!-- Row Actions: View / Adjust / Edit / Delete -->
          <div v-if="header.value === 'action'" class="d-flex align-center ga-2 py-2">
            <v-btn
              size="small"
              color="info"
              variant="tonal"
              style="text-transform: capitalize"
              @click="openViewDialog(props.item)"
            >
              View
            </v-btn>

            <v-btn
              size="small"
              color="warning"
              variant="tonal"
              style="text-transform: capitalize"
              @click="$emit('adjust', props.item)"
            >
              Adjust
            </v-btn>

            <v-btn
              size="small"
              color="success"
              style="text-transform: capitalize"
              @click="openEditForm(props.item)"
            >
              Edit
            </v-btn>

            <v-btn
              size="small"
              color="red"
              style="text-transform: capitalize"
              @click="openDeleteDialog(props.item)"
            >
              Delete
            </v-btn>
          </div>
        </template>
      </v-data-table>
    </v-card>

    <!-- View Inventory Details Dialog -->
    <v-dialog v-model="showViewDialog" max-width="520px">
      <v-card class="form rounded-lg" elevation="6">
        <v-card-title class="d-flex justify-space-between align-center pa-5 bg-grey-lighten-4">
          <span class="header text-h6">Inventory Item Details</span>
          <v-btn icon variant="text" class="icon_btn" @click="showViewDialog = false">
            <v-icon color="primary">mdi-close</v-icon>
          </v-btn>
        </v-card-title>
        <v-divider></v-divider>
        <v-card-text class="pa-5">
          <v-row dense>
            <v-col cols="6" class="mb-3">
              <div class="text-caption text-grey-darken-1">SKU Code</div>
              <div class="font-weight-bold text-body-1 text-primary">{{ selectedItem.sku }}</div>
            </v-col>
            <v-col cols="6" class="mb-3">
              <div class="text-caption text-grey-darken-1">Status</div>
              <v-chip size="small" :color="getStatusColor(selectedItem)" variant="flat">
                {{ getStatusText(selectedItem) }}
              </v-chip>
            </v-col>
            <v-col cols="12" class="mb-3">
              <div class="text-caption text-grey-darken-1">Product Name</div>
              <div class="font-weight-bold text-body-1">{{ selectedItem.product_name }}</div>
            </v-col>
            <v-col cols="6" class="mb-3">
              <div class="text-caption text-grey-darken-1">Category</div>
              <div class="font-weight-medium">{{ selectedItem.category }}</div>
            </v-col>
            <v-col cols="6" class="mb-3">
              <div class="text-caption text-grey-darken-1">Unit Price</div>
              <div class="font-weight-bold">
                Rs. {{ Number(selectedItem.unit_price || 0).toLocaleString("en-LK", { minimumFractionDigits: 2 }) }}
              </div>
            </v-col>
            <v-col cols="6" class="mb-3">
              <div class="text-caption text-grey-darken-1">Current Stock</div>
              <div class="font-weight-bold">{{ selectedItem.quantity }} Units</div>
            </v-col>
            <v-col cols="6" class="mb-3">
              <div class="text-caption text-grey-darken-1">Reorder Level</div>
              <div>{{ selectedItem.reorder_level || 5 }} Units</div>
            </v-col>
            <v-col cols="12" class="mb-3">
              <div class="text-caption text-grey-darken-1">Warehouse / Rack Location</div>
              <div>{{ selectedItem.location || "Not Specified" }}</div>
            </v-col>
            <v-col cols="12">
              <div class="text-caption text-grey-darken-1">Remarks</div>
              <div>{{ selectedItem.remarks || "No additional remarks" }}</div>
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

    <!-- Edit Inventory Card Popup Dialog -->
    <v-dialog v-model="showEditForm" max-width="620px" persistent>
      <v-card class="form rounded-lg" elevation="6">
        <v-card-title class="d-flex justify-space-between align-center pa-5 bg-grey-lighten-4">
          <div>
            <span class="header text-h6">Edit Inventory</span>
            <div class="text-caption text-grey-darken-1 font-weight-regular">
              Fields marked with <span class="text-red font-weight-bold">*</span> are required.
            </div>
          </div>
          <v-btn icon variant="text" class="icon_btn" @click="closeEditForm">
            <v-icon color="primary">mdi-close</v-icon>
          </v-btn>
        </v-card-title>
        <v-divider></v-divider>
        <v-card-text class="pt-4">
          <UpdateInventory
            :selectedItem="selectedItem"
            @closeModal="closeEditForm"
            @updated="handleUpdateInventory"
          />
        </v-card-text>
      </v-card>
    </v-dialog>

    <!-- Delete Confirmation Popup Dialog (Inside Table.vue per tutor standard) -->
    <v-dialog v-model="showDeleteDialog" max-width="440px" persistent>
      <v-card class="form rounded-lg pa-2" elevation="6">
        <v-card-title class="d-flex justify-space-between align-center">
          <span class="header text-h6 text-red">Delete Inventory Item</span>
          <v-btn icon variant="text" class="icon_btn" @click="showDeleteDialog = false">
            <v-icon color="grey-darken-1">mdi-close</v-icon>
          </v-btn>
        </v-card-title>
        <v-card-text class="pt-2 pb-4 text-body-1">
          Are you sure you want to delete
          <strong>{{ selectedItem.product_name }}</strong>
          (SKU: <strong>{{ selectedItem.sku }}</strong>) from inventory?
        </v-card-text>
        <v-card-actions class="justify-end ga-2 px-4 pb-4">
          <v-btn
            variant="outlined"
            color="grey-darken-1"
            style="text-transform: capitalize"
            @click="showDeleteDialog = false"
          >
            Cancel
          </v-btn>
          <v-btn
            variant="flat"
            color="red"
            style="text-transform: capitalize"
            @click="confirmDeleteInventory()"
          >
            Delete
          </v-btn>
        </v-card-actions>
      </v-card>
    </v-dialog>
  </div>
</template>

<script>
import UpdateInventory from "@/views/InventoryModule/Components/UpdateInventory.vue";

export default {
  name: "InventoryTable",
  components: {
    UpdateInventory,
  },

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

  emits: ["updated", "deleted", "adjust"],

  data() {
    return {
      showViewDialog: false,
      showEditForm: false,
      showDeleteDialog: false,
      selectedItem: {},
      headers: [
        { title: "SKU Code", value: "sku" },
        { title: "Product Name", value: "product_name" },
        { title: "Category", value: "category" },
        { title: "Quantity", value: "quantity" },
        { title: "Unit Price", value: "unit_price" },
        { title: "Location", value: "location" },
        { title: "Status", value: "status" },
        { title: "Action", value: "action" },
      ],
    };
  },

  methods: {
    // Determine stock health status based on quantity vs reorder level
    getStatusText(item) {
      const qty = Number(item.quantity || 0);
      const reorder = Number(item.reorder_level || 5);
      if (qty <= 0) return "Out of Stock";
      if (qty <= reorder) return "Low Stock";
      return "In Stock";
    },

    getStatusColor(item) {
      const qty = Number(item.quantity || 0);
      const reorder = Number(item.reorder_level || 5);
      if (qty <= 0) return "red";
      if (qty <= reorder) return "orange-darken-2";
      return "green-darken-1";
    },

    openViewDialog(item) {
      this.selectedItem = { ...item };
      this.showViewDialog = true;
    },

    openEditForm(item) {
      this.selectedItem = { ...item };
      this.showEditForm = true;
    },

    closeEditForm() {
      this.showEditForm = false;
    },

    // Forward updated item up to parent InventoryModule/index.vue
    handleUpdateInventory(updatedItem) {
      this.showEditForm = false;
      this.$emit("updated", updatedItem);
    },

    openDeleteDialog(item) {
      this.selectedItem = { ...item };
      this.showDeleteDialog = true;
    },

    // Emit item ID to parent InventoryModule/index.vue on delete confirmation
    confirmDeleteInventory() {
      this.showDeleteDialog = false;
      this.$emit("deleted", this.selectedItem.id);
    },
  },
};
</script>
