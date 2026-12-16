import { reactive } from "vue";
import { enablePersistence } from "./persistence";

// Shared reactive store for Categories, Subcategories, and Products/SKUs (SRS FR-03 & FR-04)
export const catalogStore = reactive({
  categories: [
    {
      id: 1,
      code: "CAT-001",
      name: "Computers & Laptops",
      parentId: null,
      description: "Business laptops, ultrabooks, and desktop workstations.",
      status: "Active",
    },
    {
      id: 2,
      code: "CAT-002",
      name: "Gaming & Pro Laptops",
      parentId: 1,
      description: "High-performance laptops for developers, creators, and gamers.",
      status: "Active",
    },
    {
      id: 3,
      code: "CAT-003",
      name: "Mobile & Audio",
      parentId: null,
      description: "Flagship smartphones, ANC headphones, and wireless earbuds.",
      status: "Active",
    },
    {
      id: 4,
      code: "CAT-004",
      name: "Wireless Headphones",
      parentId: 3,
      description: "Over-ear and in-ear active noise cancelling audio devices.",
      status: "Active",
    },
    {
      id: 5,
      code: "CAT-005",
      name: "Peripherals & Displays",
      parentId: null,
      description: "4K monitors, mechanical keyboards, mice, and docking stations.",
      status: "Active",
    },
    {
      id: 6,
      code: "CAT-006",
      name: "Storage & Components",
      parentId: null,
      description: "NVMe SSDs, DDR5 RAM kits, power supplies, and GPUs.",
      status: "Active",
    },
    {
      id: 7,
      code: "CAT-007",
      name: "Power & Chargers",
      parentId: 5,
      description: "GaN fast chargers, power banks, and braided USB-C cables.",
      status: "Active",
    },
  ],

  products: [
    {
      id: 1,
      sku: "SKU-LAP-001",
      name: "MacBook Pro 14 M3",
      brand: "Apple",
      categoryId: 1,
      subcategoryId: 2,
      costPrice: 420000,
      sellingPrice: 485000,
      stockQty: 14,
      minStockLevel: 5,
      warranty: "1 Year Official",
      status: "Active",
    },
    {
      id: 2,
      sku: "SKU-LAP-002",
      name: "Dell XPS 15 OLED",
      brand: "Dell",
      categoryId: 1,
      subcategoryId: 2,
      costPrice: 365000,
      sellingPrice: 425000,
      stockQty: 6,
      minStockLevel: 5,
      warranty: "2 Years Official",
      status: "Active",
    },
    {
      id: 3,
      sku: "SKU-PHN-003",
      name: "Samsung Galaxy S24 Ultra",
      brand: "Samsung",
      categoryId: 3,
      subcategoryId: null,
      costPrice: 310000,
      sellingPrice: 355000,
      stockQty: 18,
      minStockLevel: 6,
      warranty: "1 Year TRCSL",
      status: "Active",
    },
    {
      id: 4,
      sku: "SKU-AUD-001",
      name: "Sony WH-1000XM5 Headphones",
      brand: "Sony",
      categoryId: 3,
      subcategoryId: 4,
      costPrice: 78000,
      sellingPrice: 92000,
      stockQty: 22,
      minStockLevel: 8,
      warranty: "1 Year Official",
      status: "Active",
    },
    {
      id: 5,
      sku: "SKU-MON-004",
      name: "LG UltraGear 27 4K Monitor",
      brand: "LG",
      categoryId: 5,
      subcategoryId: null,
      costPrice: 125000,
      sellingPrice: 148000,
      stockQty: 4,
      minStockLevel: 5,
      warranty: "3 Years Official",
      status: "Active",
    },
    {
      id: 6,
      sku: "SKU-KEY-002",
      name: "Logitech MX Mechanical Keyboard",
      brand: "Logitech",
      categoryId: 5,
      subcategoryId: null,
      costPrice: 38000,
      sellingPrice: 46500,
      stockQty: 19,
      minStockLevel: 6,
      warranty: "1 Year Official",
      status: "Active",
    },
    {
      id: 7,
      sku: "SKU-SSD-001",
      name: "Samsung 990 PRO 2TB NVMe",
      brand: "Samsung",
      categoryId: 6,
      subcategoryId: null,
      costPrice: 42000,
      sellingPrice: 54000,
      stockQty: 32,
      minStockLevel: 10,
      warranty: "5 Years Official",
      status: "Active",
    },
    {
      id: 8,
      sku: "SKU-ACC-009",
      name: "Anker 100W GaN USB-C Charger",
      brand: "Anker",
      categoryId: 5,
      subcategoryId: 7,
      costPrice: 14500,
      sellingPrice: 19500,
      stockQty: 0,
      minStockLevel: 10,
      warranty: "18 Months",
      status: "Out of Stock",
    },
  ],
});

