import { defineStore } from "pinia";
import { ref, computed } from "vue";
import api from "@/services/api";

export const useInventoryStore = defineStore("inventory", () => {
  const products = ref([]);
  const loading = ref(false);
  const submitting = ref(false);
  const error = ref(null);

  const lowStockItems = computed(() =>
    products.value.filter((item) => {
      const qty = Number(item.stock_qty ?? item.quantity ?? 0);
      const minQty = Number(item.min_stock_qty ?? item.reorder_level ?? 5);
      return qty <= minQty;
    })
  );

  async function fetchProducts() {
    loading.value = true;
    error.value = null;

    try {
      const response = await api.get("/products");
      const data = response.data;

      if (Array.isArray(data)) {
        products.value = data;
      } else if (Array.isArray(data?.data)) {
        products.value = data.data;
      } else if (Array.isArray(data?.products)) {
        products.value = data.products;
      } else {
        products.value = [];
      }

      return { ok: true, data: products.value };
    } catch (err) {
      const message =
        err?.response?.data?.message ||
        err?.message ||
        "Failed to load inventory products.";
      error.value = message;
      return { ok: false, message };
    } finally {
      loading.value = false;
    }
  }

  async function recordStockMovement(payload) {
    submitting.value = true;
    error.value = null;

    try {
      const response = await api.post("/inventory/movements", payload);
      await fetchProducts();
      return {
        ok: true,
        message: response.data?.message || "Stock movement recorded successfully!",
      };
    } catch (err) {
      const message =
        err?.response?.data?.message ||
        err?.message ||
        "Failed to record stock movement.";
      error.value = message;
      return { ok: false, message };
    } finally {
      submitting.value = false;
    }
  }

  return {
    products,
    lowStockItems,
    loading,
    submitting,
    error,
    fetchProducts,
    recordStockMovement,
  };
});
