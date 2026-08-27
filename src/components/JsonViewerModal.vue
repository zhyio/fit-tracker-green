<template>
  <div
    v-if="isOpen"
    class="fixed inset-0 z-50 flex items-center justify-center p-4 bg-emerald-950/40 backdrop-blur-sm animate-fade-in"
    @click.self="close"
  >
    <div class="w-full max-w-2xl glass-panel-glow rounded-3xl p-6 sm:p-7 shadow-2xl border border-emerald-300 transform transition-all animate-scale-up flex flex-col max-h-[85vh]">
      <!-- 头部 -->
      <div class="flex items-center justify-between pb-3 border-b border-emerald-200/80">
        <div class="flex items-center space-x-2.5">
          <div class="w-8 h-8 rounded-xl bg-emerald-500 text-white flex items-center justify-center shadow-md shadow-emerald-500/30">
            <Code2 class="w-4 h-4" />
          </div>
          <div>
            <h3 class="text-base sm:text-lg font-bold text-slate-800">
              今日训练 JSON 字符串
            </h3>
            <p class="text-xs text-emerald-700/80 font-medium">
              可用于数据便携备份、API 互通或社交分享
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

      <!-- JSON 代码展示区域 -->
      <div class="my-4 flex-1 overflow-auto rounded-2xl bg-slate-900 border border-emerald-900/50 p-4 shadow-inner relative group">
        <pre class="text-xs sm:text-sm font-mono text-emerald-400 whitespace-pre-wrap selection:bg-emerald-700 selection:text-white leading-relaxed">{{ jsonFormatted }}</pre>
      </div>

      <!-- 底部操作按钮 -->
      <div class="flex items-center justify-between pt-3 border-t border-emerald-100">
        <span class="text-xs text-slate-500 font-medium hidden sm:inline">
          共 {{ workoutStore.todayExercises.length }} 项今日动作
        </span>

        <div class="flex items-center space-x-2.5">
          <button
            @click="downloadJson"
            class="px-3.5 py-2 rounded-xl bg-emerald-100 hover:bg-emerald-200 text-emerald-800 text-xs font-bold flex items-center space-x-1.5 transition-all"
          >
            <Download class="w-3.5 h-3.5" />
            <span>下载文件</span>
          </button>

          <button
            @click="copyJson"
            class="px-4 py-2 rounded-xl btn-mint-primary text-xs font-bold flex items-center space-x-1.5 shadow-md shadow-emerald-500/20"
          >
            <Copy v-if="!copied" class="w-3.5 h-3.5" />
            <Check v-else class="w-3.5 h-3.5 text-white" />
            <span>{{ copied ? '已复制到剪贴板！' : '一键复制 JSON' }}</span>
          </button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed } from 'vue';
import { useWorkoutStore } from '../stores/workoutStore';
import { Code2, X, Copy, Check, Download } from 'lucide-vue-next';

const props = defineProps({
  isOpen: Boolean,
});

const emit = defineEmits(['close']);
const workoutStore = useWorkoutStore();
const copied = ref(false);

const jsonFormatted = computed(() => {
  return JSON.stringify(workoutStore.shareableJsonObject, null, 2);
});

const close = () => {
  emit('close');
};

const copyJson = async () => {
  try {
    await navigator.clipboard.writeText(jsonFormatted.value);
    copied.value = true;
    setTimeout(() => {
      copied.value = false;
    }, 2000);
  } catch (err) {
    console.error('Failed to copy text: ', err);
  }
};

const downloadJson = () => {
  const blob = new Blob([jsonFormatted.value], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `MintFit_Workout_${workoutStore.currentDate}.json`;
  a.click();
  URL.revokeObjectURL(url);
};
</script>
