// Route registration 
export default [
  {
    path: "/admin/customers",
    name: "AdminCustomers",
    component: () => import("@/views/CustomerModule/index.vue"),
  },
];