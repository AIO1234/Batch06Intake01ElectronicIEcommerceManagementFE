<template>
  <div>
    <v-container>
      <div class="mt-4"></div>
      <v-card class="pa-5 rounded-lg" elevation="3">
        <!-- Search & Stock Status Filter -->
        <v-row class="mb-3" align="center">
          <v-col cols="12" sm="6" md="4">
            <v-text-field
              v-model="search"
              label="Search by SKU or Product Name"
              prepend-inner-icon="mdi-magnify"
              variant="outlined"
              density="compact"
              clearable
              hide-details
            />
          </v-col>
          <v-col cols="12" sm="6" md="3">
            <v-select
              v-model="statusFilter"
              label="Stock Status"
              :items="['ALL', 'In Stock', 'Low Stock', 'Out of Stock']"
              variant="outlined"
              density="compact"
              hide-details
            />
          </v-col>
        </v-row>

        <!-- Inventory Data Table -->
        <v-data-table
          :items="filteredItems"
          :headers="headers"
          :loading="loading"
          item-value="id"
        >
          <template #[`item.sku`]="{ item }">
            <div class="font-weight-bold text-primary">
              {{ item.sku }}
            </div>
          </template>

          <template #[`item.product_name`]="{ item }">
            <div class="font-weight-medium">
              {{ item.product_name }}
            </div>
          </template>

          <template #[`item.quantity`]="{ item }">
            <span class="font-weight-bold">{{ item.quantity }}</span>
            {{ item.unit || "Units" }}
          </template>

          <template #[`item.unit_price`]="{ item }">
            Rs.
            {{
              Number(item.unit_price || 0).toLocaleString("en-LK", {
                minimumFractionDigits: 2,
              })
            }}
          </template>

          <template #[`item.location`]="{ item }">
            <span v-if="item.location">{{ item.location }}</span>
            <span v-else class="text-grey font-italic">Not Specified</span>
          </template>

          <template #[`item.status`]="{ item }">
            <v-chip
              size="small"
              :color="getStatusColor(item)"
              variant="flat"
              class="font-weight-bold"
            >
              {{ getStatusText(item) }}
            </v-chip>
          </template>

          <template #[`item.action`]="{ item }">
            <div class="d-flex align-center ga-2 py-2 flex-wrap">
              <v-btn
                size="small"
                style="text-transform: capitalize"
                color="info"
                @click="openViewDialog(item)"
              >
                View
              </v-btn>

              <v-btn
                size="small"
                style="text-transform: capitalize"
                color="warning"
                @click="$emit('adjust-stock', item)"
              >
                Adjust
              </v-btn>

              <v-btn
                size="small"
                style="text-transform: capitalize"
                color="success"
                @click="openEditForm(item)"
              >
                Edit
              </v-btn>

              <v-btn
                size="small"
                style="text-transform: capitalize"
                color="red"
                @click="openDeleteDialog(item)"
              >
                Delete
              </v-btn>
            </div>
          </template>
        </v-data-table>
      </v-card>
    </v-container>

    <!-- View Inventory Item Details Dialog -->
    <v-dialog v-model="showViewDialog" max-width="520px">
      <v-card class="form rounded-lg" elevation="6">
        <v-card-title
          class="d-flex justify-space-between align-center pa-5 bg-grey-lighten-4"
        >
          <span class="header text-h6">Inventory Item Details</span>
          <v-btn
            icon
            variant="text"
            @click="showViewDialog = false"
            class="icon_btn"
          >
            <v-icon color="primary">mdi-close</v-icon>
          </v-btn>
        </v-card-title>
        <v-divider />
        <v-card-text class="pa-5">
          <v-row dense>
            <v-col cols="6" class="mb-3">
              <div class="text-caption text-grey-darken-1">SKU Code</div>
              <div class="font-weight-bold text-body-1 text-primary">
                {{ selectedItem.sku }}
              </div>
            </v-col>
            <v-col cols="6" class="mb-3">
              <div class="text-caption text-grey-darken-1">Status</div>
              <v-chip
                size="small"
                :color="getStatusColor(selectedItem)"
                variant="flat"
              >
                {{ getStatusText(selectedItem) }}
              </v-chip>
            </v-col>
            <v-col cols="12" class="mb-3">
              <div class="text-caption text-grey-darken-1">Product Name</div>
              <div class="font-weight-bold text-body-1">
                {{ selectedItem.product_name }}
              </div>
            </v-col>
            <v-col cols="6" class="mb-3">
              <div class="text-caption text-grey-darken-1">Category</div>
              <div class="font-weight-medium">{{ selectedItem.category }}</div>
            </v-col>
            <v-col cols="6" class="mb-3">
              <div class="text-caption text-grey-darken-1">Unit Price</div>
              <div class="font-weight-bold">
                Rs.
                {{
                  Number(selectedItem.unit_price || 0).toLocaleString("en-LK", {
                    minimumFractionDigits: 2,
                  })
                }}
              </div>
            </v-col>
            <v-col cols="6" class="mb-3">
              <div class="text-caption text-grey-darken-1">Stock Quantity</div>
              <div class="font-weight-bold">
                {{ selectedItem.quantity }} {{ selectedItem.unit || "Units" }}
              </div>
            </v-col>
            <v-col cols="6" class="mb-3">
              <div class="text-caption text-grey-darken-1">Reorder Level</div>
              <div>
                {{
                  selectedItem.reorder_level !== undefined &&
                  selectedItem.reorder_level !== null
                    ? selectedItem.reorder_level
                    : 5
                }}

                {{ selectedItem.unit || "Units" }}
              </div>
            </v-col>
            <v-col cols="12" class="mb-3">
              <div class="text-caption text-grey-darken-1">
                Warehouse / Rack Location
              </div>
              <div>{{ selectedItem.location || "Not Specified" }}</div>
            </v-col>
            <v-col cols="12">
              <div class="text-caption text-grey-darken-1">Remarks / Notes</div>
              <div>{{ selectedItem.remarks || "No additional remarks" }}</div>
            </v-col>
          </v-row>
        </v-card-text>
        <v-divider />
        <v-card-actions class="pa-4 justify-end">
          <v-btn color="primary" variant="flat" @click="showViewDialog = false">
            Close
          </v-btn>
        </v-card-actions>
      </v-card>
    </v-dialog>

    <!-- Edit Inventory Dialog -->
    <v-dialog v-model="showEditForm" max-width="620px" persistent>
      <v-card class="form rounded-lg" elevation="6">
        <v-card-title
          class="d-flex justify-space-between align-center pa-5 bg-grey-lighten-4"
        >
          <div>
            <span class="header text-h6">Edit Inventory</span>
            <div class="text-caption text-grey-darken-1 font-weight-regular">
              Fields marked with
              <span class="text-red font-weight-bold">*</span> are required.
            </div>
          </div>
          <v-btn icon variant="text" @click="closeEditForm" class="icon_btn">
            <v-icon color="primary">mdi-close</v-icon>
          </v-btn>
        </v-card-title>
        <v-divider />
        <v-card-text class="pt-4">
          <UpdateInventory
            :selectedItem="selectedItem"
            @closeModal="closeEditForm"
            @updated="handleUpdateInventory"
          />
        </v-card-text>
      </v-card>
    </v-dialog>

    <!-- Delete Confirmation Dialog -->
    <v-dialog v-model="showDeleteDialog" max-width="440px" persistent>
      <v-card class="form rounded-lg pa-2" elevation="6">
        <v-card-title class="d-flex justify-space-between align-center">
          <span class="header text-h6 text-red">Delete Inventory Item</span>
          <v-btn
            icon
            variant="text"
            :disabled="deleting"
            @click="showDeleteDialog = false"
            class="icon_btn"
          >
            <v-icon color="grey-darken-1">mdi-close</v-icon>
          </v-btn>
        </v-card-title>
        <v-card-text class="pt-2 pb-4 text-body-1">
          Are you sure you want to delete
          <strong>{{ selectedItem.product_name }}</strong>
          (SKU: <strong>{{ selectedItem.sku }}</strong
          >) from inventory?
        </v-card-text>
        <v-card-actions class="justify-end ga-2 px-4 pb-4">
          <v-btn
            variant="outlined"
            color="grey-darken-1"
            style="text-transform: capitalize"
            :disabled="deleting"
            @click="showDeleteDialog = false"
          >
            Cancel
          </v-btn>
          <v-btn
            variant="flat"
            color="red"
            style="text-transform: capitalize"
            :loading="deleting"
            @click="confirmDeleteInventory"
          >
            Delete
          </v-btn>
        </v-card-actions>
      </v-card>
    </v-dialog>
  </div>
