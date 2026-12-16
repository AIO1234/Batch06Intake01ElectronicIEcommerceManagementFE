import Home from "./modules/home";
import WebSite from "./modules/userside_routes";
import Customer from "./modules/customers";
import Inventory from "./modules/inventory";

import { createRouter, createWebHistory } from "vue-router";

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),

  routes: [...Home, ...WebSite, ...Customer, ...Inventory],
});

export default router;
