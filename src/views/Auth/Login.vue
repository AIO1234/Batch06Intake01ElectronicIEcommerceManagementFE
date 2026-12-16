<template>
  <v-container fluid class="login-shell pa-0 fill-height">
    <v-row no-gutters class="fill-height">
      <!-- Left Brand Panel -->
      <v-col cols="12" md="6" class="brand-panel d-none d-md-flex flex-column justify-space-between pa-10">
        <div>
          <img
            :src="logoDark"
            alt="CARTEL Logo"
            style="height: 44px; max-width: 220px; width: auto; object-fit: contain; display: block;"
          />
        </div>

        <div>
          <h1 class="text-h4 font-weight-bold text-white mb-3">
            Internal Business Management System
          </h1>
          <p class="text-body-1 text-blue-lighten-4" style="max-width: 440px;">
            Unified electronics retail operations covering Inventory, GRN, Purchase Orders,
            Customer Fulfillment, Invoices & Payments, and Real-Time Reporting.
          </p>
        </div>

        <div class="text-caption text-blue-lighten-3">
          © 2026 CARTEL Electronics • Secure Staff Portal
        </div>
      </v-col>

      <!-- Right Login Card -->
      <v-col cols="12" md="6" class="d-flex align-center justify-center pa-6 bg-grey-lighten-4">
        <v-card elevation="2" rounded="xl" max-width="440" width="100%" class="pa-6 pa-sm-8">
          <div class="d-flex d-md-none justify-center mb-4">
            <img
              :src="logoLight"
              alt="CARTEL Logo"
              style="height: 36px; max-width: 190px; width: auto; object-fit: contain;"
            />
          </div>

          <div class="text-h5 font-weight-bold mb-1">Sign in to CARTEL</div>
          <div class="text-body-2 text-medium-emphasis mb-6">
            Enter your authorized staff credentials to continue
          </div>

          <v-alert
            v-if="maintenanceMode"
            type="warning"
            variant="tonal"
            density="compact"
            class="mb-4"
            icon="mdi-shield-alert-outline"
          >
            System Maintenance Mode is currently active. Only authorized maintenance personnel can access the console.
          </v-alert>

          <v-alert v-if="errorMessage" type="error" variant="tonal" density="compact" class="mb-4">
            {{ errorMessage }}
          </v-alert>

          <v-form ref="form" @submit.prevent="handleLogin">
            <v-text-field
              v-model="email"
              label="Work Email"
              type="email"
              variant="outlined"
              density="comfortable"
              prepend-inner-icon="mdi-email-outline"
              :rules="[rules.required]"
              class="mb-3"
            />

            <v-text-field
              v-model="password"
              label="Password"
              :type="showPassword ? 'text' : 'password'"
              variant="outlined"
              density="comfortable"
              prepend-inner-icon="mdi-lock-outline"
              :append-inner-icon="showPassword ? 'mdi-eye-off' : 'mdi-eye'"
              :rules="[rules.required]"
              class="mb-4"
              @click:append-inner="showPassword = !showPassword"
            />

            <v-btn
              type="submit"
              color="primary"
              size="large"
              block
              variant="flat"
              class="font-weight-bold text-none"
            >
              Sign In
            </v-btn>
          </v-form>

          <!-- Standard Staff Demo Quick-Fill (Hidden Maintenance account is never exposed here) -->
          <v-divider class="my-5" />
          <div class="text-caption text-medium-emphasis mb-2">Quick Demo Access:</div>
          <div class="d-flex ga-2">
            <v-btn size="small" variant="tonal" color="primary" class="flex-grow-1 text-none" @click="fillDemo('admin@cartel.lk')">
              Admin Demo
            </v-btn>
            <v-btn size="small" variant="tonal" color="secondary" class="flex-grow-1 text-none" @click="fillDemo('staff@cartel.lk')">
              Staff Demo
            </v-btn>
          </div>
        </v-card>
      </v-col>
    </v-row>
  </v-container>
</template>

<script>
import logoDark from "@/assets/images/cartel-logo-dark.png";
import logoLight from "@/assets/images/cartel-logo-light.png";
import { authStore, loginWithCredentials } from "@/services/authService";

export default {
  name: "LoginView",
  data() {
    return {
      logoDark,
      logoLight,
      email: "",
      password: "",
      showPassword: false,
      errorMessage: "",
      rules: {
        required: (v) => !!(v && String(v).trim()) || "This field is required",
      },
    };
  },
  computed: {
    maintenanceMode() {
      return authStore.maintenanceMode;
    },
  },
  methods: {
    fillDemo(demoEmail) {
      this.email = demoEmail;
      this.password = "password123";
      this.errorMessage = "";
    },
    async handleLogin() {
      const { valid } = await this.$refs.form.validate();
      if (!valid) return;
      const res = loginWithCredentials(this.email, this.password);
      if (!res.ok) {
        this.errorMessage = res.error;
        return;
      }
      this.errorMessage = "";
      this.$router.push("/admin/dashboard");
    },
  },
};
</script>

<style scoped>
.login-shell {
  min-height: 100vh;
}
.brand-panel {
  background: linear-gradient(155deg, #0b1528 0%, #152b57 55%, #1d63dc 100%);
}
</style>
