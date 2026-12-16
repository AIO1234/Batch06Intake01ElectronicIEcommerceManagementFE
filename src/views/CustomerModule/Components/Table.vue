<template>
  <div>
    <v-data-table
      :headers="headers"
      :items="customers"
      :loading="loading"
      item-value="id"
      density="comfortable"
      hover
      class="elevation-0"
    >
      <template #item.status="{ item }">
        <v-chip
          :color="item.status === 'Active' ? 'success' : 'warning'"
          variant="tonal"
          size="small"
        >
          {{ item.status }}
        </v-chip>
      </template>

      <template #item.actions="{ item }">
        <div class="d-flex align-center justify-end ga-1">
          <v-btn
            icon="mdi-pencil-outline"
            size="small"
            variant="text"
            color="primary"
            title="Edit Customer"
            @click="$emit('edit', item)"
          />
          <v-btn
            icon="mdi-delete-outline"
            size="small"
            variant="text"
            color="error"
            title="Delete Customer"
            @click="confirmDelete(item)"
          />
        </div>
      </template>

      <template #no-data>
        <div class="text-center pa-8 text-medium-emphasis">
          <v-icon icon="mdi-account-off-outline" size="40" class="mb-2" />
          <div>No customers match your current filters.</div>
        </div>
      </template>
    </v-data-table>

    <!-- Delete Confirmation Dialog -->
    <v-dialog v-model="deleteDialog" max-width="420">
      <v-card rounded="lg">
        <v-card-title class="text-subtitle-1 font-weight-bold pa-4 border-b">
          Confirm Customer Removal
        </v-card-title>
        <v-card-text class="pa-4">
          Are you sure you want to remove
          <strong>{{ customerToDelete ? customerToDelete.name : "" }}</strong>?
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
  name: "CustomerTable",
  props: {
    customers: {
      type: Array,
      default: () => [],
    },
    loading: {
      type: Boolean,
      default: false,
    },
  },
  emits: ["edit", "delete"],
  data() {
    return {
      deleteDialog: false,
      customerToDelete: null,
      headers: [
        { title: "Name", key: "name", sortable: true },
        { title: "Email", key: "email", sortable: true },
        { title: "Phone", key: "phone", sortable: false },
        { title: "Status", key: "status", sortable: true },
        { title: "Actions", key: "actions", sortable: false, align: "end" },
      ],
    };
  },
  methods: {
    confirmDelete(customer) {
      this.customerToDelete = customer;
      this.deleteDialog = true;
    },
    executeDelete() {
      if (this.customerToDelete) {
        this.$emit("delete", this.customerToDelete.id);
      }
      this.deleteDialog = false;
      this.customerToDelete = null;
    },
  },
};
</script>
