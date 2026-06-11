<template>
  <div class="shelf-page">
    <div class="page-header">
      <h1 class="page-title">书架收藏</h1>
      <p class="page-subtitle">共 {{ favorites.length }} 本收藏书籍</p>
    </div>

    <div v-if="favorites.length > 0" class="view-toggle">
      <div 
        class="toggle-btn" 
        :class="{ active: viewMode === 'grid' }"
        @click="viewMode = 'grid'"
      >
        网格
      </div>
      <div 
        class="toggle-btn" 
        :class="{ active: viewMode === 'list' }"
        @click="viewMode = 'list'"
      >
        列表
      </div>
    </div>

    <div class="shelf-content">
      <div v-if="loading" class="loading">
        <div class="loading-spinner"></div>
        <span>加载中...</span>
      </div>

      <div v-else-if="favorites.length === 0" class="empty">
        <span class="empty-icon">📚</span>
        <span class="empty-text">暂无收藏书籍</span>
        <span class="empty-tip">去首页发现好书吧</span>
      </div>

      <div v-else-if="viewMode === 'grid'" class="book-grid">
        <div class="book-item" v-for="item in displayFavorites" :key="item.bookId">
          <div class="book-cover-wrapper" @click="goDetail(item.bookId)">
            <img :src="item.bookCover" :alt="item.bookTitle" class="book-cover" />
            <div class="remove-btn" @click.stop="handleRemove(item.bookId)">
              <span>✕</span>
            </div>
          </div>
          <h4 class="book-title ellipsis-2">{{ item.bookTitle }}</h4>
          <p class="book-author ellipsis-1">{{ item.bookAuthor }}</p>
        </div>

        <div v-if="hasMore" class="load-more" @click="loadMore">
          加载更多
        </div>
      </div>

      <div v-else class="book-list">
        <div 
          v-for="item in displayFavorites" 
          :key="item.bookId" 
          class="list-item"
          @click="goDetail(item.bookId)"
        >
          <img :src="item.bookCover" :alt="item.bookTitle" class="list-cover" />
          <div class="list-info">
            <h4 class="list-title ellipsis-1">{{ item.bookTitle }}</h4>
            <p class="list-author ellipsis-1">{{ item.bookAuthor }}</p>
            <p class="list-date">收藏于 {{ formatDate(item.addDate) }}</p>
          </div>
          <button class="remove-btn-list" @click.stop="handleRemove(item.bookId)">
            取消收藏
          </button>
        </div>

        <div v-if="hasMore" class="load-more" @click="loadMore">
          加载更多
        </div>
        <div v-else-if="displayFavorites.length > 0" class="no-more">
          没有更多了
        </div>
      </div>
    </div>

    <Toast v-model:visible="toastVisible" :message="toastMessage" :type="toastType" />
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import Toast from '../components/Toast.vue'
import { getFavorites, removeFavorite } from '../utils/storage'

const router = useRouter()

const favorites = ref([])
const displayFavorites = ref([])
const viewMode = ref('grid')
const loading = ref(false)
const page = ref(1)
const pageSize = 12
const toastVisible = ref(false)
const toastMessage = ref('')
const toastType = ref('info')

const hasMore = computed(() => {
  return displayFavorites.value.length < favorites.value.length
})

function formatDate(dateStr) {
  if (!dateStr) return ''
  const date = new Date(dateStr)
  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  return `${year}-${month}-${day}`
}

function goDetail(bookId) {
  router.push(`/book/${bookId}`)
}

function showToast(message, type = 'info') {
  toastMessage.value = message
  toastType.value = type
  toastVisible.value = true
}

function handleRemove(bookId) {
  const res = removeFavorite(bookId)
  if (res.success) {
    showToast('已取消收藏', 'success')
    loadFavorites()
    window.dispatchEvent(new Event('favoriteUpdate'))
  }
}

function loadMore() {
  page.value++
  const end = page.value * pageSize
  displayFavorites.value = favorites.value.slice(0, end)
}

