import { createRouter, createWebHistory } from 'vue-router'

const routes = [
  { path: '/', redirect: '/dashboard' },
  { path: '/dashboard', component: () => import('@/views/Dashboard.vue') },
  { path: '/transactions', component: () => import('@/views/Transactions.vue') },
  { path: '/budgets', component: () => import('@/views/Budgets.vue') },
  { path: '/wallets', component: () => import('@/views/Wallets.vue') },
  { path: '/goals', component: () => import('@/views/Goals.vue') },
  { path: '/bills', component: () => import('@/views/Bills.vue') },
  { path: '/analytics', component: () => import('@/views/Analytics.vue') },
  { path: '/categories', component: () => import('@/views/Categories.vue') },
  { path: '/more', component: () => import('@/views/More.vue') },
  { path: '/settings', component: () => import('@/views/Settings.vue') }
]

export default createRouter({
  history: createWebHistory(),
  routes
})