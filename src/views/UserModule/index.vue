<template>
  <v-container fluid class="pa-4 pa-md-6">
    <!-- KPI Row -->
    <v-row class="mb-4" dense>
      <v-col cols="12" sm="4">
        <v-card elevation="0" rounded="lg" class="border pa-4">
          <div class="d-flex align-center justify-space-between">
            <div>
              <div class="text-caption text-medium-emphasis font-weight-medium">Total Staff Members</div>
              <div class="text-h5 font-weight-bold mt-1">{{ employees.length }}</div>
            </div>
            <v-avatar color="primary" variant="tonal" size="44" rounded="lg">
              <v-icon icon="mdi-account-group-outline" />
            </v-avatar>
          </div>
        </v-card>
      </v-col>
      <v-col cols="12" sm="4">
        <v-card elevation="0" rounded="lg" class="border pa-4">
          <div class="d-flex align-center justify-space-between">
            <div>
              <div class="text-caption text-medium-emphasis font-weight-medium">Active Accounts</div>
              <div class="text-h5 font-weight-bold text-success mt-1">{{ activeCount }}</div>
            </div>
            <v-avatar color="success" variant="tonal" size="44" rounded="lg">
              <v-icon icon="mdi-account-check-outline" />
            </v-avatar>
          </div>
        </v-card>
      </v-col>
      <v-col cols="12" sm="4">
        <v-card elevation="0" rounded="lg" class="border pa-4">
          <div class="d-flex align-center justify-space-between">
            <div>
              <div class="text-caption text-medium-emphasis font-weight-medium">Departments</div>
              <div class="text-h5 font-weight-bold text-info mt-1">{{ departmentsCount }}</div>
            </div>
            <v-avatar color="info" variant="tonal" size="44" rounded="lg">
              <v-icon icon="mdi-domain" />
            </v-avatar>
          </div>
        </v-card>
      </v-col>
    </v-row>

    <v-card elevation="0" rounded="lg" class="border">
      <v-card-title class="d-flex flex-wrap align-center justify-space-between ga-3 pa-4 border-b">
        <div>
          <div class="text-h6 font-weight-bold">Employee Directory & Access Roles</div>
          <div class="text-caption text-medium-emphasis">
            Manage internal CARTEL staff accounts, assigned roles, and department access
          </div>
        </div>
        <v-btn color="primary" prepend-icon="mdi-account-plus-outline" @click="addDialog = true">
          Add Employee
        </v-btn>
      </v-card-title>

      <div class="pa-4 pb-2">
        <v-row dense align="center">
          <v-col cols="12" md="6">
            <v-text-field
              v-model="search"
              density="compact"
              variant="outlined"
              placeholder="Search employee code, name, email, or department..."
              prepend-inner-icon="mdi-magnify"
              hide-details
              clearable
            />
          </v-col>
          <v-col cols="12" sm="6" md="3">
            <v-select
              v-model="roleFilter"
              :items="roleOptions"
              density="compact"
              variant="outlined"
              label="Role"
              hide-details
            />
          </v-col>
          <v-col cols="12" sm="6" md="3">
            <v-select
              v-model="statusFilter"
              :items="['All', 'Active', 'Inactive']"
              density="compact"
              variant="outlined"
              label="Status"
              hide-details
            />
          </v-col>
        </v-row>
      </div>

      <UserTable :employees="filteredEmployees" @edit="openEdit" @delete="handleDelete" />
    </v-card>

    <AddUser v-model="addDialog" @saved="handleAdd" />
    <UpdateUser v-model="editDialog" :employee="selectedEmployee" @updated="handleUpdate" />

    <v-snackbar v-model="snackbar.show" :color="snackbar.color" timeout="3000" location="top right">
      {{ snackbar.message }}
    </v-snackbar>
  </v-container>
</template>

<script>
import {
  employeeStore,
  addEmployee,
  updateEmployee,
  deleteEmployee,
} from "@/services/employeeData";
import UserTable from "./Components/Table.vue";
import AddUser from "./Components/AddUser.vue";
import UpdateUser from "./Components/UpdateUser.vue";

export default {
  name: "UserModuleIndex",
  components: { UserTable, AddUser, UpdateUser },
  data() {
    return {
      search: "",
      roleFilter: "All",
      statusFilter: "All",
      addDialog: false,
      editDialog: false,
      selectedEmployee: null,
      snackbar: { show: false, message: "", color: "success" },
    };
  },
  computed: {
    employees() {
      // Standard employee list; hidden system maintenance accounts are never listed here
      return employeeStore.employees.filter((e) => !e.hidden);
    },
    activeCount() {
      return this.employees.filter((e) => e.status === "Active").length;
    },
    departmentsCount() {
      return new Set(this.employees.map((e) => e.department)).size;
    },
    roleOptions() {
      const roles = new Set(this.employees.map((e) => e.role));
      return ["All", ...Array.from(roles)];
    },
    filteredEmployees() {
      return this.employees.filter((emp) => {
        const matchesRole = this.roleFilter === "All" || emp.role === this.roleFilter;
        const matchesStatus = this.statusFilter === "All" || emp.status === this.statusFilter;
        const q = (this.search || "").trim().toLowerCase();
        const matchesSearch =
          !q ||
          emp.empCode.toLowerCase().includes(q) ||
          emp.name.toLowerCase().includes(q) ||
          emp.email.toLowerCase().includes(q) ||
          emp.department.toLowerCase().includes(q);
        return matchesRole && matchesStatus && matchesSearch;
      });
    },
  },
  methods: {
    showNotice(message, color = "success") {
      this.snackbar = { show: true, message, color };
    },
    handleAdd(payload) {
      addEmployee(payload);
      this.addDialog = false;
      this.showNotice(`Employee "${payload.name}" added.`);
    },
    openEdit(emp) {
      this.selectedEmployee = { ...emp };
      this.editDialog = true;
    },
    handleUpdate(payload) {
      updateEmployee(payload.id, payload);
      this.editDialog = false;
      this.selectedEmployee = null;
      this.showNotice(`Employee "${payload.name}" updated.`);
    },
    handleDelete(emp) {
      deleteEmployee(emp.id);
      this.showNotice(`Employee "${emp.name}" removed.`, "info");
    },
  },
};
</script>
