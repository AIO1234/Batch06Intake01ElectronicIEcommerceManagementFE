export default [
  {
    path: "/admin",
    component: () => import("@/layouts/default.vue"),
    children: [
      {
        path: "/admin/suppliers",
        name: "Suppliers",
        component: () => import("@/views/SupplierModule/index.vue"),
        meta: {
          pageTitle: "Supplier Management",
        },
      },
      {
        path: "/admin/purchase-orders",
        name: "PurchaseOrders",
        component: () => import("@/views/PurchaseOrderModule/index.vue"),
        meta: {
          pageTitle: "Purchase Orders",
        },
      },
    ],
  },
];
