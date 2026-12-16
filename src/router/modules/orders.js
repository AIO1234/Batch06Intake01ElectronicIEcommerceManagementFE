export default [
  {
    path: "/admin/customer-orders",
    name: "CustomerOrders",
    component: () => import("@/views/OrderManagementModule/index.vue"),
    meta: {
      pageTitle: "Customer Orders & Fulfillment",
    },
  },
];
