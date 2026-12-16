import Home from "./modules/home";
import WebSite from "./modules/userside_routes";
import Customer from "./modules/customers";
import SupplierAndPo from "./modules/supplierAndPo";

import { createRouter, createWebHistory } from "vue-router";

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),

  routes: [...Home, ...WebSite, ...Customer, ...SupplierAndPo],
});

export default router;
