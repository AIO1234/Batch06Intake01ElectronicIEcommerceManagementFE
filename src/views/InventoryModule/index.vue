<template>
  <div>
    <!-- Low Stock Alert Banner -->
    <v-alert
      v-if="lowStockItems.length > 0"
      type="warning"
      variant="tonal"
      class="mb-4"
      border="start"
    >
      <div class="d-flex justify-space-between align-center flex-wrap">
        <div>
          <strong>Low Stock Alert:</strong>
          {{ lowStockItems.length }} item(s) are running low on stock.
        </div>
        <v-btn
          size="small"
          color="warning"
          variant="outlined"
          @click="openAdjustmentForm(lowStockItems[0])"
        >
          Adjust Stock
        </v-btn>
      </div>
    </v-alert>

    <!-- Add Inventory Card Popup Dialog -->
    <v-dialog v-model="showForm" max-width="620px" persistent>
      <v-card class="form rounded-lg" elevation="6">
        <v-card-title class="d-flex justify-space-between align-center">
          <div>
            <span class="header text-h6">Add Inventory</span>
            <div class="text-caption text-grey-darken-1 font-weight-regular">
              Fields marked with
              <span class="text-red font-weight-bold">*</span> are required
            </div>
          </div>
          <v-btn icon variant="text" @click="closeAddForm" class="icon">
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

    <!-- Stock Adjustment Popup Dialog (Damaged / Missing / Excess) -->
    <v-dialog v-model="showAdjustmentDialog" max-width="520px" persistent>
      <v-card class="rounded-lg elevation-6">
        <v-card-title class="d-flex justify-space-between align-center">
          <span class="text-h6">Stock Adjustment</span>
          <v-btn icon variant="text" @click="closeAdjustmentForm">
            <v-icon color="primary">mdi-close</v-icon>
          </v-btn>
        </v-card-title>

        <v-divider></v-divider>

        <v-card-text class="pt-4">
          <v-select
            v-model="adjustmentForm.reason"
            label="Adjustment Reason"
            :items="['DAMAGED', 'MISSING', 'EXCESS', 'RECONCILIATION']"
            variant="outlined"
            density="comfortable"
            class="mb-3"
          ></v-select>

          <v-text-field
            v-model.number="adjustmentForm.quantityChange"
            label="Quantity Change (negative for loss, positive for excess)"
            type="number"
            variant="outlined"
            density="comfortable"
            class="mb-3"
          ></v-text-field>

          <v-text-field
            v-model="adjustmentForm.staffName"
            label="Responsible Staff"
            variant="outlined"
            density="comfortable"
            class="mb-3"
          ></v-text-field>

          <v-textarea
            v-model="adjustmentForm.notes"
            label="Notes"
            rows="2"
            variant="outlined"
            density="comfortable"
          ></v-textarea>
        </v-card-text>

        <v-card-actions class="justify-end pa-4">
          <v-btn variant="text" @click="closeAdjustmentForm">Cancel</v-btn>
          <v-btn
            color="primary"
            variant="elevated"
            @click="saveStockAdjustment"
          >
            Save Adjustment
          </v-btn>
        </v-card-actions>
      </v-card>
    </v-dialog>

    <!-- Success Popup Snackbar -->
    <v-snackbar
      v-model="snackbar.show"
      :color="snackbar.color"
      location="top right"
      timeout="3000"
    >
      <div class="d-flex align-center">
        <v-icon start>mdi-check-circle-outline</v-icon>
        <span>{{ snackbar.message }}</span>
      </div>
    </v-snackbar>
    <InventoryTable
      ref="inventoryTable"
      @adjust-stock="openAdjustmentForm"
      @low-stock-update="handleLowStockUpdate"
    />
  </div>
</template>

<script>
import InventoryTable from "@/views/InventoryModule/Components/Table.vue";
import AddInventory from "@/views/InventoryModule/Components/AddInventory.vue";

export default {
  name: "InventoryModuleIndex",
  components: {
    InventoryTable,
    AddInventory,
  },
  data() {
    return {
      showForm: false,
      lowStockItems: [],
      showAdjustmentDialog: false,
      adjustmentForm: {
        productId: null,
        reason: "DAMAGED",
        quantityChange: 0,
        staffName: "",
        notes: "",
      },
      snackbar: {
        show: false,
        message: "",
        color: "success",
      },
    };
  },
  methods: {
    openCreateForm() {
      this.showForm = true;
    },
    closeAddForm() {
      this.showForm = false;
    },
    handleInventoryAdded(newItem) {
      this.showForm = false;
      if (
        this.$refs.inventoryTable &&
        this.$refs.inventoryTable.addInventoryItem
      ) {
        this.$refs.inventoryTable.addInventoryItem(newItem);
      }
      this.snackbar.message = "Inventory record added successfully!";
      this.snackbar.color = "success";
      this.snackbar.show = true;
    },
    openAdjustmentForm(item = null) {
      this.adjustmentForm = {
        productId: item ? item.id || item.sku : null,
        reason: "DAMAGED",
        quantityChange: 0,
        staffName: "",
        notes: "",
      };
      this.showAdjustmentDialog = true;
    },handleLowStockUpdate(lowItems) {
  this.lowStockItems = Array.isArray(lowItems) ? lowItems : [];
},
    closeAdjustmentForm() {
      this.showAdjustmentDialog = false;
    },
    saveStockAdjustment() {
      if (!this.adjustmentForm.reason || !this.adjustmentForm.staffName) {
        this.snackbar.message = "Please select a reason and enter staff name.";
        this.snackbar.color = "error";
        this.snackbar.show = true;
        return;
      }
const change = Number(this.adjustmentForm.quantityChange || 0);
const productId = this.adjustmentForm.productId;

if (productId && change !== 0 && this.$refs.inventoryTable?.applyStockAdjustment) {
  this.$refs.inventoryTable.applyStockAdjustment({
    id: productId,
    sku: productId,
    type: change > 0 ? "add" : "remove",
    quantity: Math.abs(change),
    reason: this.adjustmentForm.reason,
    staffName: this.adjustmentForm.staffName,
    notes: this.adjustmentForm.notes,
  });
}


      this.showAdjustmentDialog = false;
      this.snackbar.message = "Stock adjustment recorded successfully!";
      this.snackbar.color = "success";
      this.snackbar.show = true;
    },
  },
};
</script>
