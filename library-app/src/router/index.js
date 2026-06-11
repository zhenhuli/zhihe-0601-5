import { createRouter, createWebHashHistory } from 'vue-router'

const routes = [
  {
    path: '/',
    name: 'Home',
    component: () => import('../views/Home.vue'),
    meta: { title: '智慧图书馆' }
  },
  {
    path: '/search',
    name: 'Search',
    component: () => import('../views/Search.vue'),
    meta: { title: '图书检索' }
  },
  {
    path: '/book/:id',
    name: 'BookDetail',
    component: () => import('../views/BookDetail.vue'),
    meta: { title: '图书详情', tabBar: false }
  },
  {
    path: '/borrow',
    name: 'Borrow',
    component: () => import('../views/Borrow.vue'),
    meta: { title: '我的借阅' }
  },
  {
    path: '/shelf',
    name: 'Shelf',
    component: () => import('../views/Shelf.vue'),
    meta: { title: '书架收藏' }
  },
  {
    path: '/overdue',
    name: 'Overdue',
    component: () => import('../views/Overdue.vue'),
    meta: { title: '逾期提醒' }
  }
]

const router = createRouter({
  history: createWebHashHistory(),
  routes
})

router.beforeEach((to, from, next) => {
  document.title = to.meta.title || '智慧图书馆'
  next()
})

export default router
