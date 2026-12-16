<template>
  <div class="maintenance-overlay">
    <v-card elevation="4" rounded="xl" max-width="520" width="100%" class="pa-8 text-center">
      <div class="d-flex justify-center mb-4">
        <img
          :src="logoLight"
          alt="CARTEL Logo"
          style="height: 36px; max-width: 190px; width: auto; object-fit: contain;"
        />
      </div>

      <v-avatar color="warning" variant="tonal" size="64" class="mb-4">
        <v-icon icon="mdi-shield-lock-outline" size="34" />
      </v-avatar>

      <h2 class="text-h5 font-weight-bold mb-2">System Under Maintenance</h2>
      <p class="text-body-2 text-medium-emphasis mb-6">
        {{ message }}
      </p>

      <v-btn
        color="primary"
        variant="flat"
        prepend-icon="mdi-login"
        class="text-none"
        @click="goToLogin"
      >
        Switch Account / Sign In
      </v-btn>
    </v-card>
  </div>
</template>

<script>
import logoLight from "@/assets/images/cartel-logo-light.png";
import { authStore, logoutUser } from "@/services/authService";

export default {
  name: "MaintenanceOverlay",
  data() {
    return {
      logoLight,
    };
  },
  computed: {
    message() {
      return authStore.maintenanceMessage;
    },
  },
  methods: {
    goToLogin() {
      logoutUser();
      this.$router.push("/login");
    },
  },
};
</script>

<style scoped>
.maintenance-overlay {
  position: fixed;
  inset: 0;
  z-index: 9999;
  background: rgba(15, 23, 42, 0.92);
  backdrop-filter: blur(6px);
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 24px;
}
</style>
