import Home from "./modules/home";
import WebSite from "./modules/userside_routes";
import Auth from "./modules/auth";
import Customer from "./modules/customers";
import Inventory from "./modules/inventory";
import Payment from "./modules/payment";
import SupplierAndPo from "./modules/supplierAndPo";
import Orders from "./modules/orders";
import Catalog from "./modules/catalog";
import Promotions from "./modules/promotions";
import Reports from "./modules/report";
import Users from "./modules/users";
import { authStore } from "@/services/authService";

import { createRouter, createWebHistory } from "vue-router";

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),

  routes: [
    ...Home,
    ...WebSite,
    ...Auth,
    ...Customer,
    ...Inventory,
    ...Payment,
    ...SupplierAndPo,
    ...Orders,
    ...Catalog,
    ...Promotions,
    ...Reports,
    ...Users,
    // Catch-all 404 fallback so invalid URLs never render a blank screen
    {
      path: "/:pathMatch(.*)*",
      redirect: "/admin/dashboard",
    },
  ],
});

// Protect /admin/* routes so unauthenticated visitors are redirected to /login
router.beforeEach((to, from, next) => {
  if (to.path.startsWith("/admin") && !authStore.isAuthenticated) {
    return next("/login");
  }
  return next();
});

export default router;
