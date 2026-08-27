<template>
  <div
    v-if="isOpen"
    class="fixed inset-0 z-50 flex items-center justify-center p-4 bg-emerald-950/40 backdrop-blur-sm animate-fade-in"
    @click.self="close"
  >
    <div class="w-full max-w-lg glass-panel-glow rounded-3xl p-6 sm:p-7 shadow-2xl border border-emerald-300 transform transition-all animate-scale-up">
      <!-- 头部 -->
      <div class="flex items-center justify-between mb-4 pb-3 border-b border-emerald-200/80">
        <div class="flex items-center space-x-2.5">
          <div class="w-8 h-8 rounded-xl bg-emerald-100 flex items-center justify-center text-emerald-700">
            <BookOpen class="w-4 h-4" />
          </div>
          <div>
            <h3 class="text-base sm:text-lg font-bold text-slate-800">
              训练心得与要点
            </h3>
            <p class="text-xs text-emerald-700/80 font-medium">
              {{ exercise?.name }}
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

      <!-- 心得输入区域 -->
      <div class="space-y-3">
        <label class="block text-xs font-bold text-slate-700">
          记录本次动作的发力感、泵感、角度要点或调整心得：
        </label>
        <textarea
          v-model="localNotes"
          rows="5"
          placeholder="例如：沉肩锁死肩胛骨，顶峰停顿1秒挤压中缝，下落3秒离心控制..."
          class="w-full p-3.5 rounded-2xl bg-white/90 border border-emerald-200 focus:border-emerald-500 focus:ring-4 focus:ring-emerald-500/20 text-sm text-slate-800 placeholder-slate-400 transition-all focus:outline-none"
        ></textarea>

        <!-- 快捷常用健身标签 -->
        <div>
          <span class="text-[11px] font-bold text-slate-500 block mb-1.5">快捷灵感词标签（点击追加）：</span>
          <div class="flex flex-wrap gap-1.5">
            <button
              v-for="tag in commonTags"
              :key="tag"
              @click="appendTag(tag)"
              class="px-2.5 py-1 rounded-lg text-xs bg-emerald-100/70 text-emerald-800 hover:bg-emerald-200 transition-colors font-medium border border-emerald-200"
            >
              + {{ tag }}
            </button>
          </div>
        </div>
      </div>

      <!-- 底部按钮 -->
      <div class="flex items-center justify-end space-x-3 mt-6 pt-3 border-t border-emerald-100">
        <button
          @click="close"
          class="px-4 py-2 rounded-xl text-sm font-semibold text-slate-600 hover:bg-emerald-50 transition-colors"
        >
          取消
        </button>
        <button
          @click="save"
          class="px-5 py-2 rounded-xl btn-mint-primary text-sm font-bold shadow-md shadow-emerald-500/20 flex items-center space-x-1.5"
        >
          <Check class="w-4 h-4" />
          <span>保存心得</span>
        </button>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, watch } from 'vue';
import { useWorkoutStore } from '../stores/workoutStore';
import { BookOpen, X, Check } from 'lucide-vue-next';

const props = defineProps({
  isOpen: Boolean,
  exercise: Object,
});

const emit = defineEmits(['close']);
const workoutStore = useWorkoutStore();

const localNotes = ref('');

const commonTags = [
  '顶峰收缩停顿',
  '离心慢放3秒',
  '沉肩锁背',
  '泵感极强',
  '突破大重量',
  '注意保护腰椎',
  '力竭递减组',
  '核心全程收紧'
];

watch(
  () => props.exercise,
  (newVal) => {
    localNotes.value = newVal?.notes || '';
  },
  { immediate: true }
);

const appendTag = (tag) => {
  if (localNotes.value && !localNotes.value.endsWith('，') && !localNotes.value.endsWith('。')) {
    localNotes.value += `，${tag}`;
  } else {
    localNotes.value += tag;
  }
};

const close = () => {
  emit('close');
};

const save = () => {
  if (props.exercise?.id) {
    workoutStore.updateExercise(props.exercise.id, {
      notes: localNotes.value.trim(),
    });
  }
  close();
};
</script>
