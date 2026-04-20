import { createRouter, createWebHistory } from 'vue-router'

const router = createRouter({
  history: createWebHistory(),
  routes: [
    {
      path: '/',
      component: () => import('@/layout/AppLayout.vue'),
      children: [
        {
          path: '',
          name: 'home',
          component: () => import('@/pages/HomePage.vue'),
          meta: { title: '任务启动' }
        },
        {
          path: 'task/:id',
          name: 'task',
          component: () => import('@/pages/TaskPage.vue'),
          meta: { title: '任务执行' }
        },
        {
          path: 'graph/:id',
          name: 'graph',
          component: () => import('@/pages/GraphPage.vue'),
          meta: { title: '攻击面图谱' }
        },
        {
          path: 'report/:id',
          name: 'report',
          component: () => import('@/pages/ReportPage.vue'),
          meta: { title: '渗透报告' }
        },
        {
          path: 'metrics',
          name: 'metrics',
          component: () => import('@/pages/MetricsPage.vue'),
          meta: { title: '模型指标' }
        }
      ]
    }
  ]
})

router.afterEach(to => {
  document.title = `${to.meta.title ?? 'PentestAgent'} — 自动化渗透测试系统`
})

export default router
