<template>
  <v-data-table
    :headers="headers"
    :items="customers"
    :loading="loading"
    item-value="id"
    class="elevation-1"
  >
  <!-- sample -->
    <template #item.status="{ item }">
      <v-chip
        :color="item.status === 'Active' ? 'success' : 'grey'"
        size="small"
      >
        {{ item.status }}
      </v-chip>
    </template>

    <template #item.actions="{ item }">
      <v-btn
        icon="mdi-pencil"
        size="small"
        variant="text"
        @click="$emit('edit', item)"
      />
      <v-btn
        icon="mdi-delete"
        size="small"
        variant="text"
        color="error"
        @click="$emit('delete', item.id)"
      />
    </template>
  </v-data-table>
</template>

<script>
export default {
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
      headers: [
        { title: "Name", key: "name" },
        { title: "Email", key: "email" },
        { title: "Phone", key: "phone" },
        { title: "Status", key: "status" },
        { title: "Actions", key: "actions", sortable: false },
      ],
    };
  },
};
</script>
