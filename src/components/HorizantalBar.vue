<template>
  <!-- Top Horizontal Header Bar Component -->
  <v-card elevation="1" class="pa-4 card rounded-lg">
    <v-row align="center" no-gutters>
      <!-- Left Section: Shows "Welcome...!" only on Dashboard; shows Module Title on all other pages -->
      <v-col cols="12" sm="6" md="7">
        <h2
          v-if="$route.path === '/admin/dashboard'"
          class="welcome-header-title mb-0"
        >
          Welcome...!
        </h2>
        <span v-else class="text-subtitle-1 font-weight-semibold text-grey-darken-3">
          {{ $route.meta.pageTitle || "CARTEL Inventory Management" }}
        </span>
      </v-col>

      <!-- Right Section: Maintenance Mode Toggle (Maintenance Admin Only) + Logged-in User Profile & Logout -->
      <v-col cols="12" sm="6" md="5" class="d-flex justify-end align-center flex-wrap ga-3 mt-2 mt-sm-0">
        <!-- One-Click System Kill-Switch / Maintenance Toggle (Visible ONLY to System Maintenance Admin) -->
        <v-btn
          v-if="canToggleMaintenance"
          :color="maintenanceMode ? 'error' : 'warning'"
          :variant="maintenanceMode ? 'flat' : 'tonal'"
          size="small"
          :prepend-icon="maintenanceMode ? 'mdi-power-plug-off' : 'mdi-shield-wrench-outline'"
          class="text-none font-weight-bold"
          @click="handleToggleMaintenance"
        >
          {{ maintenanceMode ? "Maintenance ON (Click to Resume)" : "Stop System (Maintenance)" }}
        </v-btn>

        <div class="text-right">
          <span class="font-weight-bold">{{ currentUserName }}</span>
          <br />
          <span class="role_text text-caption text-grey-darken-1">{{ currentUserRole }}</span>
        </div>

        <v-menu>
          <template v-slot:activator="{ props }">
            <v-btn
              :icon="canToggleMaintenance ? 'mdi-shield-crown-outline' : 'mdi-account'"
              :color="canToggleMaintenance ? 'deep-purple' : 'primary'"
              variant="tonal"
              v-bind="props"
            ></v-btn>
          </template>
          <v-list density="compact">
            <v-list-item prepend-icon="mdi-view-dashboard-outline" @click="$router.push('/admin/dashboard')">
              <v-list-item-title>Dashboard</v-list-item-title>
            </v-list-item>
            <v-list-item prepend-icon="mdi-logout" @click="handleLogout">
              <v-list-item-title>Logout</v-list-item-title>
            </v-list-item>
          </v-list>
        </v-menu>
      </v-col>
    </v-row>
  </v-card>
</template>

<script>
import {
  authStore,
  isMaintenanceAdmin,
  toggleMaintenanceMode,
  logoutUser,
} from "@/services/authService";

export default {
  name: "HorizantalBar",
  computed: {
    currentUserName() {
      return authStore.user ? authStore.user.name : "Guest User";
    },
    currentUserRole() {
      if (!authStore.user) return "Guest";
      if (authStore.user.role === "SYSTEM_MAINTENANCE") return "Maintenance Admin";
      return authStore.user.role;
    },
    canToggleMaintenance() {
      return isMaintenanceAdmin();
    },
    maintenanceMode() {
      return authStore.maintenanceMode;
    },
  },
  methods: {
    handleToggleMaintenance() {
      toggleMaintenanceMode();
    },
    handleLogout() {
      logoutUser();
      this.$router.push("/login");
    },
  },
};
</script>

<style scoped>
.welcome-header-title {
  color: #1d63dc;
  font-family: "Inter", "Urbanist", sans-serif;
  font-size: 28px;
  font-weight: 700;
}
</style>
