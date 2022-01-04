// Copyright © 2021-2022 Paul Tavitian

import { createRouter, createWebHistory, RouteRecordRaw } from 'vue-router';
import { trackRouter } from 'vue-gtag-next';

import Home from '../views/Home.vue';

const routes: Array<RouteRecordRaw> = [
  {
    path: '/',
    name: 'Home',
    component: Home,
  },
];

const router = createRouter({
  history: createWebHistory(process.env.BASE_URL),
  routes,
});

trackRouter(router);

export default router;
