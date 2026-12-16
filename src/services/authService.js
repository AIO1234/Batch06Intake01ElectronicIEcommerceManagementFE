import { reactive } from "vue";

const AUTH_STORAGE_KEY = "cartel_auth_user";
const MAINT_STORAGE_KEY = "cartel_maintenance_mode";
const MAINT_MSG_KEY = "cartel_maintenance_message";
const AUDIT_LOG_KEY = "cartel_security_audit_logs";

const DEFAULT_MAINT_MESSAGE =
  "CARTEL Management System is currently undergoing scheduled maintenance by the System Maintenance Administrator. Please check back shortly.";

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

function loadSavedJSON(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    if (raw) return JSON.parse(raw);
  } catch (e) {
    // Ignore storage read errors
  }
  return fallback;
}

function loadMaintenanceState() {
  try {
    return localStorage.getItem(MAINT_STORAGE_KEY) === "true";
  } catch (e) {
    return false;
  }
}

function loadMaintenanceMessage() {
  try {
    return localStorage.getItem(MAINT_MSG_KEY) || DEFAULT_MAINT_MESSAGE;
  } catch (e) {
    return DEFAULT_MAINT_MESSAGE;
  }
}

function formatNow() {
  return new Date().toISOString().replace("T", " ").slice(0, 19);
}

export const authStore = reactive({
  user: loadSavedJSON(AUTH_STORAGE_KEY, {
    id: "usr-admin",
    name: "Dinitha Navanith",
    email: "admin@cartel.lk",
    role: "Admin",
    department: "Operations",
    hidden: false,
    canToggleMaintenance: false,
  }),
  isAuthenticated: true,
  maintenanceMode: loadMaintenanceState(),
  maintenanceMessage: loadMaintenanceMessage(),
  auditLogs: loadSavedJSON(AUDIT_LOG_KEY, [
    {
      id: 1,
      timestamp: formatNow(),
      actor: "system",
      action: "SYSTEM_READY",
      details: "CARTEL frontend initialized with active session.",
    },
  ]),
});

export function recordAuditEvent(action, details, actorEmail) {
  const actor = actorEmail || (authStore.user ? authStore.user.email : "anonymous");
  authStore.auditLogs.unshift({
    id: Date.now(),
    timestamp: formatNow(),
    actor,
    action,
    details,
  });
  if (authStore.auditLogs.length > 50) {
    authStore.auditLogs.splice(50);
  }
  try {
    localStorage.setItem(AUDIT_LOG_KEY, JSON.stringify(authStore.auditLogs));
  } catch (e) {
    // Ignore storage errors
  }
}

export function loginWithCredentials(email, password) {
  const normalizedEmail = String(email || "").trim().toLowerCase();
  const match = ACCOUNTS.find(
    (acc) => acc.email.toLowerCase() === normalizedEmail && acc.password === password
  );
  if (!match) {
    recordAuditEvent("LOGIN_FAILED", `Failed sign-in attempt for ${normalizedEmail}`, normalizedEmail);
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
  recordAuditEvent("LOGIN_SUCCESS", `Signed in as ${safeUser.role}`, safeUser.email);
  return { ok: true, user: safeUser };
}

export function logoutUser() {
  const prevEmail = authStore.user ? authStore.user.email : "unknown";
  recordAuditEvent("LOGOUT", "User signed out", prevEmail);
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
  recordAuditEvent(
    authStore.maintenanceMode ? "MAINTENANCE_ENABLED" : "MAINTENANCE_DISABLED",
    authStore.maintenanceMode
      ? "System locked for regular users via one-click Maintenance Mode."
      : "System resumed to live operational mode."
  );
  return authStore.maintenanceMode;
}

export function updateMaintenanceMessage(msg) {
  if (!isMaintenanceAdmin()) return;
  authStore.maintenanceMessage = String(msg || "").trim() || DEFAULT_MAINT_MESSAGE;
  try {
    localStorage.setItem(MAINT_MSG_KEY, authStore.maintenanceMessage);
  } catch (e) {
    // Ignore storage errors
  }
  recordAuditEvent("MAINTENANCE_MESSAGE_UPDATED", "Updated custom maintenance screen notice.");
}
