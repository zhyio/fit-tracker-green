<template>
  <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8">
    <!-- 头部横幅 -->
    <div class="relative rounded-3xl p-6 sm:p-8 bg-gradient-to-r from-emerald-600 via-teal-600 to-green-600 text-white shadow-xl shadow-emerald-700/15 mb-8 overflow-hidden">
      <!-- 动态装饰圆形 -->
      <div class="absolute -top-16 -right-16 w-60 h-60 bg-white/10 rounded-full blur-2xl"></div>
      <div class="absolute -bottom-16 -left-16 w-60 h-60 bg-emerald-300/20 rounded-full blur-2xl"></div>

      <div class="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div>
          <div class="flex items-center space-x-2 text-emerald-200 text-xs font-bold uppercase tracking-wider mb-1.5">
            <Trophy class="w-4 h-4 text-amber-300" />
            <span>WORKOUT ANALYTICS & SUMMARY</span>
          </div>
          <h1 class="text-2xl sm:text-4xl font-black tracking-tight">
            今日训练汇总分析
          </h1>
          <p class="text-xs sm:text-sm text-emerald-100 mt-1 max-w-xl font-medium">
            全景盘点今日训练量、各部位分化负荷与达成率，生成专属运动战报。
          </p>
        </div>

        <!-- 触发庆祝打卡特效按钮 -->
        <button
          @click="fireConfetti"
          class="self-start md:self-auto px-5 py-2.5 rounded-2xl bg-white text-emerald-800 font-extrabold text-xs sm:text-sm shadow-lg hover:bg-emerald-50 hover:scale-105 transition-all flex items-center space-x-2"
        >
          <Sparkles class="w-4 h-4 text-emerald-600" />
          <span>撒花庆祝打卡 🎉</span>
        </button>
      </div>
    </div>

    <!-- 核心指标卡片矩阵 -->
    <div class="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
      <!-- 完成进度 -->
      <div class="glass-panel-glow rounded-3xl p-5 border-emerald-300 relative overflow-hidden">
        <div class="flex items-center justify-between text-slate-500 mb-2">
          <span class="text-xs font-bold">目标达成率</span>
          <Award class="w-4 h-4 text-emerald-600" />
        </div>
        <div class="flex items-baseline space-x-1">
          <span class="text-3xl sm:text-4xl font-black text-emerald-700">
            {{ workoutStore.completionRate }}
          </span>
          <span class="text-sm font-bold text-emerald-600">%</span>
        </div>
        <div class="w-full bg-emerald-100 h-2 rounded-full mt-3 overflow-hidden">
          <div
            class="h-full bg-gradient-to-r from-emerald-400 to-emerald-600 rounded-full transition-all duration-700"
            :style="{ width: `${workoutStore.completionRate}%` }"
          ></div>
        </div>
      </div>

      <!-- 组数 -->
      <div class="glass-panel-glow rounded-3xl p-5 border-emerald-300">
        <div class="flex items-center justify-between text-slate-500 mb-2">
          <span class="text-xs font-bold">已练 / 计划组数</span>
          <Layers class="w-4 h-4 text-teal-600" />
        </div>
        <div class="flex items-baseline space-x-1">
          <span class="text-3xl sm:text-4xl font-black text-teal-700">
            {{ workoutStore.totalCompletedSets }}
          </span>
          <span class="text-sm font-bold text-slate-400">/ {{ workoutStore.totalPlannedSets }} 组</span>
        </div>
        <p class="text-[11px] text-slate-400 mt-2 font-medium">
          {{ workoutStore.totalPlannedSets - workoutStore.totalCompletedSets > 0 ? `还剩 ${workoutStore.totalPlannedSets - workoutStore.totalCompletedSets} 组待完成` : '所有计划组数已全部搞定！' }}
        </p>
      </div>

      <!-- 负荷容量 -->
      <div class="glass-panel-glow rounded-3xl p-5 border-emerald-300">
        <div class="flex items-center justify-between text-slate-500 mb-2">
          <span class="text-xs font-bold">预估总负荷容量</span>
          <Flame class="w-4 h-4 text-amber-500" />
        </div>
        <div class="flex items-baseline space-x-1">
          <span class="text-3xl sm:text-4xl font-black text-green-700">
            {{ workoutStore.totalVolumeTonnage }}
          </span>
          <span class="text-sm font-bold text-slate-400">kg</span>
        </div>
        <p class="text-[11px] text-slate-400 mt-2 font-medium">
          按各组重量与完成组次综合计算
        </p>
      </div>

      <!-- 涉及部位 -->
      <div class="glass-panel-glow rounded-3xl p-5 border-emerald-300">
        <div class="flex items-center justify-between text-slate-500 mb-2">
          <span class="text-xs font-bold">已安排部位数</span>
          <Activity class="w-4 h-4 text-emerald-600" />
        </div>
        <div class="flex items-baseline space-x-1">
          <span class="text-3xl sm:text-4xl font-black text-emerald-800">
            {{ activePartsCount }}
          </span>
          <span class="text-sm font-bold text-slate-400">/ 5 部位</span>
        </div>
        <div class="flex items-center space-x-1 mt-2">
          <span
            v-for="part in workoutStore.muscleGroups"
            :key="part.key"
            class="w-2.5 h-2.5 rounded-full"
            :class="hasPartWorkout(part.key) ? 'bg-emerald-500 shadow-sm shadow-emerald-500/50' : 'bg-slate-200'"
            :title="part.name"
          ></span>
        </div>
      </div>
    </div>

    <!-- 各部位完成明细清单 -->
    <div class="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
      <!-- 5大部位完成度雷达/柱状清单 -->
      <div class="lg:col-span-2 glass-panel rounded-3xl p-6 border-emerald-200">
        <h3 class="text-base sm:text-lg font-black text-slate-800 mb-4 flex items-center space-x-2">
          <BarChart2 class="w-5 h-5 text-emerald-600" />
          <span>各部位训练详情清单</span>
        </h3>

        <div class="space-y-4">
          <div
            v-for="part in workoutStore.muscleGroups"
            :key="part.key"
            class="p-4 rounded-2xl bg-emerald-50/50 border border-emerald-100/80"
          >
            <div class="flex items-center justify-between mb-2">
              <div class="flex items-center space-x-2.5">
                <span class="font-extrabold text-sm text-slate-800">{{ part.name }}</span>
                <span class="text-xs text-slate-400 font-mono">{{ part.english }}</span>
              </div>
              <span class="text-xs font-bold text-emerald-700">
                {{ getPartCompleted(part.key) }} / {{ getPartPlanned(part.key) }} 组
              </span>
            </div>

            <!-- 进度条 -->
            <div class="w-full bg-white h-2 rounded-full overflow-hidden border border-emerald-100 mb-2">
              <div
                class="h-full bg-gradient-to-r from-emerald-500 to-teal-400 transition-all duration-500 rounded-full"
                :style="{ width: `${getPartPercent(part.key)}%` }"
              ></div>
            </div>

            <!-- 具体动作标签 -->
            <div class="flex flex-wrap gap-1.5 mt-2" v-if="getPartExercises(part.key).length > 0">
              <span
                v-for="ex in getPartExercises(part.key)"
                :key="ex.id"
                class="text-[11px] px-2 py-0.5 rounded-lg bg-white border border-emerald-200 text-slate-700 font-medium flex items-center space-x-1 shadow-sm"
              >
                <span>{{ ex.name }}</span>
                <span class="text-emerald-600 font-bold">({{ ex.completedSets }}/{{ ex.plannedSets }}组)</span>
              </span>
            </div>
            <div v-else class="text-[11px] text-slate-400 italic">
              今日暂无训练动作
            </div>
          </div>
        </div>
      </div>

      <!-- 训练成就与心得摘要 -->
      <div class="space-y-6">
        <!-- 训练成就徽章 -->
        <div class="glass-panel rounded-3xl p-6 border-emerald-200">
          <h3 class="text-base font-black text-slate-800 mb-4 flex items-center space-x-2">
            <Medal class="w-5 h-5 text-amber-500" />
            <span>今日成就勋章</span>
          </h3>

          <div class="space-y-3">
            <div
              class="flex items-center space-x-3 p-3 rounded-2xl border transition-all"
              :class="workoutStore.totalCompletedSets >= 1 ? 'bg-emerald-50 border-emerald-300' : 'bg-slate-50/60 border-slate-200 opacity-50'"
            >
              <div class="w-9 h-9 rounded-xl bg-emerald-500 text-white flex items-center justify-center font-bold text-lg shadow-sm">
                🏃
              </div>
              <div>
                <h4 class="text-xs font-bold text-slate-800">起步先锋</h4>
                <p class="text-[11px] text-slate-500">今日完成至少 1 组训练动作</p>
              </div>
            </div>

            <div
              class="flex items-center space-x-3 p-3 rounded-2xl border transition-all"
              :class="workoutStore.totalCompletedSets >= 12 ? 'bg-emerald-50 border-emerald-300' : 'bg-slate-50/60 border-slate-200 opacity-50'"
            >
              <div class="w-9 h-9 rounded-xl bg-teal-500 text-white flex items-center justify-center font-bold text-lg shadow-sm">
                🔥
              </div>
              <div>
                <h4 class="text-xs font-bold text-slate-800">泵感大师</h4>
                <p class="text-[11px] text-slate-500">今日累计完成 12 组以上高效训练</p>
              </div>
            </div>

            <div
              class="flex items-center space-x-3 p-3 rounded-2xl border transition-all"
              :class="workoutStore.completionRate >= 100 && workoutStore.totalPlannedSets > 0 ? 'bg-emerald-50 border-emerald-300 shadow-glow-sm' : 'bg-slate-50/60 border-slate-200 opacity-50'"
            >
              <div class="w-9 h-9 rounded-xl bg-amber-500 text-white flex items-center justify-center font-bold text-lg shadow-sm">
                🏆
              </div>
              <div>
                <h4 class="text-xs font-bold text-slate-800">大满贯王者</h4>
                <p class="text-[11px] text-slate-500">今日所有预定计划 100% 达成</p>
              </div>
            </div>
          </div>
        </div>

        <!-- 快速分享入口卡片 -->
        <div class="glass-panel-glow rounded-3xl p-6 border-emerald-300 text-center">
          <Share2 class="w-8 h-8 text-emerald-600 mx-auto mb-2" />
          <h4 class="text-sm font-black text-slate-800 mb-1">
            分享今日战报为 JSON
          </h4>
          <p class="text-xs text-slate-500 mb-4">
            将今日训练生成标准化 JSON 字符串，随时分享或留存。
          </p>
          <router-link
            to="/share"
            class="inline-flex w-full py-2.5 rounded-xl btn-mint-primary text-xs font-bold justify-center items-center space-x-1.5 shadow-md shadow-emerald-500/20"
          >
            <span>前往提取 JSON 字符串</span>
          </router-link>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { computed } from 'vue';
