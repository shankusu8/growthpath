import { createRouter, createWebHistory } from 'vue-router';
import { useAuthStore } from '@/stores/auth';
import { useModalStore } from '@/stores/modal';

const router = createRouter({
  history: createWebHistory(),
  routes: [
    {
      path: '/',
      name: 'welcome',
      component: () => import('@/views/WelcomeView.vue'),
    },
    {
      path: '/assessment',
      name: 'assessment',
      component: () => import('@/views/AssessmentView.vue'),
      meta: { requiresAuth: true },
    },
    {
      path: '/report',
      name: 'report',
      component: () => import('@/views/ReportView.vue'),
      meta: { requiresAuth: true },
    },
    {
      path: '/avoid',
      name: 'avoid',
      component: () => import('@/views/AvoidListView.vue'),
      meta: { requiresAuth: true },
    },
  ],
});

// Navigation guard: show login modal instead of redirecting
router.beforeEach((to, _from, next) => {
  if (to.meta.requiresAuth) {
    const authStore = useAuthStore();
    if (!authStore.isLoggedIn) {
      // Show login modal with pending redirect to the target page
      const modalStore = useModalStore();
      modalStore.requireLogin(to.fullPath);
      // Cancel navigation — user stays on current page, sees login modal
      next(false);
      return;
    }
  }
  next();
});

export default router;
