<template>
  <div class="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8">
    <!-- 头部横幅 -->
    <div class="relative rounded-3xl p-6 sm:p-8 bg-gradient-to-r from-emerald-500/20 via-teal-500/15 to-green-400/20 border border-emerald-300/80 backdrop-blur-xl shadow-xl shadow-emerald-500/5 mb-8">
      <div class="flex items-center space-x-2 text-emerald-800 text-xs font-bold uppercase tracking-wider mb-1.5">
        <Share2 class="w-4 h-4 text-emerald-600" />
        <span>DATA EXPORT & JSON SHARING</span>
      </div>
      <h1 class="text-2xl sm:text-4xl font-black text-slate-900 tracking-tight">
        训练数据分享与 JSON 导出
      </h1>
      <p class="text-xs sm:text-sm text-slate-600 mt-1 max-w-2xl font-medium">
        本页面将今日所有部位的训练动作、重量、已练/计划组数及训练心得整合为结构化 JSON 字符串。
      </p>
    </div>

    <!-- 主要内容区域：左侧数据摘要卡片，右侧 JSON 编辑/查看 -->
    <div class="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
      <!-- 左侧：战报简报卡片 -->
      <div class="glass-panel rounded-3xl p-6 border-emerald-200 space-y-4">
        <h3 class="text-base font-black text-slate-800 flex items-center space-x-2">
          <FileText class="w-5 h-5 text-emerald-600" />
          <span>今日训练概览</span>
        </h3>

        <div class="space-y-3 bg-emerald-50/70 p-4 rounded-2xl border border-emerald-100">
          <div class="flex justify-between text-xs">
            <span class="text-slate-500 font-medium">记录日期</span>
            <span class="font-bold text-slate-800">{{ workoutStore.currentDate }}</span>
          </div>
          <div class="flex justify-between text-xs">
            <span class="text-slate-500 font-medium">训练动作总计</span>
            <span class="font-bold text-emerald-700">{{ workoutStore.todayExercises.length }} 个</span>
          </div>
          <div class="flex justify-between text-xs">
            <span class="text-slate-500 font-medium">完成总组数</span>
            <span class="font-bold text-teal-700">{{ workoutStore.totalCompletedSets }} / {{ workoutStore.totalPlannedSets }} 组</span>
          </div>
          <div class="flex justify-between text-xs">
            <span class="text-slate-500 font-medium">总负荷估算</span>
            <span class="font-bold text-green-700">{{ workoutStore.totalVolumeTonnage }} kg</span>
          </div>
          <div class="flex justify-between text-xs">
            <span class="text-slate-500 font-medium">达成率</span>
            <span class="font-bold text-emerald-600">{{ workoutStore.completionRate }}%</span>
          </div>
        </div>

        <div class="pt-2">
          <label class="block text-xs font-bold text-slate-700 mb-2">
            导入外部训练 JSON：
          </label>
          <textarea
            v-model="importJsonText"
            rows="3"
            placeholder="粘贴外部导出的 JSON 字符串..."
            class="w-full p-2.5 rounded-xl bg-white border border-emerald-200 text-xs font-mono text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-emerald-500 mb-2"
          ></textarea>
          <button
            @click="handleImport"
            class="w-full py-2 rounded-xl btn-mint-subtle text-xs font-bold flex items-center justify-center space-x-1.5"
          >
            <Upload class="w-3.5 h-3.5" />
            <span>解析并导入训练数据</span>
          </button>
        </div>
      </div>

      <!-- 右侧：完整 JSON 字符串展示与一键操作 -->
      <div class="lg:col-span-2 glass-panel-glow rounded-3xl p-6 border-emerald-300 flex flex-col">
        <div class="flex items-center justify-between mb-3 pb-3 border-b border-emerald-200">
          <div class="flex items-center space-x-2">
            <Code2 class="w-5 h-5 text-emerald-600" />
            <span class="text-sm font-black text-slate-800">标准 JSON 字符串输出</span>
          </div>

          <div class="flex items-center space-x-2">
            <button
              @click="downloadJson"
              class="px-3 py-1.5 rounded-xl bg-white border border-emerald-200 hover:bg-emerald-50 text-emerald-800 text-xs font-bold flex items-center space-x-1 transition-all"
            >
              <Download class="w-3.5 h-3.5" />
              <span>下载 .json</span>
            </button>
            <button
              @click="copyJson"
              class="px-4 py-1.5 rounded-xl btn-mint-primary text-xs font-bold flex items-center space-x-1.5 shadow-md shadow-emerald-500/20"
            >
              <Copy v-if="!copied" class="w-3.5 h-3.5" />
              <Check v-else class="w-3.5 h-3.5 text-white" />
              <span>{{ copied ? '已复制！' : '一键复制 JSON' }}</span>
            </button>
          </div>
        </div>

        <!-- 代码查看框 -->
        <div class="flex-1 overflow-auto rounded-2xl bg-slate-900 border border-emerald-950 p-4 shadow-inner">
          <pre class="text-xs sm:text-sm font-mono text-emerald-400 whitespace-pre-wrap selection:bg-emerald-700 selection:text-white leading-relaxed">{{ jsonOutput }}</pre>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed } from 'vue';
import { useWorkoutStore } from '../stores/workoutStore';
import {
  Share2,
  FileText,
  Code2,
  Download,
  Copy,
  Check,
  Upload
} from 'lucide-vue-next';

const workoutStore = useWorkoutStore();
const copied = ref(false);
const importJsonText = ref('');

const jsonOutput = computed(() => {
  return JSON.stringify(workoutStore.shareableJsonObject, null, 2);
});

const copyJson = async () => {
  try {
    await navigator.clipboard.writeText(jsonOutput.value);
    copied.value = true;
    setTimeout(() => {
      copied.value = false;
    }, 2000);
  } catch (err) {
    console.error('Failed to copy: ', err);
  }
};

const downloadJson = () => {
  const blob = new Blob([jsonOutput.value], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `MintFit_Share_${workoutStore.currentDate}.json`;
  a.click();
  URL.revokeObjectURL(url);
};

const handleImport = () => {
  if (!importJsonText.value.trim()) {
    alert('请先粘贴有效的 JSON 字符串');
    return;
  }
  const result = workoutStore.importFromJson(importJsonText.value);
  alert(result.message);
  if (result.success) {
    importJsonText.value = '';
  }
};
</script>