function loadFavorites() {
  favorites.value = getFavorites()
  displayFavorites.value = favorites.value.slice(0, page.value * pageSize)
}

onMounted(() => {
  loading.value = true
  setTimeout(() => {
    loadFavorites()
    loading.value = false
  }, 300)
})
</script>

<style scoped>
.shelf-page {
  min-height: 100vh;
  background: #f5f6f8;
  padding-bottom: 70px;
}

.page-header {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  padding: 24px 20px 32px;
  color: #fff;
}

.page-title {
  font-size: 22px;
  font-weight: 600;
  margin-bottom: 4px;
}

.page-subtitle {
  font-size: 13px;
  opacity: 0.9;
}

.view-toggle {
  display: flex;
  background: #fff;
  margin: -16px 12px 12px;
  border-radius: 12px;
  padding: 6px;
  position: relative;
  z-index: 10;
  box-shadow: 0 2px 12px rgba(0, 0, 0, 0.06);
}

.toggle-btn {
  flex: 1;
  height: 32px;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 13px;
  color: #999;
  border-radius: 8px;
  transition: all 0.2s;
}

.toggle-btn.active {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: #fff;
  font-weight: 500;
}

.shelf-content {
  padding: 0 12px;
}

.book-grid {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 12px;
}

.book-item {
  background: #fff;
  border-radius: 10px;
  overflow: hidden;
  padding-bottom: 8px;
}

.book-item:active {
  opacity: 0.8;
}

.book-cover-wrapper {
  position: relative;
  width: 100%;
  padding-top: 140%;
}

.book-cover {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.remove-btn {
  position: absolute;
  top: 6px;
  right: 6px;
  width: 22px;
  height: 22px;
  background: rgba(0, 0, 0, 0.5);
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  color: #fff;
  font-size: 12px;
  z-index: 10;
}

.remove-btn:active {
  background: rgba(0, 0, 0, 0.7);
}

.book-title {
  font-size: 12px;
  font-weight: 500;
  color: #333;
  line-height: 1.4;
  padding: 6px 8px 2px;
  height: 34px;
}

.book-author {
  font-size: 10px;
  color: #999;
  padding: 0 8px;
}

.book-list {
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.list-item {
  display: flex;
  gap: 12px;
  background: #fff;
  border-radius: 10px;
  padding: 12px;
  align-items: center;
}

.list-item:active {
  opacity: 0.8;
}

.list-cover {
  width: 60px;
  height: 84px;
  object-fit: cover;
  border-radius: 6px;
  flex-shrink: 0;
}

.list-info {
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: 4px;
  overflow: hidden;
}

.list-title {
  font-size: 14px;
  font-weight: 500;
  color: #333;
}

.list-author {
  font-size: 12px;
  color: #999;
}

.list-date {
  font-size: 11px;
  color: #bbb;
}

.remove-btn-list {
  flex-shrink: 0;
  height: 28px;
  padding: 0 12px;
  background: #f5f6f8;
  color: #666;
  font-size: 12px;
  border-radius: 14px;
  border: none;
}

.remove-btn-list:active {
  background: #e8e8e8;
}

.loading {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 10px;
  padding: 60px;
  color: #999;
  font-size: 14px;
}

.loading-spinner {
  width: 20px;
  height: 20px;
  border: 2px solid #e0e0e0;
  border-top-color: #667eea;
  border-radius: 50%;
  animation: spin 0.8s linear infinite;
}

@keyframes spin {
  to { transform: rotate(360deg); }
}

.empty {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 80px 20px;
  color: #999;
  gap: 8px;
}

.empty-icon {
  font-size: 48px;
}

.empty-text {
  font-size: 14px;
}

.empty-tip {
  font-size: 12px;
  color: #bbb;
}

.load-more, .no-more {
  grid-column: 1 / -1;
  text-align: center;
  padding: 16px;
  font-size: 13px;
  color: #999;
}

.load-more {
  color: #667eea;
}

.load-more:active {
  opacity: 0.7;
}
</style>
