import { createRouter, createWebHistory } from 'vue-router'
import Appointments from '@/views/AppointmentsView.vue'

export default createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes: [
    { path: '/', redirect: '/appointments' },
    { path: '/appointments', name: 'appointments', component: Appointments },
    { path: '/:pathMatch(.*)*', redirect: '/appointments' },
  ],
})
