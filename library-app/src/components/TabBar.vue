<template>
  <div class="tab-bar">
    <div 
      v-for="item in tabs" 
      :key="item.path" 
      class="tab-item"
      :class="{ active: currentPath === item.path }"
      @click="goTo(item.path)"
    >
      <span class="tab-icon">{{ item.icon }}</span>
      <span class="tab-text">{{ item.name }}</span>
      <span v-if="item.badge && item.badge > 0" class="tab-badge">{{ item.badge > 99 ? '99+' : item.badge }}</span>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted, onUnmounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { getOverdueCount, getBorrowingCount } from '../utils/storage'

const route = useRoute()
const router = useRouter()
const overdueCount = ref(0)
const borrowingCount = ref(0)

const currentPath = computed(() => route.path)

const tabs = computed(() => [
  { path: '/', name: '首页', icon: '🏠', badge: 0 },
  { path: '/search', name: '检索', icon: '🔍', badge: 0 },
  { path: '/borrow', name: '借阅', icon: '📖', badge: borrowingCount.value },
  { path: '/shelf', name: '书架', icon: '📚', badge: 0 },
  { path: '/overdue', name: '逾期', icon: '⏰', badge: overdueCount.value }
])

function goTo(path) {
  if (currentPath.value !== path) {
    router.push(path)
  }
}

function updateCounts() {
  overdueCount.value = getOverdueCount()
  borrowingCount.value = getBorrowingCount()
}

onMounted(() => {
  updateCounts()
  window.addEventListener('storage', updateCounts)
  window.addEventListener('borrowUpdate', updateCounts)
  window.addEventListener('favoriteUpdate', updateCounts)
})

onUnmounted(() => {
  window.removeEventListener('storage', updateCounts)
  window.removeEventListener('borrowUpdate', updateCounts)
  window.removeEventListener('favoriteUpdate', updateCounts)
})
</script>

<style scoped>
.tab-bar {
  position: fixed;
  bottom: 0;
  left: 0;
  right: 0;
  height: 60px;
  background: #fff;
  display: flex;
  align-items: stretch;
  border-top: 1px solid #eee;
  z-index: 100;
  padding-bottom: env(safe-area-inset-bottom);
}

.tab-item {
  flex: 1;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  position: relative;
  transition: all 0.2s;
}

.tab-item:active {
  opacity: 0.7;
}

.tab-icon {
  font-size: 22px;
  line-height: 1;
  margin-bottom: 4px;
}

.tab-text {
  font-size: 11px;
  color: #999;
  line-height: 1;
}

.tab-item.active .tab-text {
  color: #4facfe;
  font-weight: 500;
}

.tab-item.active .tab-icon {
  transform: scale(1.1);
}

.tab-badge {
  position: absolute;
  top: 6px;
  right: 50%;
  transform: translateX(18px);
  min-width: 16px;
  height: 16px;
  padding: 0 4px;
  background: #ff4757;
  color: #fff;
  font-size: 10px;
  border-radius: 8px;
  display: flex;
  align-items: center;
  justify-content: center;
  line-height: 1;
}
</style>
