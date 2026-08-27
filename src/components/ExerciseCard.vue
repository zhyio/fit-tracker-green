<template>
  <div
    :class="[
      'group relative rounded-2xl p-4 sm:p-5 transition-all duration-300 border',
      isCompleted
        ? 'bg-gradient-to-br from-emerald-500/15 via-teal-500/10 to-emerald-100/40 border-emerald-400/80 shadow-glow-sm'
        : 'glass-panel hover:glass-panel-glow hover:-translate-y-1'
    ]"
  >
    <!-- 卡片上部：勾选/序号、动作名称与部位徽章 -->
    <div class="flex items-start justify-between gap-3 mb-3">
      <div class="flex items-start space-x-3 flex-1 min-w-0">
        <!-- 勾选加入今日训练 Checkbox -->
        <label class="relative flex items-center justify-center cursor-pointer mt-0.5 group/chk">
          <input
            type="checkbox"
            :checked="exercise.selectedToday"
            @change="toggleSelect"
            class="sr-only peer"
          />
          <div
            class="w-5 h-5 sm:w-6 sm:h-6 rounded-lg border-2 border-emerald-300 bg-white peer-checked:bg-emerald-500 peer-checked:border-emerald-500 flex items-center justify-center transition-all duration-200 shadow-sm peer-checked:shadow-glow-sm"
          >
            <Check
              v-if="exercise.selectedToday"
              class="w-3.5 h-3.5 sm:w-4 sm:h-4 text-white stroke-[3] animate-bounce-subtle"
            />
          </div>
        </label>

        <!-- 动作名称与信息 -->
        <div class="flex-1 min-w-0">
          <div class="flex items-center space-x-2">
            <h4
              class="text-sm sm:text-base font-bold text-slate-800 truncate group-hover:text-emerald-800 transition-colors"
              :title="exercise.name"
            >
              {{ exercise.name }}
            </h4>
            <span
              v-if="exercise.isCustom"
              class="text-[10px] bg-teal-100 text-teal-700 px-1.5 py-0.5 rounded font-medium"
            >
              自定义
            </span>
          </div>

          <div class="flex items-center space-x-2 mt-1">
            <span class="text-xs text-emerald-700/80 font-medium">
              {{ groupInfo?.name || '部位' }}
            </span>
            <span class="text-slate-300">•</span>
            <span class="text-xs text-slate-400">
              完成: {{ exercise.completedSets }} / {{ exercise.plannedSets }} 组
            </span>
          </div>
        </div>
      </div>

      <!-- 右上角完成状态徽标或快捷删除（自定义动作） -->
      <div class="flex items-center space-x-1">
        <span
          v-if="isCompleted"
          class="px-2 py-0.5 rounded-full bg-emerald-500 text-white text-[11px] font-black flex items-center space-x-1 shadow-sm"
        >
          <Sparkles class="w-3 h-3" />
          <span>达成</span>
        </span>
        <button
          v-if="exercise.isCustom"
          @click="$emit('delete', exercise.id)"
          class="text-slate-300 hover:text-rose-500 p-1 transition-colors"
          title="删除自定义动作"
        >
          <Trash2 class="w-3.5 h-3.5" />
        </button>
      </div>
    </div>

    <!-- 中部参数控制面板：重量输入与已练组数步进器 -->
    <div class="grid grid-cols-2 gap-2 sm:gap-3 my-3 bg-emerald-50/60 p-2.5 sm:p-3 rounded-xl border border-emerald-100/90">
      <!-- 训练重量设定 -->
      <div class="flex flex-col">
        <span class="text-[11px] font-semibold text-emerald-900/70 mb-1 flex items-center">
          <Weight class="w-3 h-3 mr-1 text-emerald-600" />
          训练重量 (KG)
        </span>
        <div class="flex items-center space-x-1 bg-white rounded-lg px-2 py-1 border border-emerald-200 shadow-inner">
          <input
            type="number"
            min="0"
            step="0.5"
            :value="exercise.weight"
            @change="onWeightChange"
            placeholder="0"
            class="w-full text-sm font-bold text-emerald-900 bg-transparent focus:outline-none"
          />
          <span class="text-[11px] text-slate-400 font-bold">kg</span>
        </div>
      </div>

      <!-- 计划总组数设定 -->
      <div class="flex flex-col">
        <span class="text-[11px] font-semibold text-emerald-900/70 mb-1 flex items-center">
          <Target class="w-3 h-3 mr-1 text-emerald-600" />
          计划组数
        </span>
        <div class="flex items-center space-x-1 bg-white rounded-lg px-2 py-1 border border-emerald-200 shadow-inner">
          <input
            type="number"
            min="1"
            max="30"
            :value="exercise.plannedSets"
            @change="onPlannedChange"
            class="w-full text-sm font-bold text-emerald-900 bg-transparent focus:outline-none"
          />
          <span class="text-[11px] text-slate-400 font-bold">组</span>
        </div>
      </div>
    </div>

    <!-- 底部组数进度步进操作栏 -->
    <div class="flex items-center justify-between pt-2 border-t border-emerald-100/80">
      <!-- 组数进度条展示 -->
      <div class="flex-1 mr-3">
        <div class="flex justify-between text-[11px] font-bold text-slate-600 mb-1">
          <span class="flex items-center space-x-1">
            <Flame class="w-3 h-3 text-amber-500" />
            <span>训练组数</span>
          </span>
          <span :class="isCompleted ? 'text-emerald-600' : 'text-slate-500'">
            {{ exercise.completedSets }} / {{ exercise.plannedSets }}
          </span>
        </div>
        <div class="w-full bg-emerald-100/80 h-2 rounded-full overflow-hidden">
          <div
            class="h-full bg-gradient-to-r from-emerald-400 to-emerald-600 transition-all duration-300 rounded-full"
            :style="{ width: `${progressPercent}%` }"
          ></div>
        </div>
      </div>

      <!-- +1 / -1 快速步进按钮 -->
      <div class="flex items-center space-x-1.5">
        <button
          @click="stepSets(-1)"
          :disabled="exercise.completedSets <= 0"
          class="w-7 h-7 sm:w-8 sm:h-8 rounded-lg bg-white border border-emerald-200 text-emerald-800 hover:bg-emerald-100 disabled:opacity-30 disabled:cursor-not-allowed flex items-center justify-center font-bold text-sm shadow-sm transition-all active:scale-95"
          title="减少一组"
        >
          <Minus class="w-3.5 h-3.5" />
        </button>

        <button
          @click="stepSets(1)"
          class="w-7 h-7 sm:w-8 sm:h-8 rounded-lg btn-mint-primary flex items-center justify-center font-bold text-sm shadow-sm transition-all active:scale-95"
          title="完成并增加一组"
        >
          <Plus class="w-3.5 h-3.5" />
        </button>
      </div>
    </div>

    <!-- 心得快捷预览 / 编辑胶囊 -->
    <div class="mt-3 pt-2 flex items-center justify-between text-xs">
      <div
        @click="$emit('open-notes', exercise)"
        class="flex-1 flex items-center space-x-1 text-slate-500 hover:text-emerald-700 cursor-pointer truncate py-1 px-2 rounded-lg hover:bg-emerald-50 transition-colors"
      >
        <BookOpen class="w-3.5 h-3.5 text-emerald-600 flex-shrink-0" />
        <span class="truncate italic">
          {{ exercise.notes ? exercise.notes : '点击添加训练心得与发力技巧...' }}
        </span>
      </div>
      <button
        @click="$emit('open-notes', exercise)"
        class="ml-2 text-[11px] text-emerald-600 font-bold hover:underline flex-shrink-0"
      >
        编辑心得
      </button>
    </div>
  </div>
