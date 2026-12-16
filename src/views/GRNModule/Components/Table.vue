<template>
  <!-- GRN Data Table Component (Child of GRNModule/index.vue, Parent of UpdateGRN & GRNDocument) -->
  <div>
    <v-card class="pa-4 rounded-lg" elevation="2">
      <v-data-table :items="items" :headers="headers" :loading="loading" item-value="id">
        <template
          v-for="header in headers"
          :key="header.value"
          v-slot:[`item.${header.value}`]="props"
        >
          <div v-if="header.value === 'grn_no'">
            <div class="font-weight-bold text-primary">{{ props.item.grn_no }}</div>
            <div class="text-caption text-grey-darken-1">{{ props.item.received_date }}</div>
          </div>

          <div v-if="header.value === 'po_id'">
            <div class="font-weight-medium">{{ props.item.po_id }}</div>
            <div class="text-caption text-grey-darken-1">{{ props.item.supplier_name }}</div>
          </div>

          <div v-if="header.value === 'product_name'">
            <div class="font-weight-medium">{{ props.item.product_name }}</div>
            <div class="text-caption text-grey-darken-1">{{ props.item.sku }}</div>
          </div>

          <!-- Ordered / Received / Accepted / Rejected Breakdown (BR-07) -->
          <div v-if="header.value === 'quantities'" class="text-caption">
            <div>Ord: <strong>{{ props.item.ordered_qty }}</strong> | Rec: <strong>{{ props.item.received_qty }}</strong></div>
            <div>
              <span class="text-green-darken-2 font-weight-bold">Acc: {{ props.item.accepted_qty }}</span>
              <span v-if="props.item.rejected_qty > 0" class="text-red-darken-2 font-weight-bold ml-2">
                Rej: {{ props.item.rejected_qty }}
              </span>
            </div>
          </div>

          <div v-if="header.value === 'received_by'">
            {{ props.item.received_by }}
          </div>

          <div v-if="header.value === 'status'">
            <v-chip
              size="small"
              :color="props.item.stock_posted ? 'green-darken-1' : 'orange-darken-2'"
              variant="flat"
              class="font-weight-bold"
            >
              {{ props.item.status }}
            </v-chip>
          </div>

          <!-- Row Actions: Print GRN / Approve & Post / Edit / Delete -->
          <div v-if="header.value === 'action'" class="d-flex align-center ga-2 py-2 flex-wrap">
            <v-btn
              size="small"
              color="primary"
              variant="tonal"
              prepend-icon="mdi-file-document-outline"
              style="text-transform: capitalize"
              @click="openDocDialog(props.item)"
            >
              GRN Slip
            </v-btn>

            <v-btn
              v-if="!props.item.stock_posted"
              size="small"
              color="green-darken-1"
              style="text-transform: capitalize"
              @click="$emit('approve', props.item.id)"
            >
              Approve &amp; Post
            </v-btn>

            <v-btn
              size="small"
              color="info"
              variant="tonal"
              style="text-transform: capitalize"
              @click="openEditForm(props.item)"
            >
              Edit
            </v-btn>

            <v-btn
              size="small"
              color="red"
              variant="tonal"
              style="text-transform: capitalize"
              :disabled="props.item.stock_posted"
              @click="openDeleteDialog(props.item)"
            >
              Delete
            </v-btn>
          </div>
        </template>
      </v-data-table>
    </v-card>

    <!-- Printable GRN Document Dialog (FR-09.12) -->
    <v-dialog v-model="showDocDialog" max-width="640px">
      <v-card class="form rounded-lg" elevation="6">
        <v-card-title class="d-flex justify-space-between align-center pa-4 bg-grey-lighten-4">
          <span class="header text-h6">Goods Received Note Document</span>
          <v-btn icon variant="text" class="icon_btn" @click="showDocDialog = false">
            <v-icon color="primary">mdi-close</v-icon>
          </v-btn>
        </v-card-title>
        <v-divider></v-divider>
        <v-card-text class="pa-5">
          <GRNDocument :grn="selectedItem" @close="showDocDialog = false" />
        </v-card-text>
      </v-card>
    </v-dialog>

    <!-- Edit GRN Card Popup Dialog -->
    <v-dialog v-model="showEditForm" max-width="660px" persistent>
      <v-card class="form rounded-lg" elevation="6">
        <v-card-title class="d-flex justify-space-between align-center pa-5 bg-grey-lighten-4">
          <div>
            <span class="header text-h6">Edit Goods Received Note</span>
            <div class="text-caption text-grey-darken-1 font-weight-regular">
              Posted GRN quantities are locked to protect inventory accuracy (FR-09.13).
            </div>
          </div>
          <v-btn icon variant="text" class="icon_btn" @click="showEditForm = false">
            <v-icon color="primary">mdi-close</v-icon>
          </v-btn>
        </v-card-title>
        <v-divider></v-divider>
        <v-card-text class="pt-4">
          <UpdateGRN
            :selectedItem="selectedItem"
            @closeModal="showEditForm = false"
            @updated="handleUpdateGRN"
          />
        </v-card-text>
      </v-card>
    </v-dialog>

    <!-- Delete Confirmation Popup Dialog (Inside Table.vue per tutor standard) -->
    <v-dialog v-model="showDeleteDialog" max-width="440px" persistent>
      <v-card class="form rounded-lg pa-2" elevation="6">
        <v-card-title class="d-flex justify-space-between align-center">
          <span class="header text-h6 text-red">Delete Pending GRN</span>
          <v-btn icon variant="text" class="icon_btn" @click="showDeleteDialog = false">
            <v-icon color="grey-darken-1">mdi-close</v-icon>
          </v-btn>
        </v-card-title>
        <v-card-text class="pt-2 pb-4 text-body-1">
          Are you sure you want to delete pending GRN
          <strong>{{ selectedItem.grn_no }}</strong>
          for PO <strong>{{ selectedItem.po_id }}</strong>?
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
            @click="confirmDeleteGRN()"
          >
            Delete
          </v-btn>
        </v-card-actions>
      </v-card>
    </v-dialog>
  </div>
</template>

<script>
import UpdateGRN from "@/views/GRNModule/Components/UpdateGRN.vue";
import GRNDocument from "@/views/GRNModule/Components/GRNDocument.vue";

export default {
  name: "GRNTable",
  components: {
    UpdateGRN,
    GRNDocument,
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

  emits: ["approve", "updated", "deleted"],

  data() {
    return {
      showDocDialog: false,
      showEditForm: false,
      showDeleteDialog: false,
      selectedItem: {},
      headers: [
        { title: "GRN No & Date", value: "grn_no" },
        { title: "PO & Supplier", value: "po_id" },
        { title: "Product / SKU", value: "product_name" },
        { title: "Quantities (BR-07)", value: "quantities" },
        { title: "Received By", value: "received_by" },
        { title: "Status", value: "status" },
        { title: "Action", value: "action" },
      ],
    };
  },

  methods: {
    openDocDialog(item) {
      this.selectedItem = { ...item };
      this.showDocDialog = true;
    },

    openEditForm(item) {
      this.selectedItem = { ...item };
      this.showEditForm = true;
    },

    handleUpdateGRN(updatedItem) {
      this.showEditForm = false;
      this.$emit("updated", updatedItem);
    },

    openDeleteDialog(item) {
      this.selectedItem = { ...item };
      this.showDeleteDialog = true;
    },

    confirmDeleteGRN() {
      this.showDeleteDialog = false;
      this.$emit("deleted", this.selectedItem.id);
    },
  },
};
</script>
