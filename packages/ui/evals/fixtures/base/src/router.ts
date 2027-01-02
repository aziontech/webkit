import { createRouter, createWebHistory } from 'vue-router'

import HomePage from './pages/home-page.vue'

export default createRouter({
  history: createWebHistory(),
  routes: [{ path: '/', name: 'home', component: HomePage }]
})
