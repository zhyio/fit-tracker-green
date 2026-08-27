<template>
  <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8">
    <!-- 顶部导航与部位标题卡片 -->
    <div
      class="relative rounded-3xl p-6 sm:p-8 bg-gradient-to-r from-emerald-500/20 via-teal-500/15 to-green-400/20 border border-emerald-300/80 backdrop-blur-xl shadow-xl shadow-emerald-500/5 mb-8"
    >
      <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div class="flex items-center space-x-2 text-emerald-800 text-xs font-bold uppercase tracking-wider mb-1.5">
            <router-link to="/today" class="hover:underline flex items-center">
              <span>今日看板</span>
            </router-link>
            <span>/</span>
            <span>分化部位详情</span>
          </div>
          <div class="flex items-center space-x-3">
            <h1 class="text-2xl sm:text-4xl font-black text-slate-900 tracking-tight flex items-center space-x-3">
              <span>{{ currentGroup?.name || '部位' }} 训练分化</span>
            </h1>
            <span class="text-xs px-2.5 py-1 rounded-full bg-emerald-100 text-emerald-800 font-bold border border-emerald-200">
              {{ currentGroup?.english }}
            </span>
          </div>
          <p class="text-xs sm:text-sm text-slate-600 mt-1 max-w-xl font-medium">
            {{ currentGroup?.desc }}。勾选即可出现在今日训练页面，实时修改组数与心得。
          </p>
        </div>

        <!-- 切换其他部位快捷胶囊 -->
        <div class="flex flex-wrap gap-1.5">
          <router-link
            v-for="part in workoutStore.muscleGroups"
            :key="part.key"
            :to="`/part/${part.key}`"
            class="px-3 py-1.5 rounded-xl text-xs font-bold transition-all"
            :class="part.key === partId ? 'bg-emerald-600 text-white shadow-md' : 'bg-white/80 border border-emerald-200 text-slate-700 hover:bg-emerald-50'"
          >
            {{ part.name }}
          </router-link>
        </div>
      </div>

      <!-- 搜索栏与新增动作操作区 -->
      <div class="mt-6 pt-4 border-t border-emerald-200/60 flex flex-col sm:flex-row items-center justify-between gap-3">
        <!-- 动作检索框 -->
        <div class="relative w-full sm:w-80">
          <Search class="w-4 h-4 text-emerald-600 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            v-model="searchQuery"
            type="text"
            placeholder="搜索该部位常见动作..."
            class="w-full pl-9 pr-4 py-2 rounded-xl bg-white/90 border border-emerald-200 text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 text-slate-800 placeholder-slate-400"
          />
          <button
            v-if="searchQuery"
            @click="searchQuery = ''"
            class="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
          >
            <X class="w-3.5 h-3.5" />
          </button>
        </div>

        <div class="flex items-center space-x-2 w-full sm:w-auto justify-end">
          <button
            @click="addModalOpen = true"
            class="w-full sm:w-auto px-4 py-2 rounded-xl btn-mint-primary text-xs font-bold flex items-center justify-center space-x-1.5 shadow-md shadow-emerald-500/20"
          >
            <Plus class="w-4 h-4" />
            <span>添加自定义动作</span>
          </button>
        </div>
      </div>
    </div>

    <!-- 动作卡片列表 -->
    <div v-if="filteredExercises.length > 0" class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-5">
      <ExerciseCard
        v-for="exercise in filteredExercises"
        :key="exercise.id"
        :exercise="exercise"
        @open-notes="handleOpenNotes"
        @delete="handleDelete"
      />
    </div>

    <!-- 搜索无结果 -->
    <div
      v-else
      class="text-center py-16 rounded-3xl glass-panel border border-emerald-200"
    >
      <div class="w-12 h-12 rounded-2xl bg-emerald-100 text-emerald-600 flex items-center justify-center mx-auto mb-3">
        <Search class="w-6 h-6" />
      </div>
      <h3 class="text-base font-bold text-slate-700 mb-1">
        未找到相关训练动作
      </h3>
      <p class="text-xs text-slate-400 mb-4">
        您可以尝试更改搜索词，或直接点击下方按钮自定义添加新动作。
      </p>
      <button
        @click="addModalOpen = true"
        class="px-4 py-2 rounded-xl btn-mint-primary text-xs font-bold inline-flex items-center space-x-1"
      >
        <Plus class="w-3.5 h-3.5" />
        <span>添加此动作到 {{ currentGroup?.name }}</span>
      </button>
    </div>

    <!-- 弹窗组件 -->
    <NotesModal
      :is-open="notesModalOpen"
      :exercise="selectedExerciseForNotes"
      @close="notesModalOpen = false"
    />

    <AddExerciseModal
      :is-open="addModalOpen"
      :category-key="partId"
      @close="addModalOpen = false"
    />
  </div>
</template>

<script setup>
import { ref, computed } from 'vue';
import { useRoute } from 'vue-router';
import { useWorkoutStore } from '../stores/workoutStore';
import ExerciseCard from '../components/ExerciseCard.vue';
import NotesModal from '../components/NotesModal.vue';
import AddExerciseModal from '../components/AddExerciseModal.vue';
import { Search, Plus, X } from 'lucide-vue-next';

const route = useRoute();
const workoutStore = useWorkoutStore();

const partId = computed(() => route.params.id || 'chest');
const searchQuery = ref('');
const notesModalOpen = ref(false);
const addModalOpen = ref(false);
const selectedExerciseForNotes = ref(null);

const currentGroup = computed(() => {
  return workoutStore.muscleGroups.find((g) => g.key === partId.value);
});

const filteredExercises = computed(() => {
  const list = workoutStore.exercisesByCategory(partId.value);
  if (!searchQuery.value.trim()) return list;
  const q = searchQuery.value.trim().toLowerCase();
  return list.filter(
    (e) =>
      e.name.toLowerCase().includes(q) ||
      (e.notes && e.notes.toLowerCase().includes(q))
  );
});

const handleOpenNotes = (exercise) => {
  selectedExerciseForNotes.value = exercise;
  notesModalOpen.value = true;
};

const handleDelete = (id) => {
  if (confirm('确定删除该自定义动作吗？')) {
    workoutStore.deleteCustomExercise(id);
  }
};
</script>
