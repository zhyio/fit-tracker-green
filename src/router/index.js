import { createRouter, createWebHashHistory } from 'vue-router';
import TodayWorkoutView from '../views/TodayWorkoutView.vue';
import MusclePartView from '../views/MusclePartView.vue';
import SummaryView from '../views/SummaryView.vue';
import ShareView from '../views/ShareView.vue';

const routes = [
  {
    path: '/',
    redirect: '/today',
  },
  {
    path: '/today',
    name: 'TodayWorkout',
    component: TodayWorkoutView,
    meta: { title: '今日训练看板' },
  },
  {
    path: '/part/:id',
    name: 'MusclePart',
    component: MusclePartView,
    props: true,
    meta: { title: '部位训练计划' },
  },
  {
    path: '/summary',
    name: 'Summary',
    component: SummaryView,
    meta: { title: '训练汇总统计' },
  },
  {
    path: '/share',
    name: 'Share',
    component: ShareView,
    meta: { title: '训练分享导出' },
  },
  {
    path: '/:pathMatch(.*)*',
    redirect: '/today',
  },
];

const router = createRouter({
  history: createWebHashHistory(),
  routes,
  scrollBehavior() {
    return { top: 0 };
  },
});

router.afterEach((to) => {
  document.title = `${to.meta.title || 'MintFit'} - 浅绿炫酷健身记录仪`;
});

export default router;
