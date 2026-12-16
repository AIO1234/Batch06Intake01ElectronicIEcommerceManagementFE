import { watch } from "vue";

// Lightweight zero-dependency localStorage persistence for Vue 3 reactive stores.
// Ensures all frontend CRUD changes survive browser refreshes until Laravel API is connected.
export function enablePersistence(storageKey, storeObj) {
  try {
    const saved = localStorage.getItem(storageKey);
    if (saved) {
      const parsed = JSON.parse(saved);
      if (parsed && typeof parsed === "object") {
        Object.keys(parsed).forEach((key) => {
          if (key in storeObj) {
            storeObj[key] = parsed[key];
          }
        });
      }
    }
  } catch (e) {
    // Ignore corrupted storage payloads and fall back to default seed data
  }

  watch(
    () => storeObj,
    (val) => {
      try {
        localStorage.setItem(storageKey, JSON.stringify(val));
      } catch (e) {
        // Ignore quota exceeded errors
      }
    },
    { deep: true }
  );
}

export function clearAllPersistedDemoData() {
  const keys = [
    "cartel_store_customers",
    "cartel_store_suppliers",
    "cartel_store_orders",
    "cartel_store_catalog",
    "cartel_store_inventory",
    "cartel_store_promotions",
    "cartel_store_employees",
  ];
  keys.forEach((k) => {
    try {
      localStorage.removeItem(k);
    } catch (e) {
      // Ignore storage errors
    }
  });
}
