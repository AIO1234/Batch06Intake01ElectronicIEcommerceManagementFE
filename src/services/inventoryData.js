// Shared Reactive Store for Inventory, GRN, and Stock Movements (FR-06 & FR-09)
// Uses Vue 3 built-in reactive() so zero extra npm dependencies are required.
// Ready to connect directly to Laravel REST API endpoints (/api/inventory, /api/grns, /api/stock-movements).
import { reactive } from "vue";
import { enablePersistence } from "./persistence";

export const inventoryState = reactive({
  // 1. Live Inventory & SKU Stock Levels (FR-06.1, FR-06.6, FR-06.7)
  items: [
    {
      id: 1,
      sku: "SKU-LAP-001",
      product_name: "ASUS ROG Strix G16 Gaming Laptop",
      category: "Laptops & Computers",
      quantity: 18,
      unit_price: 425000,
      reorder_level: 5,
      location: "Rack A-01 (Colombo Main)",
      remarks: "Fast-moving gaming laptop batch",
    },
    {
      id: 2,
      sku: "SKU-MON-002",
      product_name: "Samsung 27\" Odyssey G5 Curved Monitor",
      category: "Monitors & Displays",
      quantity: 4,
      unit_price: 98500,
      reorder_level: 8,
      location: "Rack B-04",
      remarks: "Low stock — reorder scheduled via PO-2026-0022",
    },
    {
      id: 3,
      sku: "SKU-ACC-003",
      product_name: "Logitech MX Master 3S Wireless Mouse",
      category: "Computer Accessories",
      quantity: 35,
      unit_price: 34500,
      reorder_level: 10,
      location: "Rack C-02",
      remarks: "Standard retail stock",
    },
    {
      id: 4,
      sku: "SKU-AUD-004",
      product_name: "Sony WH-1000XM5 Noise Canceling Headphones",
      category: "Audio & Headphones",
      quantity: 0,
      unit_price: 118000,
      reorder_level: 5,
      location: "Rack D-01",
      remarks: "Out of stock — awaiting supplier shipment",
    },
    {
      id: 5,
      sku: "SKU-KEY-005",
      product_name: "Keychron K2 Mechanical Keyboard",
      category: "Computer Accessories",
      quantity: 6,
      unit_price: 29500,
      reorder_level: 8,
      location: "Rack C-05",
      remarks: "Low stock alert active",
    },
  ],

  // 2. Approved Purchase Orders available for GRN Receiving (FR-09.1 & BR-06)
  purchaseOrders: [
    {
      po_id: "PO-2026-0021",
      supplier_name: "TechDistribute Lanka (Pvt) Ltd",
      sku: "SKU-LAP-001",
      product_name: "ASUS ROG Strix G16 Gaming Laptop",
      ordered_qty: 10,
    },
    {
      po_id: "PO-2026-0022",
      supplier_name: "Metro Electronics Wholesale",
      sku: "SKU-MON-002",
      product_name: "Samsung 27\" Odyssey G5 Curved Monitor",
      ordered_qty: 12,
    },
    {
      po_id: "PO-2026-0023",
      supplier_name: "Lanka Audio & Peripherals",
      sku: "SKU-AUD-004",
      product_name: "Sony WH-1000XM5 Noise Canceling Headphones",
      ordered_qty: 15,
    },
    {
      po_id: "PO-2026-0024",
      supplier_name: "Apex Computer Imports",
      sku: "SKU-KEY-005",
      product_name: "Keychron K2 Mechanical Keyboard",
      ordered_qty: 20,
    },
  ],

  // 3. Goods Received Notes (GRN) Records (FR-09.1 to FR-09.13)
  grns: [
    {
      id: 1,
      grn_no: "GRN-2026-0001",
      po_id: "PO-2026-0021",
      supplier_name: "TechDistribute Lanka (Pvt) Ltd",
      sku: "SKU-LAP-001",
      product_name: "ASUS ROG Strix G16 Gaming Laptop",
      ordered_qty: 10,
      received_qty: 10,
      accepted_qty: 10,
      rejected_qty: 0,
      received_date: "2026-12-10",
      received_by: "Dinitha Navanith",
      status: "Approved & Posted",
      stock_posted: true,
      notes: "All 10 units inspected and verified in good condition.",
    },
    {
      id: 2,
      grn_no: "GRN-2026-0002",
      po_id: "PO-2026-0022",
      supplier_name: "Metro Electronics Wholesale",
      sku: "SKU-MON-002",
      product_name: "Samsung 27\" Odyssey G5 Curved Monitor",
      ordered_qty: 12,
      received_qty: 10,
      accepted_qty: 9,
      rejected_qty: 1,
      received_date: "2026-12-13",
      received_by: "Kapilan",
      status: "Pending Approval",
      stock_posted: false,
      notes: "Partial delivery (10 of 12). 1 monitor screen cracked on arrival.",
    },
  ],

  // 4. Stock Movement Audit Ledger (FR-06.2, FR-06.3, FR-06.4, FR-06.14, BR-04)
  movements: [
    {
      id: 1,
      date: "2026-12-10 10:15",
      reference: "GRN-2026-0001",
      sku: "SKU-LAP-001",
      product_name: "ASUS ROG Strix G16 Gaming Laptop",
      movement_type: "IN",
      reason: "SUPPLIER_DELIVERY",
      quantity_change: 10,
      previous_stock: 8,
      new_stock: 18,
      staff_name: "Dinitha Navanith",
      notes: "Posted from approved GRN-2026-0001 (PO-2026-0021)",
    },
    {
      id: 2,
      date: "2026-12-11 14:30",
      reference: "ORD-2026-0048",
      sku: "SKU-MON-002",
      product_name: "Samsung 27\" Odyssey G5 Curved Monitor",
      movement_type: "OUT",
      reason: "ORDER_FULFILMENT",
      quantity_change: -2,
      previous_stock: 6,
      new_stock: 4,
      staff_name: "Sankalpa",
      notes: "Dispatched against customer order ORD-2026-0048",
    },
    {
      id: 3,
      date: "2026-12-12 16:05",
      reference: "ADJ-2026-0001",
      sku: "SKU-ACC-003",
      product_name: "Logitech MX Master 3S Wireless Mouse",
      movement_type: "ADJUSTMENT",
      reason: "RECONCILIATION",
      quantity_change: 5,
      previous_stock: 30,
      new_stock: 35,
      staff_name: "Kapilan",
      notes: "Physical cycle count reconciliation at Rack C-02",
    },
  ],
});

