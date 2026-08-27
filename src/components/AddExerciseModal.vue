<template>
  <div
    v-if="isOpen"
    class="fixed inset-0 z-50 flex items-center justify-center p-4 bg-emerald-950/40 backdrop-blur-sm animate-fade-in"
    @click.self="close"
  >
    <div class="w-full max-w-md glass-panel-glow rounded-3xl p-6 sm:p-7 shadow-2xl border border-emerald-300 transform transition-all animate-scale-up">
      <!-- 头部 -->
      <div class="flex items-center justify-between mb-4 pb-3 border-b border-emerald-200/80">
        <div class="flex items-center space-x-2.5">
          <div class="w-8 h-8 rounded-xl bg-emerald-500 text-white flex items-center justify-center shadow-md shadow-emerald-500/30">
            <Plus class="w-4 h-4" />
          </div>
          <div>
            <h3 class="text-base sm:text-lg font-bold text-slate-800">
              添加自定义动作
            </h3>
            <p class="text-xs text-emerald-700/80 font-medium">
              归属部位: {{ currentGroupName }}
            </p>
          </div>
        </div>
        <button
          @click="close"
          class="p-1.5 rounded-xl hover:bg-emerald-100 text-slate-400 hover:text-slate-700 transition-colors"
        >
          <X class="w-5 h-5" />
        </button>
      </div>

      <!-- 表单内容 -->
      <form @submit.prevent="handleSubmit" class="space-y-4">
        <!-- 动作名称 -->
        <div>
          <label class="block text-xs font-bold text-slate-700 mb-1">
            动作名称 <span class="text-rose-500">*</span>
          </label>
          <input
            v-model="form.name"
            type="text"
            required
            placeholder="例如：上斜绳索飞鸟、史密斯早安挺身..."
            class="w-full px-3.5 py-2.5 rounded-xl bg-white border border-emerald-200 focus:border-emerald-500 focus:ring-4 focus:ring-emerald-500/20 text-sm text-slate-800 placeholder-slate-400 transition-all focus:outline-none"
          />
        </div>

        <!-- 初始参数配置 -->
        <div class="grid grid-cols-2 gap-3">
          <div>
            <label class="block text-xs font-bold text-slate-700 mb-1">
              默认计划组数
            </label>
            <input
              v-model.number="form.plannedSets"
              type="number"
              min="1"
              max="20"
              class="w-full px-3.5 py-2 rounded-xl bg-white border border-emerald-200 focus:border-emerald-500 text-sm font-bold text-slate-800 focus:outline-none"
            />
          </div>
          <div>
            <label class="block text-xs font-bold text-slate-700 mb-1">
              默认重量 (KG)
            </label>
            <input
              v-model.number="form.weight"
              type="number"
              step="0.5"
              min="0"
              class="w-full px-3.5 py-2 rounded-xl bg-white border border-emerald-200 focus:border-emerald-500 text-sm font-bold text-slate-800 focus:outline-none"
            />
          </div>
        </div>

        <!-- 动作心得/要点 -->
        <div>
          <label class="block text-xs font-bold text-slate-700 mb-1">
            动作心得或要点提示
          </label>
          <textarea
            v-model="form.notes"
            rows="2"
            placeholder="可填写该动作的握距、发力感受或器械调位..."
            class="w-full px-3.5 py-2 rounded-xl bg-white border border-emerald-200 focus:border-emerald-500 text-xs text-slate-800 placeholder-slate-400 focus:outline-none"
          ></textarea>
        </div>

        <!-- 是否立刻加入今日训练计划 -->
        <div class="flex items-center space-x-2 pt-1">
          <input
            id="addToToday"
            v-model="form.selectForToday"
            type="checkbox"
            class="w-4 h-4 rounded text-emerald-600 focus:ring-emerald-500 border-emerald-300"
          />
          <label for="addToToday" class="text-xs font-bold text-emerald-900 cursor-pointer">
            立即勾选加入今日训练计划
          </label>
        </div>

        <!-- 底部按钮 -->
        <div class="flex items-center justify-end space-x-3 pt-3 border-t border-emerald-100">
          <button
            type="button"
            @click="close"
            class="px-4 py-2 rounded-xl text-sm font-semibold text-slate-600 hover:bg-emerald-50"
          >
            取消
          </button>
          <button
            type="submit"
            class="px-5 py-2 rounded-xl btn-mint-primary text-sm font-bold shadow-md shadow-emerald-500/20"
          >
            确认添加
          </button>
        </div>
      </form>
    </div>
  </div>
</template>

<script setup>
import { reactive, computed, watch } from 'vue';
import { useWorkoutStore } from '../stores/workoutStore';
import { Plus, X } from 'lucide-vue-next';

const props = defineProps({
  isOpen: Boolean,
  categoryKey: String,
});

const emit = defineEmits(['close']);
const workoutStore = useWorkoutStore();

const form = reactive({
  name: '',
  plannedSets: 4,
  weight: 20,
  notes: '',
  selectForToday: true,
});

const currentGroupName = computed(() => {
  const g = workoutStore.muscleGroups.find((item) => item.key === props.categoryKey);
  return g ? g.name : '分化部位';
});

watch(
  () => props.isOpen,
  (val) => {
    if (val) {
      form.name = '';
      form.plannedSets = 4;
      form.weight = 20;
      form.notes = '';
      form.selectForToday = true;
    }
  }
);

const close = () => {
  emit('close');
};

const handleSubmit = () => {
  if (!form.name.trim()) return;

  workoutStore.addCustomExercise({
    name: form.name,
    category: props.categoryKey,
    plannedSets: form.plannedSets,
    weight: form.weight,
    notes: form.notes,
    selectForToday: form.selectForToday,
  });

  close();
};
</script>