</template>

<script setup>
import { ref, computed } from "vue";
import api from "@/services/api";
import UpdateInventory from "@/views/InventoryModule/Components/UpdateInventory.vue";

// Parent (InventoryModuleIndex.vue)-இலிருந்து வரும் தரவுகள்
const props = defineProps({
  items: {
    type: Array,
    default: () => [],
  },
  loading: {
    type: Boolean,
    default: false,
  },
});

// Parent-க்கு அனுப்பப்படும் நிகழ்வுகள்
const emit = defineEmits(["adjust-stock", "refresh", "notify"]);

const search = ref("");
const statusFilter = ref("ALL");
const deleting = ref(false);
const showViewDialog = ref(false);
const showEditForm = ref(false);
const showDeleteDialog = ref(false);
const selectedItem = ref({});

const headers = [
  { title: "SKU Code", value: "sku" },
  { title: "Product Name", value: "product_name" },
  { title: "Category", value: "category" },
  { title: "Quantity", value: "quantity" },
  { title: "Unit Price", value: "unit_price" },
  { title: "Location", value: "location" },
  { title: "Status", value: "status" },
  { title: "Action", value: "action", sortable: false },
];

// இருப்பு அளவின் அடிப்படையில் Status எழுத்து
function getStatusText(item) {
  const qty = Number(item?.quantity ?? 0);
  const reorder = Number(item?.reorder_level ?? 5);

  if (qty <= 0) return "Out of Stock";
  if (qty <= reorder) return "Low Stock";
  return "In Stock";
}

