<template>
  <div>
    <!-- Low Stock Alert Banner -->
    <v-alert
      v-if="inventoryStore.lowStockItems.length > 0"
      type="warning"
      variant="tonal"
      class="mb-4"
      border="start"
    >
      <div class="d-flex justify-space-between align-center flex-wrap ga-2">
        <div>
          <strong>Low Stock Alert:</strong>
          {{ inventoryStore.lowStockItems.length }} item(s) are at or below
          minimum stock level.
        </div>
        <v-btn
          size="small"
          color="warning"
          variant="elevated"
          @click="openAdjustmentForm(inventoryStore.lowStockItems[0])"
        >
          Adjust Stock
        </v-btn>
      </div>
    </v-alert>

    <!-- Add Inventory Dialog -->
    <v-dialog v-model="showAddForm" max-width="640px" persistent>
      <v-card class="form rounded-lg" elevation="6">
        <v-card-title class="d-flex justify-space-between align-center">
          <div>
            <span class="header text-h6">Add Inventory</span>
            <div class="text-caption text-grey-darken-1 font-weight-regular">
              Fields marked with
              <span class="text-red font-weight-bold">*</span> are required
            </div>
          </div>
          <v-btn
            icon
            variant="text"
            :disabled="inventoryStore.submitting"
            @click="closeAddForm"
            class="icon"
          >
            <v-icon color="primary">mdi-close</v-icon>
          </v-btn>
        </v-card-title>

        <v-divider />

        <v-card-text class="pt-4">
          <AddInventory
            @closeForm="closeAddForm"
            @saved="handleInventoryAdded"
          />
        </v-card-text>
      </v-card>
    </v-dialog>

    <!-- Stock Adjustment Dialog -->
    <v-dialog v-model="showAdjustmentDialog" max-width="540px" persistent>
      <v-card class="rounded-lg" elevation="6">
        <v-card-title class="d-flex justify-space-between align-center">
          <span class="text-h6 font-weight-bold">Stock Adjustment</span>
          <v-btn
            icon
            variant="text"
            :disabled="inventoryStore.submitting"
            @click="closeAdjustmentForm"
          >
            <v-icon color="primary">mdi-close</v-icon>
          </v-btn>
        </v-card-title>

        <v-divider />

        <v-card-text class="pt-4">
          <!-- Validation / API Error Alert -->
          <v-alert
            v-if="formError"
            type="error"
            variant="tonal"
            density="compact"
            class="mb-3"
          >
            {{ formError }}
          </v-alert>

          <v-select
            v-model="adjustmentForm.productId"
            label="Product *"
            :items="inventoryStore.products"
            item-title="name"
            item-value="id"
            variant="outlined"
            density="comfortable"
            class="mb-3"
          />

          <v-select
            v-model="adjustmentForm.movementType"
            label="Movement Type *"
            :items="movementTypes"
            item-title="label"
            item-value="value"
            variant="outlined"
            density="comfortable"
            class="mb-3"
          />

          <v-select
            v-model="adjustmentForm.reason"
            label="Adjustment Reason *"
            :items="[
              'DAMAGED',
              'MISSING',
              'EXCESS',
              'RECONCILIATION',
              'SUPPLIER_DELIVERY',
            ]"
            variant="outlined"
            density="comfortable"
            class="mb-3"
          />

          <v-text-field
            v-model.number="adjustmentForm.quantity"
            label="Quantity *"
            type="number"
            min="1"
            variant="outlined"
            density="comfortable"
            class="mb-3"
          />

          <v-text-field
            v-model="adjustmentForm.staffName"
            label="Responsible Staff *"
            variant="outlined"
            density="comfortable"
            class="mb-3"
          />

          <v-textarea
            v-model="adjustmentForm.notes"
            label="Notes (Optional)"
            rows="2"
            variant="outlined"
            density="comfortable"
          />
        </v-card-text>

        <v-card-actions class="justify-end pa-4">
          <v-btn
            variant="text"
            :disabled="inventoryStore.submitting"
            @click="closeAdjustmentForm"
          >
            Cancel
          </v-btn>
          <v-btn
            color="primary"
            variant="elevated"
            :loading="inventoryStore.submitting"
            @click="saveStockAdjustment"
          >
            Save Adjustment
          </v-btn>
        </v-card-actions>
      </v-card>
    </v-dialog>

    <!-- Snackbar Notification -->
    <v-snackbar
      v-model="snackbar.show"
      :color="snackbar.color"
      location="top right"
      timeout="3000"
    >
      <div class="d-flex align-center ga-2">
        <v-icon>
          {{
            snackbar.color === "success"
              ? "mdi-check-circle-outline"
              : "mdi-alert-circle-outline"
          }}
        </v-icon>
        <span>{{ snackbar.message }}</span>
      </div>
    </v-snackbar>

    <!-- Inventory Table Component -->
    <InventoryTable
      :items="normalizedProducts"
      :loading="inventoryStore.loading"
      @adjust-stock="openAdjustmentForm"
      @refresh="loadInventory"
      @notify="handleTableNotify"
    />
  </div>
