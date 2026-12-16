import Home from "./modules/home";
import WebSite from "./modules/userside_routes";
import Customer from "./modules/customers";
import Orders from "./modules/orders";

import { createRouter, createWebHistory } from "vue-router";

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),

  routes: [...Home, ...WebSite, ...Customer, ...Orders],
});

export default router;
