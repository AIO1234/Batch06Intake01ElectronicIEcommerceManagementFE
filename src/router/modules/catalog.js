export default [
  {
    path: "/admin",
    component: () => import("@/layouts/default.vue"),
    children: [
      {
        path: "/admin/categories",
        name: "Categories",
        component: () => import("@/views/CategoryModule/index.vue"),
        meta: {
          pageTitle: "Categories & Subcategories",
        },
      },
      {
        path: "/admin/products",
        name: "Products",
        component: () => import("@/views/ProductModule/index.vue"),
        meta: {
          pageTitle: "Products & SKUs",
        },
      },
    ],
  },
];
