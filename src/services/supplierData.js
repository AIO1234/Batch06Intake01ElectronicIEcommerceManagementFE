import { reactive } from "vue";
import { enablePersistence } from "./persistence";

// Shared reactive store for Supplier and Purchase Order Management (FR-07 & FR-08)
// Allows Purchase Orders to stay synced with Suppliers and remain available to the Inventory/GRN team
export const supplierStore = reactive({
  suppliers: [
    {
      id: 1,
      supplierCode: "SUP-001",
      name: "TechSource Global Ltd.",
      contactPerson: "Ruwan Bandara",
      email: "orders@techsourceglobal.lk",
      phone: "+94 11 245 8890",
      address: "42 Galle Road, Colombo 03",
      category: "Laptops & Computing",
      paymentTerms: "Net 30",
      status: "Active",
      createdAt: "2026-01-10",
    },
    {
      id: 2,
      supplierCode: "SUP-002",
      name: "Apex Micro Electronics",
      contactPerson: "Nimali Perera",
      email: "sales@apexmicro.lk",
      phone: "+94 11 278 4412",
      address: "118 Duplication Road, Colombo 04",
      category: "Mobile & Audio",
      paymentTerms: "Net 15",
      status: "Active",
      createdAt: "2026-01-18",
    },
    {
      id: 3,
      supplierCode: "SUP-003",
      name: "Lanka Digital Distributors",
      contactPerson: "Suresh Fernando",
      email: "procurement@lankadigital.com",
      phone: "+94 11 269 3321",
      address: "15 Baseline Road, Colombo 09",
      category: "Peripherals & Displays",
      paymentTerms: "Net 30",
      status: "Active",
      createdAt: "2026-02-04",
    },
    {
      id: 4,
      supplierCode: "SUP-004",
      name: "Vertex Components Pvt Ltd.",
      contactPerson: "Kasun Jayasinghe",
      email: "supply@vertexcomponents.lk",
      phone: "+94 81 222 7765",
      address: "88 Peradeniya Road, Kandy",
      category: "PC Components & Storage",
      paymentTerms: "Net 45",
      status: "Active",
      createdAt: "2026-02-19",
    },
    {
      id: 5,
      supplierCode: "SUP-005",
      name: "Horizon Cable & Accessories",
      contactPerson: "Dilani Silva",
      email: "info@horizoncables.lk",
      phone: "+94 11 255 1098",
      address: "29 Union Place, Colombo 02",
      category: "Accessories & Power",
      paymentTerms: "COD",
      status: "Inactive",
      createdAt: "2026-03-01",
    },
  ],

  purchaseOrders: [
    {
      id: 1,
      poNumber: "PO-2026-001",
      supplierId: 1,
      supplierName: "TechSource Global Ltd.",
      orderDate: "2026-12-01",
      expectedDate: "2026-12-10",
      status: "Approved",
      availableForInventory: true,
      notes: "Priority restock for Q4 laptop demand.",
      items: [
        { sku: "SKU-LAP-001", productName: "MacBook Pro 14 M3", quantity: 10, unitCost: 420000 },
        { sku: "SKU-LAP-002", productName: "Dell XPS 15 OLED", quantity: 8, unitCost: 365000 },
      ],
    },
    {
      id: 2,
      poNumber: "PO-2026-002",
      supplierId: 2,
      supplierName: "Apex Micro Electronics",
      orderDate: "2026-12-03",
      expectedDate: "2026-12-12",
      status: "Sent to Supplier",
      availableForInventory: true,
      notes: "Include official warranty cards in shipment.",
      items: [
        { sku: "SKU-AUD-001", productName: "Sony WH-1000XM5 Headphones", quantity: 25, unitCost: 78000 },
        { sku: "SKU-PHN-003", productName: "Samsung Galaxy S24 Ultra", quantity: 12, unitCost: 310000 },
      ],
    },
    {
      id: 3,
      poNumber: "PO-2026-003",
      supplierId: 3,
      supplierName: "Lanka Digital Distributors",
      orderDate: "2026-12-06",
      expectedDate: "2026-12-18",
      status: "Pending Approval",
      availableForInventory: false,
      notes: "Awaiting finance manager sign-off.",
      items: [
        { sku: "SKU-MON-004", productName: "LG UltraGear 27 4K Monitor", quantity: 15, unitCost: 125000 },
        { sku: "SKU-KEY-002", productName: "Logitech MX Mechanical Keyboard", quantity: 30, unitCost: 38000 },
      ],
    },
    {
      id: 4,
      poNumber: "PO-2026-004",
      supplierId: 4,
      supplierName: "Vertex Components Pvt Ltd.",
      orderDate: "2026-11-20",
      expectedDate: "2026-11-29",
      status: "Fully Received",
      availableForInventory: true,
      notes: "Received in full via GRN-2026-001.",
      items: [
        { sku: "SKU-SSD-001", productName: "Samsung 990 PRO 2TB NVMe", quantity: 40, unitCost: 42000 },
      ],
    },
    {
      id: 5,
      poNumber: "PO-2026-005",
      supplierId: 1,
      supplierName: "TechSource Global Ltd.",
      orderDate: "2026-12-11",
      expectedDate: "2026-12-22",
      status: "Draft",
      availableForInventory: false,
      notes: "Draft order for January accessories replenishment.",
      items: [
        { sku: "SKU-ACC-009", productName: "Anker 100W GaN USB-C Charger", quantity: 50, unitCost: 14500 },
      ],
    },
  ],
});

