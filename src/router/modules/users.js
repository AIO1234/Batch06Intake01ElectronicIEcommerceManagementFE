export default [
  {
    path: "/admin",
    component: () => import("@/layouts/default.vue"),
    children: [
      {
        path: "/admin/users",
        name: "Employees",
        component: () => import("@/views/UserModule/index.vue"),
        meta: {
          pageTitle: "Employee Management",
        },
      },
    ],
  },
];
