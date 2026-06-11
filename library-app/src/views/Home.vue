<template>
  <div class="home-page">
    <div class="header">
      <div class="search-box" @click="goSearch">
        <span class="search-icon">🔍</span>
        <span class="search-placeholder">搜索书名、作者、ISBN</span>
      </div>
    </div>

    <div class="category-section">
      <div class="category-grid">
        <div 
          v-for="cat in categories" 
          :key="cat.id" 
          class="category-item"
          @click="goCategory(cat.id)"
        >
          <div class="cat-icon">{{ cat.icon }}</div>
          <span class="cat-name">{{ cat.name }}</span>
        </div>
      </div>
    </div>

    <div v-if="overdueBooks.length > 0" class="overdue-banner" @click="goOverdue">
      <span class="warning-icon">⏰</span>
      <span class="warning-text">您有 {{ overdueBooks.length }} 本图书已逾期，请及时归还</span>
      <span class="arrow">›</span>
    </div>

    <div class="section">
      <div class="section-title">
        <h3>🔥 新书上架</h3>
        <span class="more" @click="goSearch('new')">查看更多 ›</span>
      </div>
      <div class="book-grid">
        <BookCard v-for="book in newBooks" :key="book.id" :book="book" />
      </div>
    </div>

    <div class="section">
      <div class="section-title">
        <h3>📈 热门借阅</h3>
        <span class="more" @click="goSearch('hot')">查看更多 ›</span>
      </div>
      <div class="book-grid">
        <BookCard v-for="book in hotBooks" :key="book.id" :book="book" />
      </div>
    </div>

    <div class="bottom-space"></div>
  </div>
</template>

<script setup>
import { ref, onMounted, onUnmounted } from 'vue'
import { useRouter } from 'vue-router'
import { categories, getNewBooks, getHotBooks } from '../data/books'
import { getOverdueBooks } from '../utils/storage'
import BookCard from '../components/BookCard.vue'

const router = useRouter()
const newBooks = ref([])
const hotBooks = ref([])
const overdueBooks = ref([])

function goSearch(type) {
  if (type === 'new') {
    router.push('/search?type=new')
  } else if (type === 'hot') {
    router.push('/search?type=hot')
  } else {
    router.push('/search')
  }
}

function goCategory(id) {
  router.push(`/search?category=${id}`)
}

function goOverdue() {
  router.push('/overdue')
}

function updateOverdue() {
  overdueBooks.value = getOverdueBooks()
}

onMounted(() => {
  newBooks.value = getNewBooks(6)
  hotBooks.value = getHotBooks(6)
  updateOverdue()
  window.addEventListener('borrowUpdate', updateOverdue)
})

onUnmounted(() => {
  window.removeEventListener('borrowUpdate', updateOverdue)
})
</script>

<style scoped>
.home-page {
  min-height: 100vh;
  padding-bottom: 70px;
}

.header {
  background: linear-gradient(135deg, #4facfe 0%, #00f2fe 100%);
  padding: 20px 16px 24px;
}

.search-box {
  background: rgba(255, 255, 255, 0.95);
  height: 40px;
  border-radius: 20px;
  display: flex;
  align-items: center;
  padding: 0 16px;
  gap: 8px;
}

.search-icon {
  font-size: 16px;
}

.search-placeholder {
  color: #999;
  font-size: 14px;
  flex: 1;
}

.category-section {
  background: #fff;
  margin: -12px 12px 12px;
  border-radius: 12px;
  padding: 16px 8px;
  position: relative;
  z-index: 10;
  box-shadow: 0 2px 12px rgba(0, 0, 0, 0.06);
}

.category-grid {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 12px;
}

.category-item {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 6px;
  padding: 8px 0;
}

.category-item:active {
  opacity: 0.7;
}

.cat-icon {
  width: 44px;
  height: 44px;
  background: linear-gradient(135deg, #e0f7ff, #f0f9ff);
  border-radius: 12px;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 22px;
}

.cat-name {
  font-size: 12px;
  color: #666;
}

.overdue-banner {
  margin: 0 12px 12px;
  background: linear-gradient(135deg, #fff1f0, #ffebe9);
  border-radius: 10px;
  padding: 12px 14px;
  display: flex;
  align-items: center;
  gap: 8px;
  border: 1px solid #ffccc7;
}

.warning-icon {
  font-size: 18px;
}

.warning-text {
  flex: 1;
  font-size: 13px;
  color: #ff4d4f;
}

.arrow {
  color: #ff4d4f;
  font-size: 18px;
  font-weight: 300;
}

.section {
  background: #fff;
  margin: 0 12px 12px;
  border-radius: 12px;
  overflow: hidden;
}

.section-title {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 14px 14px 10px;
}

.section-title h3 {
  font-size: 15px;
  font-weight: 600;
  color: #333;
}

.more {
  font-size: 12px;
  color: #999;
}

.book-grid {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 10px;
  padding: 0 12px 14px;
}

.bottom-space {
  height: 20px;
}
</style>
