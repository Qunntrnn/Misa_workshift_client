import Home from '@/Views/Candidate/Home.vue'
import { createRouter, createWebHistory } from 'vue-router'
import Workshift from '../Views/other/workshift/index.vue'


const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes: [
    {
      path: '/',
      name: 'home',
      component: Home
    },
    {
      path: '/about',
      name: 'about',
      component: () => import('@/views/about/about.vue')
    },
    {
      path: '/other/workshift',
      name: 'workshift',
      component: Workshift
    }
  ]
})

export default router