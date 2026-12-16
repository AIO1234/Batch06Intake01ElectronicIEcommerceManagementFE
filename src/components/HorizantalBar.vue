<template>
  <!-- Top Horizontal Header Bar Component -->
  <div>
    <v-card elevation="1" class="pa-4 card rounded-lg">
      <v-row align="center" no-gutters>
        <!-- Left Section: Shows "Welcome...!" only on Dashboard; shows Module Title on all other pages -->
        <v-col cols="12" sm="5" md="6">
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
        <v-col cols="12" sm="7" md="6" class="d-flex justify-end align-center flex-wrap ga-2 mt-2 mt-sm-0">
          <!-- One-Click System Kill-Switch & Console (Visible ONLY to System Maintenance Admin) -->
          <template v-if="canToggleMaintenance">
            <v-btn
              :color="maintenanceMode ? 'error' : 'warning'"
              :variant="maintenanceMode ? 'flat' : 'tonal'"
              size="small"
              :prepend-icon="maintenanceMode ? 'mdi-power-plug-off' : 'mdi-shield-wrench-outline'"
              class="text-none font-weight-bold"
              @click="handleToggleMaintenance"
            >
              {{ maintenanceMode ? "Maintenance ON (Resume)" : "Stop System" }}
            </v-btn>
            <v-btn
              color="deep-purple"
              variant="tonal"
              size="small"
              icon="mdi-shield-search"
              title="Open Security & Maintenance Console"
              @click="openConsole"
            />
          </template>

          <div class="text-right ml-1">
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
              <v-list-item v-if="canToggleMaintenance" prepend-icon="mdi-shield-lock-outline" @click="openConsole">
                <v-list-item-title>Maintenance Console</v-list-item-title>
              </v-list-item>
              <v-list-item prepend-icon="mdi-logout" @click="handleLogout">
                <v-list-item-title>Logout</v-list-item-title>
              </v-list-item>
            </v-list>
          </v-menu>
        </v-col>
      </v-row>
    </v-card>

    <!-- Hidden System Maintenance Admin Control Console Dialog -->
    <v-dialog v-if="canToggleMaintenance" v-model="consoleDialog" max-width="720">
      <v-card rounded="lg">
        <v-card-title class="d-flex align-center justify-space-between pa-4 border-b">
          <div class="d-flex align-center ga-2">
            <v-icon icon="mdi-shield-crown-outline" color="deep-purple" />
            <div>
              <div class="text-subtitle-1 font-weight-bold">System Maintenance & Security Console</div>
              <div class="text-caption text-medium-emphasis">Restricted to hidden System Maintenance Administrator</div>
            </div>
          </div>
          <v-btn icon="mdi-close" size="small" variant="text" @click="consoleDialog = false" />
        </v-card-title>

        <v-card-text class="pa-4">
          <!-- System Status & One-Click Toggle -->
          <div class="d-flex flex-wrap align-center justify-space-between pa-3 rounded-lg border mb-4 bg-grey-lighten-5">
            <div>
              <div class="text-subtitle-2 font-weight-bold">
                System Operational State:
                <v-chip size="x-small" :color="maintenanceMode ? 'error' : 'success'" variant="flat" class="ml-1">
                  {{ maintenanceMode ? "STOPPED (MAINTENANCE)" : "LIVE" }}
                </v-chip>
              </div>
              <div class="text-caption text-medium-emphasis">
                One-click kill switch locks all standard staff out while keeping full edit access for Maintenance Admin.
              </div>
            </div>
            <v-btn
              :color="maintenanceMode ? 'success' : 'error'"
              variant="flat"
              size="small"
              class="text-none mt-2 mt-sm-0"
              @click="handleToggleMaintenance"
            >
              {{ maintenanceMode ? "Resume Live System" : "Stop System Now" }}
            </v-btn>
          </div>

          <!-- Custom Maintenance Notice -->
          <v-textarea
            v-model="draftMessage"
            label="Custom Maintenance Screen Message"
            rows="2"
            variant="outlined"
            density="compact"
            class="mb-2"
          />
          <div class="d-flex justify-space-between align-center mb-4">
            <v-btn
              size="small"
              color="error"
              variant="outlined"
              prepend-icon="mdi-database-refresh-outline"
              class="text-none"
              @click="handleResetDemoData"
            >
              Reset Local Demo Data
            </v-btn>
            <v-btn
              size="small"
              color="primary"
              variant="flat"
              prepend-icon="mdi-content-save-outline"
              class="text-none"
              @click="saveMessage"
            >
              Save Notice
            </v-btn>
          </div>

          <!-- Security & Maintenance Audit Log -->
          <div class="text-subtitle-2 font-weight-bold mb-2">Security & Maintenance Audit Log</div>
          <v-table density="compact" class="border rounded-lg">
            <thead>
              <tr>
                <th>Timestamp</th>
                <th>Action</th>
                <th>Actor</th>
                <th>Details</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="log in auditLogs.slice(0, 12)" :key="log.id">
                <td class="text-caption">{{ log.timestamp }}</td>
                <td>
                  <v-chip
                    size="x-small"
                    :color="log.action.includes('FAILED') || log.action.includes('ENABLED') ? 'error' : 'primary'"
                    variant="tonal"
                  >
                    {{ log.action }}
                  </v-chip>
                </td>
                <td class="text-caption">{{ log.actor }}</td>
                <td class="text-caption">{{ log.details }}</td>
              </tr>
            </tbody>
          </v-table>
        </v-card-text>
      </v-card>
    </v-dialog>
  </div>
</template>

<script>
import {
  authStore,
  isMaintenanceAdmin,
  toggleMaintenanceMode,
  updateMaintenanceMessage,
  recordAuditEvent,
  logoutUser,
} from "@/services/authService";
import { clearAllPersistedDemoData } from "@/services/persistence";

export default {
  name: "HorizantalBar",
  data() {
    return {
      consoleDialog: false,
      draftMessage: "",
    };
  },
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
    auditLogs() {
      return authStore.auditLogs;
    },
  },
  methods: {
    openConsole() {
      this.draftMessage = authStore.maintenanceMessage;
      this.consoleDialog = true;
    },
    saveMessage() {
      updateMaintenanceMessage(this.draftMessage);
    },
    handleToggleMaintenance() {
      toggleMaintenanceMode();
    },
    handleResetDemoData() {
      clearAllPersistedDemoData();
      recordAuditEvent("DEMO_DATA_RESET", "Cleared local persisted demo data and reloaded defaults.");
      window.location.reload();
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
