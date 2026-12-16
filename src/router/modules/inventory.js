// Inventory, GRN, and Stock Movement Route Configuration
// Loads all three sub-modules inside the shared default admin layout (SideBar + HorizantalBar)
export default [
  {
    path: "/admin",
    component: () => import("@/layouts/default.vue"),
    children: [
      {
        path: "/admin/inventory",
        name: "AdminInventory",
        component: () => import("@/views/InventoryModule/index.vue"),
        meta: {
          pageTitle: "Inventory Management",
        },
      },
      {
        path: "/admin/grn",
        name: "AdminGRN",
        component: () => import("@/views/GRNModule/index.vue"),
        meta: {
          pageTitle: "Goods Received Notes (GRN)",
        },
      },
      {
        path: "/admin/stock-movements",
        name: "AdminStockMovements",
        component: () => import("@/views/StockMovementModule/index.vue"),
        meta: {
          pageTitle: "Stock & Movement History",
        },
      },
    ],
  },
];
