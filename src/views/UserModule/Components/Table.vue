<template>
  <div>
    <v-data-table :headers="headers" :items="employees" item-value="id" density="comfortable" hover class="elevation-0">
      <template #item.empCode="{ item }">
        <span class="font-weight-bold text-primary">{{ item.empCode }}</span>
      </template>

      <template #item.name="{ item }">
        <div class="font-weight-medium">{{ item.name }}</div>
        <div class="text-caption text-medium-emphasis">{{ item.email }}</div>
      </template>

      <template #item.role="{ item }">
        <v-chip size="small" color="primary" variant="tonal">{{ item.role }}</v-chip>
      </template>

      <template #item.status="{ item }">
        <v-chip size="small" :color="item.status === 'Active' ? 'success' : 'warning'" variant="tonal">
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
        <v-card-title class="text-subtitle-1 font-weight-bold pa-4 border-b">Confirm Removal</v-card-title>
        <v-card-text class="pa-4">
          Remove staff member <strong>{{ empToDelete ? empToDelete.name : "" }}</strong>?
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
  name: "UserTable",
  props: { employees: { type: Array, required: true } },
  emits: ["edit", "delete"],
  data() {
    return {
      deleteDialog: false,
      empToDelete: null,
      headers: [
        { title: "Code", key: "empCode", sortable: true },
        { title: "Employee", key: "name", sortable: true },
        { title: "Phone", key: "phone", sortable: false },
        { title: "Role", key: "role", sortable: true },
        { title: "Department", key: "department", sortable: true },
        { title: "Joined", key: "joinedDate", sortable: true },
        { title: "Status", key: "status", sortable: true },
        { title: "Actions", key: "actions", sortable: false, align: "end" },
      ],
    };
  },
  methods: {
    confirmDelete(emp) {
      this.empToDelete = emp;
      this.deleteDialog = true;
    },
    executeDelete() {
      if (this.empToDelete) this.$emit("delete", this.empToDelete);
      this.deleteDialog = false;
      this.empToDelete = null;
    },
  },
};
</script>
