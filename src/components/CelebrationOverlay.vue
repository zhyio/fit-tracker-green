<template>
  <div
    v-if="show"
    class="fixed inset-0 z-50 pointer-events-none flex items-center justify-center p-4"
  >
    <div class="pointer-events-auto glass-panel-glow rounded-3xl p-8 max-w-sm text-center shadow-2xl border-2 border-emerald-400 animate-bounce-subtle">
      <div class="w-16 h-16 rounded-full bg-gradient-to-tr from-emerald-500 to-teal-300 text-white flex items-center justify-center mx-auto mb-4 shadow-lg shadow-emerald-500/40">
        <Trophy class="w-8 h-8 animate-pulse" />
      </div>
      <h3 class="text-2xl font-black text-emerald-950 mb-1">
        今日训练大满贯！
      </h3>
      <p class="text-xs text-emerald-700 font-semibold mb-4">
        太棒了！所有计划组数已全部打卡完成，肌力拉满！
      </p>
      <button
        @click="$emit('close')"
        class="w-full py-2.5 rounded-xl btn-mint-primary font-bold text-sm shadow-md"
      >
        继续保持 💪
      </button>
    </div>
  </div>
</template>

<script setup>
import { Trophy } from 'lucide-vue-next';

defineProps({
  show: Boolean,
});

defineEmits(['close']);
</script>
