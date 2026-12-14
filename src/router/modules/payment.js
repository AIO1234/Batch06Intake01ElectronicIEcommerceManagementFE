// Customer Payment Management Route Configuration
// Loads the PaymentModule inside the default admin layout (SideBar + HorizantalBar)
export default [
  {
    path: "/admin",
    component: () => import("@/layouts/default.vue"),
    children: [
      {
        path: "/admin/payments",
        name: "AdminPayments",
        component: () => import("@/views/PaymentModule/index.vue"),
        meta: {
          pageTitle: "Invoices & Payments",
        },
      },
    ],
  },
];
