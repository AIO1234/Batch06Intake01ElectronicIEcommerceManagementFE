<template>
  <!-- Main Admin Layout: Displays the left CARTEL Sidebar, top Horizontal Header Bar, and dynamic Router View -->
  <!-- Note: Root <v-app> is mounted in App.vue; avoiding nested <v-app> prevents Vuetify drawer/dialog z-index bugs -->
  <div class="cartel-layout-root">
    <!-- Full-screen Maintenance Lock Overlay for non-maintenance users -->
    <MaintenanceOverlay v-if="isBlockedByMaintenance" />

    <!-- Left Navigation Sidebar Component -->
    <SideBar />

    <!-- Main Right-Side Content Area -->
    <v-main class="cartel-main-layout">
      <!-- Active Maintenance Banner visible to System Maintenance Admin while operating -->
      <v-alert
        v-if="maintenanceMode && isMaintAdmin"
        type="error"
        variant="flat"
        density="compact"
        rounded="0"
        icon="mdi-shield-alert-outline"
        class="text-caption font-weight-bold"
      >
        MAINTENANCE MODE ACTIVE — Regular staff access is paused. You have unrestricted full edit access.
      </v-alert>

      <div class="horizantal_paddings pt-4 horizantal px-6">
        <!-- Top Header Bar (Shows "Welcome...!" on Dashboard, and Page Title on other modules) -->
        <HorizantlBar />

        <div class="mt-6"></div>

        <!-- Module Page Heading (Hidden on Dashboard so "Welcome...!" is not duplicated) -->
        <h2 v-if="$route.path !== '/admin/dashboard'" class="page-heading">
          {{ $route.meta.pageTitle }}
        </h2>

        <!-- Dynamic Child Route Content -->
        <div class="content mt-4">
          <router-view />
        </div>
      </div>
    </v-main>
  </div>
</template>

<script>
import SideBar from "@/components/SideBar.vue";
import HorizantlBar from "@/components/HorizantalBar.vue";
import MaintenanceOverlay from "@/components/MaintenanceOverlay.vue";
import { authStore, isMaintenanceAdmin } from "@/services/authService";

export default {
  name: "DefaultLayout",
  components: {
    SideBar,
    HorizantlBar,
    MaintenanceOverlay,
  },
  computed: {
    maintenanceMode() {
      return authStore.maintenanceMode;
    },
    isMaintAdmin() {
      return isMaintenanceAdmin();
    },
    isBlockedByMaintenance() {
      return this.maintenanceMode && !this.isMaintAdmin;
    },
  },
};
</script>

<style lang="scss" scoped>
.cartel-main-layout {
  background-color: #f4f5f7;
  min-height: 100vh;
}
.page-heading {
  font-family: "Inter", "Urbanist", sans-serif;
  font-weight: 700;
  color: #111827;
}
</style>
