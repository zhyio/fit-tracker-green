<template>
  <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8">
    <!-- 今日顶部英雄区 (Hero Section) -->
    <div class="relative rounded-3xl p-6 sm:p-8 bg-gradient-to-r from-emerald-500/20 via-teal-500/15 to-green-400/20 border border-emerald-300/80 backdrop-blur-xl shadow-xl shadow-emerald-500/5 mb-8 overflow-hidden">
      <!-- 背景光晕装饰 -->
      <div class="absolute -top-24 -right-24 w-72 h-72 bg-emerald-400/30 rounded-full blur-3xl pointer-events-none"></div>
      <div class="absolute -bottom-24 -left-24 w-72 h-72 bg-teal-300/30 rounded-full blur-3xl pointer-events-none"></div>

      <div class="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div>
          <div class="flex items-center space-x-2 text-emerald-800 text-xs sm:text-sm font-bold uppercase tracking-wider mb-1.5">
            <span class="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-ping"></span>
            <span>TODAY'S WORKOUT • {{ workoutStore.currentDate }}</span>
          </div>
          <h1 class="text-2xl sm:text-4xl font-black text-slate-900 tracking-tight">
            今日训练看板
          </h1>
          <p class="text-xs sm:text-sm text-slate-600 mt-1 max-w-xl font-medium">
            集中管理今日勾选的各部位动作，实时增减组数与调整重量，状态自动双向同步。
          </p>
        </div>

        <!-- 关键数据卡片排布 -->
        <div class="grid grid-cols-3 gap-2.5 sm:gap-4">
          <div class="glass-panel rounded-2xl p-3 sm:p-4 text-center border-emerald-300">
            <span class="text-[11px] sm:text-xs font-bold text-slate-500 block">今日动作</span>
            <span class="text-xl sm:text-2xl font-black text-emerald-700">
              {{ workoutStore.todayExercises.length }}
            </span>
          </div>

          <div class="glass-panel rounded-2xl p-3 sm:p-4 text-center border-emerald-300">
            <span class="text-[11px] sm:text-xs font-bold text-slate-500 block">已练/计划</span>
            <span class="text-xl sm:text-2xl font-black text-teal-700">
              {{ workoutStore.totalCompletedSets }}<span class="text-xs text-slate-400">/{{ workoutStore.totalPlannedSets }}</span>
            </span>
          </div>

          <div class="glass-panel rounded-2xl p-3 sm:p-4 text-center border-emerald-300">
            <span class="text-[11px] sm:text-xs font-bold text-slate-500 block">总容量负荷</span>
            <span class="text-xl sm:text-2xl font-black text-green-700">
              {{ workoutStore.totalVolumeTonnage }}<span class="text-[10px] text-slate-400">kg</span>
            </span>
          </div>
        </div>
      </div>

      <!-- 快速操作条 -->
      <div class="mt-6 pt-4 border-t border-emerald-200/60 flex flex-wrap items-center justify-between gap-3">
        <div class="flex items-center space-x-2">
          <button
            @click="triggerReset"
            class="px-3 py-1.5 rounded-xl bg-white/80 hover:bg-white text-xs font-bold text-slate-700 border border-emerald-200 shadow-sm flex items-center space-x-1.5 transition-all"
          >
            <RotateCcw class="w-3.5 h-3.5 text-emerald-600" />
            <span>重置今日进度</span>
          </button>
          <button
            @click="triggerClear"
            class="px-3 py-1.5 rounded-xl bg-white/80 hover:bg-white text-xs font-bold text-rose-600 border border-rose-200 shadow-sm flex items-center space-x-1.5 transition-all"
          >
            <Trash2 class="w-3.5 h-3.5" />
            <span>清空已选</span>
          </button>
        </div>

        <div class="flex items-center space-x-2">
          <router-link
            to="/summary"
            class="px-4 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold shadow-md shadow-emerald-600/30 flex items-center space-x-1.5 transition-all"
          >
            <BarChart3 class="w-3.5 h-3.5" />
            <span>查看汇总分析</span>
          </router-link>
          <router-link
            to="/share"
            class="px-4 py-1.5 rounded-xl bg-teal-600 hover:bg-teal-700 text-white text-xs font-bold shadow-md shadow-teal-600/30 flex items-center space-x-1.5 transition-all"
          >
            <Share2 class="w-3.5 h-3.5" />
            <span>导出 JSON</span>
          </router-link>
        </div>
      </div>
    </div>

    <!-- 主体：5 大部位分化区域 -->
    <div class="space-y-8">
      <div
        v-for="group in workoutStore.muscleGroups"
        :key="group.key"
        class="rounded-3xl p-5 sm:p-6 glass-panel border border-emerald-200/80 shadow-sm transition-all"
      >
        <!-- 部位头部区域 -->
        <div class="flex items-center justify-between pb-4 mb-4 border-b border-emerald-100">
          <div class="flex items-center space-x-3">
            <div class="w-10 h-10 rounded-2xl bg-gradient-to-tr from-emerald-500 to-teal-400 text-white flex items-center justify-center shadow-md shadow-emerald-500/20 font-black text-base">
              {{ group.name.charAt(0) }}
            </div>
            <div>
              <div class="flex items-center space-x-2">
                <h3 class="text-lg font-black text-slate-800">
                  {{ group.name }}
                </h3>
                <span class="text-xs text-slate-400 font-mono">
                  {{ group.english }}
                </span>
                <span
                  class="text-xs px-2 py-0.5 rounded-full font-bold"
                  :class="getGroupList(group.key).length > 0 ? 'bg-emerald-100 text-emerald-800' : 'bg-slate-100 text-slate-400'"
                >
                  {{ getGroupList(group.key).length }} 个动作
                </span>
              </div>
              <p class="text-xs text-slate-500 hidden sm:block">
                {{ group.desc }}
              </p>
            </div>
          </div>

          <router-link
            :to="`/part/${group.key}`"
            class="px-3.5 py-1.5 rounded-xl btn-mint-subtle text-xs font-bold flex items-center space-x-1"
          >
            <span>管理/添加动作</span>
            <ChevronRight class="w-3.5 h-3.5" />
          </router-link>
        </div>

        <!-- 该部位已勾选的动作卡片列表 -->
        <div
          v-if="getGroupList(group.key).length > 0"
          class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4"
        >
          <ExerciseCard
            v-for="exercise in getGroupList(group.key)"
            :key="exercise.id"
            :exercise="exercise"
            @open-notes="handleOpenNotes"
            @delete="handleDelete"
          />
        </div>

        <!-- 未勾选动作时的空状态提醒卡片 -->
        <div
          v-else
          class="py-6 px-4 text-center rounded-2xl bg-emerald-50/40 border border-dashed border-emerald-200/80 flex flex-col items-center justify-center"
        >
          <p class="text-xs text-slate-400 mb-2">
            今日暂未安排【{{ group.name }}】训练动作
          </p>
          <router-link
            :to="`/part/${group.key}`"
            class="text-xs text-emerald-600 font-bold hover:underline flex items-center space-x-1"
          >
            <Plus class="w-3.5 h-3.5" />
            <span>前往挑选 {{ group.name }} 预置动作</span>
          </router-link>
        </div>
      </div>
    </div>

    <!-- 训练心得弹窗 -->
    <NotesModal
      :is-open="notesModalOpen"
      :exercise="selectedExerciseForNotes"
      @close="notesModalOpen = false"
    />
  </div>
</template>

<script setup>
import { ref } from 'vue';
import { useWorkoutStore } from '../stores/workoutStore';
import ExerciseCard from '../components/ExerciseCard.vue';
import NotesModal from '../components/NotesModal.vue';
import {
  RotateCcw,
  Trash2,
  BarChart3,
  Share2,
  ChevronRight,
  Plus
} from 'lucide-vue-next';

const workoutStore = useWorkoutStore();

const notesModalOpen = ref(false);
const selectedExerciseForNotes = ref(null);

const getGroupList = (groupKey) => {
  return workoutStore.todayExercises.filter((ex) => ex.category === groupKey);
};

const handleOpenNotes = (exercise) => {
  selectedExerciseForNotes.value = exercise;
  notesModalOpen.value = true;
};

const handleDelete = (id) => {
  if (confirm('确定删除该自定义动作吗？')) {
    workoutStore.deleteCustomExercise(id);
  }
};

const triggerReset = () => {
  if (confirm('确定要将今日所有动作的已练组数重置为 0 吗？')) {
    workoutStore.resetTodayProgress();
  }
};

const triggerClear = () => {
  if (confirm('确定要清空今日所有勾选的动作吗？')) {
    workoutStore.clearTodaySelections();
  }
};
</script>