// Helper: calculate total LKR value of a purchase order
export function calculatePOTotal(items) {
  if (!Array.isArray(items)) return 0;
  return items.reduce((sum, item) => sum + Number(item.quantity || 0) * Number(item.unitCost || 0), 0);
}

// Helper: determine whether a PO status makes it visible to the Inventory/GRN team
export function isInventoryReadyStatus(status) {
  return ["Approved", "Sent to Supplier", "Partially Received", "Fully Received"].includes(status);
}

export function addSupplier(payload) {
  const nextId = supplierStore.suppliers.length
    ? Math.max(...supplierStore.suppliers.map((s) => s.id)) + 1
    : 1;
  const code = `SUP-${String(nextId).padStart(3, "0")}`;
  supplierStore.suppliers.unshift({
    id: nextId,
    supplierCode: code,
    name: payload.name,
    contactPerson: payload.contactPerson,
    email: payload.email,
    phone: payload.phone,
    address: payload.address,
    category: payload.category,
    paymentTerms: payload.paymentTerms || "Net 30",
    status: payload.status || "Active",
    createdAt: new Date().toISOString().slice(0, 10),
  });
}

export function updateSupplier(id, payload) {
  const idx = supplierStore.suppliers.findIndex((s) => s.id === id);
  if (idx !== -1) {
    supplierStore.suppliers[idx] = {
      ...supplierStore.suppliers[idx],
      ...payload,
    };
  }
}

export function deleteSupplier(id) {
  const idx = supplierStore.suppliers.findIndex((s) => s.id === id);
  if (idx !== -1) {
    supplierStore.suppliers.splice(idx, 1);
  }
}

export function addPurchaseOrder(payload) {
  const nextId = supplierStore.purchaseOrders.length
    ? Math.max(...supplierStore.purchaseOrders.map((p) => p.id)) + 1
    : 1;
  const poNumber = `PO-2026-${String(nextId).padStart(3, "0")}`;
  const supplier = supplierStore.suppliers.find((s) => s.id === payload.supplierId);
  const status = payload.status || "Draft";

  supplierStore.purchaseOrders.unshift({
    id: nextId,
    poNumber,
    supplierId: payload.supplierId,
    supplierName: supplier ? supplier.name : payload.supplierName || "Unknown Supplier",
    orderDate: payload.orderDate || new Date().toISOString().slice(0, 10),
    expectedDate: payload.expectedDate,
    status,
    availableForInventory: isInventoryReadyStatus(status),
    notes: payload.notes || "",
    items: payload.items.map((item) => ({
      sku: item.sku,
      productName: item.productName,
      quantity: Number(item.quantity),
      unitCost: Number(item.unitCost),
    })),
  });
}

export function updatePurchaseOrder(id, payload) {
  const idx = supplierStore.purchaseOrders.findIndex((p) => p.id === id);
  if (idx !== -1) {
    const supplier = supplierStore.suppliers.find((s) => s.id === payload.supplierId);
    const status = payload.status || supplierStore.purchaseOrders[idx].status;
    supplierStore.purchaseOrders[idx] = {
      ...supplierStore.purchaseOrders[idx],
      ...payload,
      supplierName: supplier ? supplier.name : supplierStore.purchaseOrders[idx].supplierName,
      status,
      availableForInventory: isInventoryReadyStatus(status),
    };
  }
}

export function deletePurchaseOrder(id) {
  const idx = supplierStore.purchaseOrders.findIndex((p) => p.id === id);
  if (idx !== -1) {
    supplierStore.purchaseOrders.splice(idx, 1);
  }
}

enablePersistence("cartel_store_suppliers", supplierStore);