// Helper: Format current timestamp as YYYY-MM-DD HH:mm
function nowTimestamp() {
  const d = new Date();
  const yyyy = d.getFullYear();
  const mm = String(d.getMonth() + 1).padStart(2, "0");
  const dd = String(d.getDate()).padStart(2, "0");
  const hh = String(d.getHours()).padStart(2, "0");
  const min = String(d.getMinutes()).padStart(2, "0");
  return `${yyyy}-${mm}-${dd} ${hh}:${min}`;
}

// Helper: Record a Stock Movement & update Inventory item quantity atomically (FR-06.4, FR-06.14)
export function applyStockAdjustment(payload) {
  const item = inventoryState.items.find(
    (i) => i.id === payload.product_id || i.sku === payload.sku
  );
  if (!item) {
    return { ok: false, message: "Selected product not found in inventory." };
  }

  const prev = Number(item.quantity || 0);
  const rawQty = Math.abs(Number(payload.quantity || 0));
  const delta = payload.movement_type === "OUT" ? -rawQty : rawQty;
  const next = prev + delta;

  if (next < 0) {
    return {
      ok: false,
      message: `Insufficient stock! Current stock is ${prev} units.`,
    };
  }

  item.quantity = next;

  const nextId = inventoryState.movements.length
    ? Math.max(...inventoryState.movements.map((m) => m.id)) + 1
    : 1;
  const refNo =
    payload.reference || `ADJ-2026-${String(nextId).padStart(4, "0")}`;

  inventoryState.movements.unshift({
    id: nextId,
    date: nowTimestamp(),
    reference: refNo,
    sku: item.sku,
    product_name: item.product_name,
    movement_type: payload.movement_type,
    reason: payload.reason,
    quantity_change: delta,
    previous_stock: prev,
    new_stock: next,
    staff_name: payload.staff_name || "Dinitha Navanith",
    notes: payload.notes || "",
  });

  return { ok: true, new_stock: next, reference: refNo };
}

// Helper: Approve & Post a GRN to Inventory (prevents duplicate posting per FR-09.13)
export function postGRNToStock(grnId) {
  const grn = inventoryState.grns.find((g) => g.id === grnId);
  if (!grn) return { ok: false, message: "GRN record not found." };
  if (grn.stock_posted) {
    return {
      ok: false,
      message: `${grn.grn_no} has already been posted to stock (duplicate prevented).`,
    };
  }

  const accepted = Number(grn.accepted_qty || 0);
  grn.status = "Approved & Posted";
  grn.stock_posted = true;

  if (accepted > 0) {
    applyStockAdjustment({
      sku: grn.sku,
      movement_type: "IN",
      reason: "SUPPLIER_DELIVERY",
      quantity: accepted,
      reference: grn.grn_no,
      staff_name: grn.received_by,
      notes: `Posted from approved ${grn.grn_no} (${grn.po_id}) — Accepted: ${accepted}, Rejected: ${grn.rejected_qty}`,
    });
  }

  return {
    ok: true,
    message: `${grn.grn_no} approved! Added +${accepted} unit(s) to ${grn.sku}.`,
  };
}

enablePersistence("cartel_store_inventory", inventoryState);
