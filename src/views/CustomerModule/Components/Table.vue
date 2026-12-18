<template>
  <v-data-table
    :headers="headers"
    :items="customers"
    :loading="loading"
    item-value="id"
    class="tc-data-table"
  >
    <template #item.name="{ item }">
      <div class="tc-customer-name">{{ item.name }}</div>
      <div class="tc-customer-meta">{{ item.code }} · {{ item.city }}</div>
    </template>

    <template #item.balance="{ item }">
      ${{ Number(item.balance || 0).toLocaleString("en-US", { minimumFractionDigits: 2 }) }}
    </template>

    <template #item.status="{ item }">
      <v-chip
        :color="statusColor(item.status)"
        variant="tonal"
        size="small"
        class="font-weight-medium"
      >
        {{ item.status }}
      </v-chip>
    </template>

    <template #item.actions="{ item }">
      <div class="tc-action-links d-inline-flex align-center ga-3">
        <button
          type="button"
          class="tc-action-btn tc-action-btn--blue"
          @click="$emit('view', item)"
        >
          View
        </button>
        <button
          type="button"
          class="tc-action-btn tc-action-btn--blue"
          @click="$emit('edit', item)"
        >
          Edit
        </button>
        <button
          type="button"
          class="tc-action-btn tc-action-btn--red"
          @click="$emit('delete', item.id)"
        >
          Delete
        </button>
      </div>
    </template>
  </v-data-table>
</template>

<script>
export default {
  props: {
    customers: { type: Array, default: () => [] },
    loading: { type: Boolean, default: false },
  },
  emits: ["view", "edit", "delete"],
  data() {
    return {
      headers: [
        { title: "Customer / company", key: "name" },
        { title: "Contact", key: "email" },
        { title: "Orders", key: "orders" },
        { title: "Balance", key: "balance" },
        { title: "Status", key: "status" },
        { title: "Actions", key: "actions", sortable: false },
      ],
    };
  },
  methods: {
    statusColor(status) {
      if (status === "Active") return "success";
      if (status === "On hold") return "warning";
      return "error";
    },
  },
};
</script>