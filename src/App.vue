<template>
  <div class="min-h-screen flex flex-col bg-gradient-to-br from-emerald-50 via-teal-50/40 to-green-100/50 text-slate-800">
    <!-- 顶部导航栏 -->
    <Navbar @open-share-modal="jsonModalOpen = true" />

    <!-- 主视图路由区域 -->
    <main class="flex-1">
      <router-view v-slot="{ Component }">
        <transition name="fade-slide" mode="out-in">
          <component :is="Component" />
        </transition>
      </router-view>
    </main>

    <!-- 底部简约版权与打气标语 -->
    <footer class="mt-auto py-6 border-t border-emerald-200/50 text-center text-xs text-slate-400">
      <p class="flex items-center justify-center space-x-1.5 font-medium">
        <span>🌱 MintFit 健身记录仪</span>
        <span>•</span>
        <span>浅绿清新，科学渐进超负荷</span>
      </p>
    </footer>

    <!-- 全局提取 JSON 弹窗 -->
    <JsonViewerModal
      :is-open="jsonModalOpen"
      @close="jsonModalOpen = false"
    />
  </div>
</template>

<script setup>
import { ref } from 'vue';
import Navbar from './components/Navbar.vue';
import JsonViewerModal from './components/JsonViewerModal.vue';

const jsonModalOpen = ref(false);
</script>

<style>
/* 页面路由切换平滑过渡动效 */
.fade-slide-enter-active,
.fade-slide-leave-active {
  transition: opacity 0.25s ease, transform 0.25s ease;
}

.fade-slide-enter-from {
  opacity: 0;
  transform: translateY(8px);
}

.fade-slide-leave-to {
  opacity: 0;
  transform: translateY(-8px);
}
</style>
