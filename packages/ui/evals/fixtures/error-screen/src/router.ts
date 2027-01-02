import { createRouter, createWebHistory } from 'vue-router'

import ApplicationPage from './pages/application-page.vue'
import HomePage from './pages/home-page.vue'

export default createRouter({
  history: createWebHistory(),
  routes: [
    { path: '/', name: 'home', component: HomePage },
    { path: '/applications/:id', name: 'application', component: ApplicationPage }
  ]
})