// Status-க்கு ஏற்ப Chip நிறம்
function getStatusColor(item) {
  const qty = Number(item?.quantity ?? 0);
  const reorder = Number(item?.reorder_level ?? 5);

  if (qty <= 0) return "red";
  if (qty <= reorder) return "orange-darken-2";
  return "green-darken-1";
}

// Search மற்றும் Status Filter படி வடிகட்டப்பட்ட பட்டியல்
const filteredItems = computed(() => {
  const term = (search.value || "").toLowerCase().trim();

  return props.items.filter((item) => {
    const matchesSearch =
      !term ||
      item.sku?.toLowerCase().includes(term) ||
      item.product_name?.toLowerCase().includes(term);

    const matchesStatus =
      statusFilter.value === "ALL" ||
      getStatusText(item) === statusFilter.value;

    return matchesSearch && matchesStatus;
  });
});

function openViewDialog(item) {
  selectedItem.value = { ...item };
  showViewDialog.value = true;
}

function openEditForm(item) {
  selectedItem.value = { ...item };
  showEditForm.value = true;
}

function closeEditForm() {
  showEditForm.value = false;
}

async function handleUpdateInventory() {
  showEditForm.value = false;
  emit("refresh");
  emit("notify", {
    message: "Inventory item updated successfully!",
    color: "success",
  });
}

function openDeleteDialog(item) {
  selectedItem.value = { ...item };
  showDeleteDialog.value = true;
}

// Backend API மூலம் status மாற்றி பட்டியலைப் புதுப்பித்தல்
async function confirmDeleteInventory() {
  if (!selectedItem.value?.id) return;

  deleting.value = true;
  try {
    await api.patch(`/products/${selectedItem.value.id}/toggle-status`);
    showDeleteDialog.value = false;
    emit("refresh");
    emit("notify", {
      message: "Inventory item deactivated successfully.",
      color: "success",
    });
  } catch (error) {
    const msg =
      error.response?.data?.message || "Failed to update inventory item.";
    emit("notify", { message: msg, color: "error" });
  } finally {
    deleting.value = false;
  }
}
</script>
