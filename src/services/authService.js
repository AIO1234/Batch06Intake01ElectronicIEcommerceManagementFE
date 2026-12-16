import { reactive } from "vue";

const AUTH_STORAGE_KEY = "cartel_auth_user";
const MAINT_STORAGE_KEY = "cartel_maintenance_mode";

// Frontend authentication accounts (to be backed by Laravel Sanctum API in backend phase).
// The SYSTEM_MAINTENANCE account is hidden from standard employee listings and grants
// unrestricted edit access plus one-click Maintenance Mode control.
const ACCOUNTS = [
  {
    id: "usr-admin",
    name: "Dinitha Navanith",
    email: "admin@cartel.lk",
    password: "password123",
    role: "Admin",
    department: "Operations",
    hidden: false,
    canToggleMaintenance: false,
  },
  {
    id: "usr-staff",
    name: "CARTEL Staff",
    email: "staff@cartel.lk",
    password: "password123",
    role: "Staff",
    department: "Store & Fulfillment",
    hidden: false,
    canToggleMaintenance: false,
  },
  {
    id: "sys-maint-00",
    name: "System Maintenance",
    email: "sys.maint@cartel.lk",
    password: "CartelMaint@2026",
    role: "SYSTEM_MAINTENANCE",
    department: "Security & Infrastructure",
    hidden: true,
    canToggleMaintenance: true,
  },
];

function loadSavedUser() {
  try {
    const raw = localStorage.getItem(AUTH_STORAGE_KEY);
    if (raw) return JSON.parse(raw);
  } catch (e) {
    // Ignore storage read errors
  }
  return null;
}

function loadMaintenanceState() {
  try {
    return localStorage.getItem(MAINT_STORAGE_KEY) === "true";
  } catch (e) {
    return false;
  }
}

export const authStore = reactive({
  user: loadSavedUser() || {
    id: "usr-admin",
    name: "Dinitha Navanith",
    email: "admin@cartel.lk",
    role: "Admin",
    department: "Operations",
    hidden: false,
    canToggleMaintenance: false,
  },
  isAuthenticated: true,
  maintenanceMode: loadMaintenanceState(),
  maintenanceMessage:
    "CARTEL Management System is currently undergoing scheduled maintenance by the System Maintenance Administrator. Please check back shortly.",
});

export function loginWithCredentials(email, password) {
  const normalizedEmail = String(email || "").trim().toLowerCase();
  const match = ACCOUNTS.find(
    (acc) => acc.email.toLowerCase() === normalizedEmail && acc.password === password
  );
  if (!match) {
    return { ok: false, error: "Invalid email or password. Please try again." };
  }
  const safeUser = {
    id: match.id,
    name: match.name,
    email: match.email,
    role: match.role,
    department: match.department,
    hidden: match.hidden,
    canToggleMaintenance: match.canToggleMaintenance,
  };
  authStore.user = safeUser;
  authStore.isAuthenticated = true;
  try {
    localStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(safeUser));
  } catch (e) {
    // Ignore storage errors
  }
  return { ok: true, user: safeUser };
}

export function logoutUser() {
  authStore.user = null;
  authStore.isAuthenticated = false;
  try {
    localStorage.removeItem(AUTH_STORAGE_KEY);
  } catch (e) {
    // Ignore storage errors
  }
}

export function isMaintenanceAdmin() {
  return Boolean(
    authStore.user &&
      (authStore.user.role === "SYSTEM_MAINTENANCE" || authStore.user.canToggleMaintenance)
  );
}

export function toggleMaintenanceMode() {
  if (!isMaintenanceAdmin()) return false;
  authStore.maintenanceMode = !authStore.maintenanceMode;
  try {
    localStorage.setItem(MAINT_STORAGE_KEY, String(authStore.maintenanceMode));
  } catch (e) {
    // Ignore storage errors
  }
  return authStore.maintenanceMode;
}