</template>

<script setup>
import { ref, reactive, computed, onMounted } from "vue";
import { useInventoryStore } from "@/stores/inventoryStore";
import InventoryTable from "@/views/InventoryModule/Components/Table.vue";
import AddInventory from "@/views/InventoryModule/Components/AddInventory.vue";

const inventoryStore = useInventoryStore();

const showAddForm = ref(false);
const showAdjustmentDialog = ref(false);
const formError = ref("");

// Backend stock_movements type values: 'in' | 'out' | 'adjustment'
const movementTypes = [
  { label: "Stock In (Add Stock)", value: "in" },
  { label: "Stock Out (Deduct Stock)", value: "out" },
  { label: "Physical Count Reconciliation", value: "adjustment" },
];

const adjustmentForm = reactive({
  productId: null,
  movementType: "out",
  reason: "DAMAGED",
  quantity: 1,
  staffName: "",
  notes: "",
});

const snackbar = reactive({
  show: false,
  message: "",
  color: "success",
});

// Backend product தரவை Table.vue-க்கு ஏற்ற வடிவில் மாற்றுதல்
const normalizedProducts = computed(() =>
  inventoryStore.products.map((p) => ({
    id: p.id,
    sku: p.sku,
    product_name: p.name ?? p.product_name,
    category: p.category?.name ?? p.category ?? "Uncategorized",
    quantity: Number(p.stock_qty ?? p.quantity ?? 0),
    unit: p.unit ?? "Units",
    unit_price: Number(p.selling_price ?? p.unit_price ?? 0),
    reorder_level: Number(p.min_stock_qty ?? p.reorder_level ?? 5),
    location: p.location ?? "",
    remarks: p.description ?? p.remarks ?? "",
  })),
);

function showNotification(message, color = "success") {
  snackbar.message = message;
  snackbar.color = color;
  snackbar.show = true;
}

function handleTableNotify({ message, color = "success" }) {
  showNotification(message, color);
}

async function loadInventory() {
  const result = await inventoryStore.fetchProducts();
  if (!result.ok) {
    showNotification(result.message, "error");
  }
}

function openCreateForm() {
  showAddForm.value = true;
}

function closeAddForm() {
  showAddForm.value = false;
}

async function handleInventoryAdded() {
  showAddForm.value = false;
  await loadInventory();
  showNotification("Inventory record added successfully!", "success");
}

function openAdjustmentForm(item = null) {
  formError.value = "";
  adjustmentForm.productId = item?.id ?? null;
  adjustmentForm.movementType = "out";
  adjustmentForm.reason = "DAMAGED";
  adjustmentForm.quantity = 1;
  adjustmentForm.staffName = "";
  adjustmentForm.notes = "";
  showAdjustmentDialog.value = true;
}

function closeAdjustmentForm() {
  showAdjustmentDialog.value = false;
  formError.value = "";
}

// Validation + Backend API call with try-catch error handling
async function saveStockAdjustment() {
  formError.value = "";

  try {
    if (!adjustmentForm.productId) {
      formError.value = "Please select a product.";
      return;
    }

    if (!adjustmentForm.reason) {
      formError.value = "Please select an adjustment reason.";
      return;
    }

    const qty = Number(adjustmentForm.quantity);
    if (!Number.isInteger(qty) || qty < 1) {
      formError.value = "Quantity must be a whole number of at least 1.";
      return;
    }

    if (!adjustmentForm.staffName.trim()) {
      formError.value = "Please enter the responsible staff name.";
      return;
    }

    const combinedNotes = [
      `Staff: ${adjustmentForm.staffName.trim()}`,
      adjustmentForm.notes?.trim() || "",
    ]
      .filter(Boolean)
      .join(" | ");

    const result = await inventoryStore.recordStockMovement({
      product_id: adjustmentForm.productId,
      type: adjustmentForm.movementType,
      quantity: qty,
      reason: adjustmentForm.reason,
      notes: combinedNotes,
    });

    if (!result.ok) {
      formError.value = result.message;
      showNotification(result.message, "error");
      return;
    }

    showAdjustmentDialog.value = false;
    showNotification(result.message, "success");
  } catch (error) {
    const fallbackError =
      error?.message || "Unexpected error occurred while saving adjustment.";
    formError.value = fallbackError;
    showNotification(fallbackError, "error");
  }
}

defineExpose({
  openCreateForm,
  openAdjustmentForm,
  loadInventory,
});

onMounted(() => {
  loadInventory();
});
</script>
