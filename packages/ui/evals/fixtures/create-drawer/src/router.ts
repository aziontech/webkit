import { createRouter, createWebHistory } from 'vue-router'

import HomePage from './pages/home-page.vue'
import NetworkListsPage from './pages/network-lists-page.vue'

export default createRouter({
  history: createWebHistory(),
  routes: [
    { path: '/', name: 'home', component: HomePage },
    { path: '/network-lists', name: 'network-lists', component: NetworkListsPage }
  ]
})
