export default [
  {
    path: "/admin",
    component: () => import("@/layouts/default.vue"),
    children: [
      {
        path: "/admin/promotions",
        name: "Promotions",
        component: () => import("@/views/PromotionModule/index.vue"),
        meta: {
          pageTitle: "Promotions & Discounts",
        },
      },
    ],
  },
];
