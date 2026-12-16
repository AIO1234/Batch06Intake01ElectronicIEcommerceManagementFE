import { reactive } from "vue";
import { enablePersistence } from "./persistence";

// Shared reactive store for Customer Orders & Fulfillment (SRS FR-05)
// Supports order creation, staff fulfillment workflow, dispatch tracking, and delivery confirmation
export const orderStore = reactive({
  catalogSamples: [
    { sku: "SKU-LAP-001", productName: "MacBook Pro 14 M3", unitPrice: 485000 },
    { sku: "SKU-LAP-002", productName: "Dell XPS 15 OLED", unitPrice: 425000 },
    { sku: "SKU-PHN-003", productName: "Samsung Galaxy S24 Ultra", unitPrice: 355000 },
    { sku: "SKU-AUD-001", productName: "Sony WH-1000XM5 Headphones", unitPrice: 92000 },
    { sku: "SKU-MON-004", productName: "LG UltraGear 27 4K Monitor", unitPrice: 148000 },
    { sku: "SKU-KEY-002", productName: "Logitech MX Mechanical Keyboard", unitPrice: 46500 },
    { sku: "SKU-SSD-001", productName: "Samsung 990 PRO 2TB NVMe", unitPrice: 54000 },
    { sku: "SKU-ACC-009", productName: "Anker 100W GaN USB-C Charger", unitPrice: 19500 },
  ],

  orders: [
    {
      id: 1,
      orderNumber: "ORD-2026-1001",
      customerName: "Kasun Perera",
      customerEmail: "kasun.perera@gmail.com",
      customerPhone: "+94 77 451 2290",
      shippingAddress: "24 Havelock Road, Colombo 05",
      orderDate: "2026-12-09",
      status: "Pending",
      paymentStatus: "Paid",
      courier: "",
      trackingNumber: "",
      discount: 10000,
      notes: "Call customer 30 mins before delivery.",
      items: [
        { sku: "SKU-LAP-001", productName: "MacBook Pro 14 M3", quantity: 1, unitPrice: 485000 },
        { sku: "SKU-ACC-009", productName: "Anker 100W GaN USB-C Charger", quantity: 1, unitPrice: 19500 },
      ],
    },
    {
      id: 2,
      orderNumber: "ORD-2026-1002",
      customerName: "Amaya Silva",
      customerEmail: "amaya.silva@outlook.com",
      customerPhone: "+94 71 889 3412",
      shippingAddress: "81 Kandy Road, Kadawatha",
      orderDate: "2026-12-08",
      status: "Processing",
      paymentStatus: "Paid",
      courier: "PromptX Express",
      trackingNumber: "PX-992841",
      discount: 0,
      notes: "Quality check passed; packing in progress.",
      items: [
        { sku: "SKU-AUD-001", productName: "Sony WH-1000XM5 Headphones", quantity: 2, unitPrice: 92000 },
      ],
    },
    {
      id: 3,
      orderNumber: "ORD-2026-1003",
      customerName: "Dinesh Fernando",
      customerEmail: "dinesh.f@techcorp.lk",
      customerPhone: "+94 76 302 9981",
      shippingAddress: "14 Marine Drive, Colombo 03",
      orderDate: "2026-12-06",
      status: "Shipped",
      paymentStatus: "Paid",
      courier: "Domex Courier",
      trackingNumber: "DMX-447812",
      discount: 15000,
      notes: "Dispatched from Colombo Main Warehouse.",
      items: [
        { sku: "SKU-MON-004", productName: "LG UltraGear 27 4K Monitor", quantity: 2, unitPrice: 148000 },
        { sku: "SKU-KEY-002", productName: "Logitech MX Mechanical Keyboard", quantity: 2, unitPrice: 46500 },
      ],
    },
    {
      id: 4,
      orderNumber: "ORD-2026-1004",
      customerName: "Tharindu Wickramasinghe",
      customerEmail: "tharindu.w@gmail.com",
      customerPhone: "+94 77 912 4401",
      shippingAddress: "55 Temple Road, Nawala",
      orderDate: "2026-12-03",
      status: "Delivered",
      paymentStatus: "Paid",
      courier: "Domex Courier",
      trackingNumber: "DMX-441209",
      discount: 5000,
      notes: "Signed and received by customer.",
      items: [
        { sku: "SKU-PHN-003", productName: "Samsung Galaxy S24 Ultra", quantity: 1, unitPrice: 355000 },
        { sku: "SKU-SSD-001", productName: "Samsung 990 PRO 2TB NVMe", quantity: 1, unitPrice: 54000 },
      ],
    },
    {
      id: 5,
      orderNumber: "ORD-2026-1005",
      customerName: "Nethmi Jayawardena",
      customerEmail: "nethmi.j@gmail.com",
      customerPhone: "+94 70 554 1123",
      shippingAddress: "19 Galle Road, Mount Lavinia",
      orderDate: "2026-12-10",
      status: "Confirmed",
      paymentStatus: "Unpaid",
      courier: "",
      trackingNumber: "",
      discount: 0,
      notes: "Cash on Delivery confirmed by phone.",
      items: [
        { sku: "SKU-LAP-002", productName: "Dell XPS 15 OLED", quantity: 1, unitPrice: 425000 },
      ],
    },
  ],
});

export function calculateOrderSubtotal(items) {
  if (!Array.isArray(items)) return 0;
  return items.reduce((sum, i) => sum + Number(i.quantity || 0) * Number(i.unitPrice || 0), 0);
}

export function calculateOrderTotal(order) {
  const subtotal = calculateOrderSubtotal(order.items);
  return Math.max(0, subtotal - Number(order.discount || 0));
}

export function addCustomerOrder(payload) {
  const nextId = orderStore.orders.length
    ? Math.max(...orderStore.orders.map((o) => o.id)) + 1
    : 1;
  const orderNumber = `ORD-2026-${String(1000 + nextId)}`;
  orderStore.orders.unshift({
    id: nextId,
    orderNumber,
    customerName: payload.customerName,
    customerEmail: payload.customerEmail || "",
    customerPhone: payload.customerPhone || "",
    shippingAddress: payload.shippingAddress || "",
    orderDate: payload.orderDate || new Date().toISOString().slice(0, 10),
    status: payload.status || "Pending",
    paymentStatus: payload.paymentStatus || "Unpaid",
    courier: payload.courier || "",
    trackingNumber: payload.trackingNumber || "",
    discount: Number(payload.discount || 0),
    notes: payload.notes || "",
    items: payload.items.map((i) => ({
      sku: i.sku,
      productName: i.productName,
      quantity: Number(i.quantity),
      unitPrice: Number(i.unitPrice),
    })),
  });
}

export function updateCustomerOrder(id, payload) {
  const idx = orderStore.orders.findIndex((o) => o.id === id);
  if (idx !== -1) {
    orderStore.orders[idx] = {
      ...orderStore.orders[idx],
      ...payload,
      discount: Number(payload.discount || 0),
    };
  }
}

export function deleteCustomerOrder(id) {
  const idx = orderStore.orders.findIndex((o) => o.id === id);
  if (idx !== -1) {
    orderStore.orders.splice(idx, 1);
  }
}

enablePersistence("cartel_store_orders", orderStore);
