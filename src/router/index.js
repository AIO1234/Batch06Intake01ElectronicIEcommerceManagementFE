import Home from "./modules/home";

import WebSite from "./modules/userside_routes";

import { createRouter, createWebHistory } from "vue-router";

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),

  routes: [ ...Home, ...WebSite],
});

export default router;
