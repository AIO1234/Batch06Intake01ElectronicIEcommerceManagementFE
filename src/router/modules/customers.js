export default [
  {
    path: "/admin",
    component: () => import("@/layouts/default.vue"),
    children: [
      {
        path: "/admin/customers",
        name: "AdminCustomers",
        component: () => import("@/views/CustomerModule/index.vue"),
        meta: {
          pageTitle: "Customer Management",
        },
      },
    ],
  },
];