export function getCategoryName(categoryId) {
  if (!categoryId) return "—";
  const found = catalogStore.categories.find((c) => c.id === categoryId);
  return found ? found.name : "—";
}

export function getProductCountForCategory(categoryId) {
  return catalogStore.products.filter(
    (p) => p.categoryId === categoryId || p.subcategoryId === categoryId
  ).length;
}

export function addCategory(payload) {
  const nextId = catalogStore.categories.length
    ? Math.max(...catalogStore.categories.map((c) => c.id)) + 1
    : 1;
  const code = `CAT-${String(nextId).padStart(3, "0")}`;
  catalogStore.categories.unshift({
    id: nextId,
    code,
    name: payload.name,
    parentId: payload.parentId || null,
    description: payload.description || "",
    status: payload.status || "Active",
  });
}

export function updateCategory(id, payload) {
  const idx = catalogStore.categories.findIndex((c) => c.id === id);
  if (idx !== -1) {
    catalogStore.categories[idx] = {
      ...catalogStore.categories[idx],
      ...payload,
      parentId: payload.parentId === id ? null : payload.parentId || null,
    };
  }
}

// SRS FR-03.6: Prevent deleting categories referenced by products or child subcategories
export function deleteCategory(id) {
  const linkedProducts = getProductCountForCategory(id);
  const childSubcategories = catalogStore.categories.filter((c) => c.parentId === id).length;
  if (linkedProducts > 0 || childSubcategories > 0) {
    return {
      ok: false,
      reason: `Cannot delete category because it has ${linkedProducts} assigned product(s) and ${childSubcategories} subcategory(ies). Reassign them or set status to Inactive instead.`,
    };
  }
  const idx = catalogStore.categories.findIndex((c) => c.id === id);
  if (idx !== -1) {
    catalogStore.categories.splice(idx, 1);
  }
  return { ok: true };
}

export function addProduct(payload) {
  const nextId = catalogStore.products.length
    ? Math.max(...catalogStore.products.map((p) => p.id)) + 1
    : 1;
  catalogStore.products.unshift({
    id: nextId,
    sku: payload.sku,
    name: payload.name,
    brand: payload.brand,
    categoryId: payload.categoryId,
    subcategoryId: payload.subcategoryId || null,
    costPrice: Number(payload.costPrice || 0),
    sellingPrice: Number(payload.sellingPrice || 0),
    stockQty: Number(payload.stockQty || 0),
    minStockLevel: Number(payload.minStockLevel || 5),
    warranty: payload.warranty || "1 Year Official",
    status: payload.status || "Active",
  });
}

export function updateProduct(id, payload) {
  const idx = catalogStore.products.findIndex((p) => p.id === id);
  if (idx !== -1) {
    catalogStore.products[idx] = {
      ...catalogStore.products[idx],
      ...payload,
      costPrice: Number(payload.costPrice || 0),
      sellingPrice: Number(payload.sellingPrice || 0),
      stockQty: Number(payload.stockQty || 0),
      minStockLevel: Number(payload.minStockLevel || 5),
    };
  }
}

export function deleteProduct(id) {
  const idx = catalogStore.products.findIndex((p) => p.id === id);
  if (idx !== -1) {
    catalogStore.products.splice(idx, 1);
  }
}

enablePersistence("cartel_store_catalog", catalogStore);
