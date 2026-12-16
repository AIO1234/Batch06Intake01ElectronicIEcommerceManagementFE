export default [
  {
    path: "/login",
    name: "Login",
    component: () => import("@/views/Auth/Login.vue"),
    meta: {
      public: true,
      pageTitle: "Sign In",
    },
  },
];
