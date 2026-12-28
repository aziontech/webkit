import { createRouter, createWebHistory } from 'vue-router'

import DomainsPage from './pages/domains-page.vue'
import HomePage from './pages/home-page.vue'

export default createRouter({
  history: createWebHistory(),
  routes: [
    { path: '/', name: 'home', component: HomePage },
    { path: '/domains', name: 'domains', component: DomainsPage }
  ]
})