</template>

<script setup>
import { computed } from 'vue';
import { useWorkoutStore } from '../stores/workoutStore';
import {
  Check,
  Plus,
  Minus,
  Sparkles,
  Weight,
  Target,
  Flame,
  BookOpen,
  Trash2
} from 'lucide-vue-next';

const props = defineProps({
  exercise: {
    type: Object,
    required: true,
  },
});

const emit = defineEmits(['open-notes', 'delete']);
const workoutStore = useWorkoutStore();

const groupInfo = computed(() => {
  return workoutStore.muscleGroups.find((g) => g.key === props.exercise.category);
});

const isCompleted = computed(() => {
  return (
    props.exercise.plannedSets > 0 &&
    props.exercise.completedSets >= props.exercise.plannedSets
  );
});

const progressPercent = computed(() => {
  if (!props.exercise.plannedSets) return 0;
  return Math.min(
    100,
    Math.round((props.exercise.completedSets / props.exercise.plannedSets) * 100)
  );
});

const toggleSelect = (e) => {
  workoutStore.toggleTodaySelection(props.exercise.id, e.target.checked);
};

const stepSets = (delta) => {
  workoutStore.stepCompletedSets(props.exercise.id, delta);
};

const onWeightChange = (e) => {
  workoutStore.updateExercise(props.exercise.id, {
    weight: parseFloat(e.target.value) || 0,
  });
};

const onPlannedChange = (e) => {
  workoutStore.updateExercise(props.exercise.id, {
    plannedSets: Math.max(1, parseInt(e.target.value) || 1),
  });
};
</script>