import { useWorkoutStore } from '../stores/workoutStore';
import confetti from 'canvas-confetti';
import {
  Trophy,
  Sparkles,
  Award,
  Layers,
  Flame,
  Activity,
  BarChart2,
  Medal,
  Share2
} from 'lucide-vue-next';

const workoutStore = useWorkoutStore();

const activePartsCount = computed(() => {
  return workoutStore.muscleGroups.filter((g) => hasPartWorkout(g.key)).length;
});

const hasPartWorkout = (groupKey) => {
  return workoutStore.todayExercises.some((ex) => ex.category === groupKey);
};

const getPartExercises = (groupKey) => {
  return workoutStore.todayExercises.filter((ex) => ex.category === groupKey);
};

const getPartPlanned = (groupKey) => {
  return getPartExercises(groupKey).reduce((sum, e) => sum + (Number(e.plannedSets) || 0), 0);
};

const getPartCompleted = (groupKey) => {
  return getPartExercises(groupKey).reduce((sum, e) => sum + (Number(e.completedSets) || 0), 0);
};

const getPartPercent = (groupKey) => {
  const planned = getPartPlanned(groupKey);
  if (!planned) return 0;
  return Math.min(100, Math.round((getPartCompleted(groupKey) / planned) * 100));
};

const fireConfetti = () => {
  confetti({
    particleCount: 120,
    spread: 80,
    origin: { y: 0.6 },
    colors: ['#10b981', '#34d399', '#059669', '#6ee7b7', '#fde047'],
  });
};
</script>
