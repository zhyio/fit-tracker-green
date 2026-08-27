<template>
  <header class="sticky top-0 z-40 w-full backdrop-blur-xl bg-white/75 border-b border-emerald-200/70 shadow-sm transition-all duration-300">
    <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
      <div class="flex items-center justify-between h-16 sm:h-20">
        <!-- Logo 与标题 -->
        <router-link to="/today" class="flex items-center space-x-3 group">
          <div class="w-10 h-10 sm:w-11 sm:h-11 rounded-2xl bg-gradient-to-tr from-emerald-500 via-teal-400 to-green-300 p-0.5 shadow-md shadow-emerald-500/20 group-hover:scale-105 transition-transform duration-300 flex items-center justify-center">
            <div class="w-full h-full bg-white/90 rounded-[14px] flex items-center justify-center">
              <Activity class="w-6 h-6 text-emerald-600 group-hover:rotate-12 transition-transform duration-300" />
            </div>
          </div>
          <div>
            <div class="flex items-center space-x-1.5">
              <span class="text-xl sm:text-2xl font-black bg-gradient-to-r from-emerald-700 via-teal-600 to-green-600 bg-clip-text text-transparent">
                MintFit
              </span>
              <span class="text-[10px] uppercase font-bold tracking-wider px-1.5 py-0.5 rounded-full bg-emerald-100/80 text-emerald-800 border border-emerald-300/60">
                PRO
              </span>
            </div>
            <p class="text-[11px] text-emerald-700/80 font-medium hidden sm:block">
              浅绿智效健身记录仪
            </p>
          </div>
        </router-link>

        <!-- 顶部核心导航 (桌面端) -->
        <nav class="hidden md:flex items-center space-x-1 lg:space-x-2">
          <router-link
            to="/today"
            v-slot="{ isActive }"
            class="transition-all"
          >
            <button
              :class="[
                'px-4 py-2 rounded-xl text-sm font-semibold flex items-center space-x-2 transition-all duration-200',
                isActive
                  ? 'bg-emerald-600 text-white shadow-md shadow-emerald-600/30 ring-2 ring-emerald-400/40'
                  : 'text-slate-600 hover:text-emerald-700 hover:bg-emerald-50'
              ]"
            >
              <Calendar class="w-4 h-4" />
              <span>今日训练</span>
              <span
                v-if="todayCount > 0"
                class="ml-1 text-xs px-1.5 py-0.2 rounded-full font-bold"
                :class="isActive ? 'bg-white/20 text-white' : 'bg-emerald-100 text-emerald-700'"
              >
                {{ todayCount }}
              </span>
            </button>
          </router-link>

          <!-- 5 大部位下拉菜单 / 快捷入口 -->
          <div class="relative group" ref="dropdownRef">
            <button
              @click="toggleDropdown"
              class="px-3.5 py-2 rounded-xl text-sm font-semibold flex items-center space-x-1.5 text-slate-600 hover:text-emerald-700 hover:bg-emerald-50 transition-all"
              :class="{ 'bg-emerald-50 text-emerald-800': isPartActive }"
            >
              <Dumbbell class="w-4 h-4 text-emerald-600" />
              <span>分化部位</span>
              <ChevronDown class="w-3.5 h-3.5 transition-transform duration-200 group-hover:rotate-180" />
            </button>

            <!-- 下拉内容 -->
            <div class="absolute top-full left-0 mt-2 w-56 p-2 rounded-2xl glass-dropdown shadow-xl shadow-emerald-900/10 opacity-0 translate-y-2 pointer-events-none group-hover:opacity-100 group-hover:translate-y-0 group-hover:pointer-events-auto transition-all duration-200 z-50">
              <router-link
                v-for="part in workoutStore.muscleGroups"
                :key="part.key"
                :to="`/part/${part.key}`"
                class="flex items-center justify-between px-3 py-2.5 rounded-xl hover:bg-emerald-100/70 text-slate-700 hover:text-emerald-900 transition-colors mb-1 last:mb-0"
              >
                <div class="flex items-center space-x-2.5">
                  <span class="w-2 h-2 rounded-full bg-emerald-500"></span>
                  <span class="text-sm font-semibold">{{ part.name }}</span>
                </div>
                <span class="text-xs text-slate-400">{{ part.english }}</span>
              </router-link>
            </div>
          </div>

          <!-- 训练汇总 -->
          <router-link
            to="/summary"
            v-slot="{ isActive }"
          >
            <button
              :class="[
                'px-4 py-2 rounded-xl text-sm font-semibold flex items-center space-x-2 transition-all duration-200',
                isActive
                  ? 'bg-emerald-600 text-white shadow-md shadow-emerald-600/30'
                  : 'text-slate-600 hover:text-emerald-700 hover:bg-emerald-50'
              ]"
            >
              <PieChart class="w-4 h-4" />
              <span>训练汇总</span>
            </button>
          </router-link>

          <!-- 分享导出 -->
          <router-link
            to="/share"
            v-slot="{ isActive }"
          >
            <button
              :class="[
                'px-4 py-2 rounded-xl text-sm font-semibold flex items-center space-x-2 transition-all duration-200',
                isActive
                  ? 'bg-emerald-600 text-white shadow-md shadow-emerald-600/30'
                  : 'text-slate-600 hover:text-emerald-700 hover:bg-emerald-50'
              ]"
            >
              <Share2 class="w-4 h-4" />
              <span>分享/JSON</span>
            </button>
          </router-link>
        </nav>

        <!-- 右侧状态指示与操作 -->
        <div class="flex items-center space-x-2 sm:space-x-3">
          <!-- 快捷完成率环形胶囊 -->
          <div
            @click="$router.push('/summary')"
            class="cursor-pointer flex items-center space-x-2 px-3 py-1.5 rounded-full bg-gradient-to-r from-emerald-100/90 to-teal-100/80 border border-emerald-300/80 hover:shadow-md hover:scale-105 transition-all"
            title="查看今日完成进度"
          >
            <div class="relative w-5 h-5 flex items-center justify-center">
              <svg class="w-full h-full -rotate-90" viewBox="0 0 36 36">
                <circle cx="18" cy="18" r="14" fill="none" stroke="#d1fae5" stroke-width="4"></circle>
                <circle
                  cx="18"
                  cy="18"
                  r="14"
                  fill="none"
                  stroke="#10b981"
                  stroke-width="4"
                  stroke-linecap="round"
                  :stroke-dasharray="88"
                  :stroke-dashoffset="88 - (88 * workoutStore.completionRate) / 100"
                  class="transition-all duration-500"
                ></circle>
              </svg>
            </div>
            <span class="text-xs font-bold text-emerald-900">
              {{ workoutStore.completionRate }}%
            </span>
          </div>

          <!-- 快速分享 JSON 弹窗入口 -->
          <button
            @click="$emit('open-share-modal')"
            class="p-2 sm:px-3 sm:py-2 rounded-xl btn-mint-primary text-xs font-bold flex items-center space-x-1.5"
            title="一键提取今日 JSON 字符串"
          >
            <Code2 class="w-4 h-4" />
            <span class="hidden sm:inline">提取 JSON</span>
          </button>
        </div>
      </div>

      <!-- 移动端部位横向滑动栏 -->
      <div class="flex md:hidden overflow-x-auto pb-2.5 pt-1 space-x-2 no-scrollbar">
        <router-link
          to="/today"
          class="flex-shrink-0 px-3 py-1.5 rounded-lg text-xs font-bold flex items-center space-x-1"
          :class="$route.path === '/today' ? 'bg-emerald-600 text-white' : 'bg-emerald-100/60 text-emerald-800'"
        >
          <Calendar class="w-3.5 h-3.5" />
          <span>今日</span>
        </router-link>

        <router-link
          v-for="part in workoutStore.muscleGroups"
          :key="part.key"
          :to="`/part/${part.key}`"
          class="flex-shrink-0 px-3 py-1.5 rounded-lg text-xs font-bold flex items-center space-x-1"
          :class="$route.path === `/part/${part.key}` ? 'bg-emerald-600 text-white shadow-sm' : 'bg-white/80 border border-emerald-200 text-slate-700'"
        >
          <span>{{ part.name }}</span>
        </router-link>

        <router-link
          to="/summary"
          class="flex-shrink-0 px-3 py-1.5 rounded-lg text-xs font-bold flex items-center space-x-1"
          :class="$route.path === '/summary' ? 'bg-emerald-600 text-white' : 'bg-emerald-100/60 text-emerald-800'"
        >
          <PieChart class="w-3.5 h-3.5" />
          <span>汇总</span>
        </router-link>

        <router-link
          to="/share"
          class="flex-shrink-0 px-3 py-1.5 rounded-lg text-xs font-bold flex items-center space-x-1"
          :class="$route.path === '/share' ? 'bg-emerald-600 text-white' : 'bg-emerald-100/60 text-emerald-800'"
        >
          <Share2 class="w-3.5 h-3.5" />
          <span>分享</span>
        </router-link>
      </div>
    </div>
  </header>
</template>

<script setup>
import { computed } from 'vue';
import { useRoute } from 'vue-router';
import { useWorkoutStore } from '../stores/workoutStore';
import {
  Activity,
  Calendar,
  Dumbbell,
  ChevronDown,
  PieChart,
  Share2,
  Code2
} from 'lucide-vue-next';

defineEmits(['open-share-modal']);

const route = useRoute();
const workoutStore = useWorkoutStore();

const todayCount = computed(() => workoutStore.todayExercises.length);
const isPartActive = computed(() => route.path.startsWith('/part/'));
</script>

<style scoped>
.no-scrollbar::-webkit-scrollbar {
  display: none;
}
.no-scrollbar {
  -ms-overflow-style: none;
  scrollbar-width: none;
}
</style>
