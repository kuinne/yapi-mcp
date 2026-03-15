import { createRouter, createWebHistory } from 'vue-router'

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes: [
    { path: '/', redirect: '/device' },
    {
      path: '/device',
      name: 'DeviceList',
      component: () => import('../views/DeviceList.vue'),
      meta: { title: '设备列表' },
    },
    {
      path: '/user',
      name: 'UserList',
      component: () => import('../views/UserList.vue'),
      meta: { title: '用户列表' },
    },
  ],
})

export default router
