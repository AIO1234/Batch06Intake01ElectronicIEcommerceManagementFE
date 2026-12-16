export default [
  {
    path: "/admin",
    component: () => import("@/layouts/default.vue"),
    children: [
      {
        path: "/admin/reports",
        name: "BusinessReports",
        component: () => import("@/views/ReportingModule/index.vue"),
        meta: {
          pageTitle: "Business Reports",
        },
      },
    ],
  },
];
