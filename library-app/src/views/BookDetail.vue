<template>
  <div class="book-detail-page">
    <NavBar title="图书详情" />
    
    <div v-if="book" class="detail-content">
      <div class="book-header">
        <img :src="book.cover" :alt="book.title" class="book-cover" />
        <div class="book-basic">
          <h1 class="book-title">{{ book.title }}</h1>
          <p class="book-author">作者：{{ book.author }}</p>
          <p class="book-publisher">出版社：{{ book.publisher }}</p>
          <p class="book-isbn">ISBN：{{ book.isbn }}</p>
          <div class="book-status">
            <span class="status-tag" :class="available > 0 ? 'available' : 'unavailable'">
              {{ available > 0 ? '可借' : '已借空' }}
            </span>
            <span class="stock-info">馆藏 {{ book.total }} 本 / 可借 {{ available }} 本</span>
          </div>
        </div>
      </div>

      <div class="info-section">
        <div class="section-title">
          <span class="title-bar"></span>
          <h3>图书简介</h3>
        </div>
        <div class="book-description">
          {{ book.description }}
        </div>
      </div>

      <div class="info-section">
        <div class="section-title">
          <span class="title-bar"></span>
          <h3>出版信息</h3>
        </div>
        <div class="info-grid">
          <div class="info-item">
            <span class="info-label">出版日期</span>
            <span class="info-value">{{ book.publishDate }}</span>
          </div>
          <div class="info-item">
            <span class="info-label">页数</span>
            <span class="info-value">{{ book.pages }} 页</span>
          </div>
          <div class="info-item">
            <span class="info-label">分类</span>
            <span class="info-value">{{ categoryName }}</span>
          </div>
          <div class="info-item">
            <span class="info-label">热度</span>
            <span class="info-value">{{ book.hot }}%</span>
          </div>
        </div>
      </div>

      <div class="bottom-space"></div>
    </div>

    <div class="bottom-bar">
      <button class="action-btn favorite-btn" :class="{ active: isFavorited }" @click="toggleFavorite">
        <span class="btn-icon">{{ isFavorited ? '❤️' : '🤍' }}</span>
        <span class="btn-text">{{ isFavorited ? '已收藏' : '收藏' }}</span>
      </button>
      <template v-if="isBorrowed && borrowRecord">
        <button 
          class="action-btn return-btn" 
          :class="{ disabled: returning }"
          @click="handleReturn"
        >
          <span v-if="returning" class="loading-dot"></span>
          <span v-else>归还</span>
        </button>
        <button 
          class="action-btn renew-btn" 
          :class="{ disabled: borrowRecord.renewCount >= 1 || renewing }"
          @click="handleRenew"
        >
          <span v-if="renewing" class="loading-dot"></span>
          <span v-else-if="borrowRecord.renewCount >= 1">已续借</span>
          <span v-else>续借</span>
        </button>
      </template>
      <button 
        v-else
        class="action-btn borrow-btn" 
        :class="{ disabled: available <= 0 || borrowing }"
        @click="handleBorrow"
      >
        <span v-if="borrowing" class="loading-dot"></span>
        <span v-else-if="available <= 0">已借空</span>
        <span v-else>立即借阅</span>
      </button>
    </div>

    <Toast v-model:visible="toastVisible" :message="toastMessage" :type="toastType" />
  </div>
</template>

<script setup>
import { ref, computed, onMounted, onUnmounted, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import NavBar from '../components/NavBar.vue'
import Toast from '../components/Toast.vue'
import { getBookById, categories } from '../data/books'
import { borrowBook, addFavorite, removeFavorite, isFavorite, isBookBorrowed, getBorrowRecords, returnBook, renewBook } from '../utils/storage'

const route = useRoute()
const router = useRouter()

const book = ref(null)
const isFavorited = ref(false)
const isBorrowed = ref(false)
const borrowRecord = ref(null)
const borrowing = ref(false)
const returning = ref(false)
const renewing = ref(false)
const toastVisible = ref(false)
const toastMessage = ref('')
const toastType = ref('info')

let borrowLock = false
let returnLock = false
let renewLock = false

const available = computed(() => {
  if (!book.value) return 0
  return book.value.total - book.value.borrowed
})

const categoryName = computed(() => {
  if (!book.value) return ''
  const cat = categories.find(c => c.id === book.value.category)
  return cat ? cat.name : ''
})

function showToast(message, type = 'info') {
  toastMessage.value = message
  toastType.value = type
  toastVisible.value = true
}

function toggleFavorite() {
  if (!book.value) return
  
  if (isFavorited.value) {
    const res = removeFavorite(book.value.id)
    if (res.success) {
      isFavorited.value = false
      showToast('已取消收藏', 'success')
    }
  } else {
    const res = addFavorite(book.value)
    if (res.success) {
      isFavorited.value = true
      showToast('收藏成功', 'success')
    }
  }
  
  window.dispatchEvent(new Event('favoriteUpdate'))
}

function handleBorrow() {
  if (!book.value || available <= 0 || isBorrowed.value || borrowLock || borrowing.value) return
  
  borrowLock = true
  borrowing.value = true
  
  setTimeout(() => {
    const res = borrowBook(book.value)
    borrowing.value = false
    borrowLock = false
    
    if (res.success) {
      book.value.borrowed += 1
      isBorrowed.value = true
      loadBorrowRecord()
      showToast('借阅成功', 'success')
      window.dispatchEvent(new Event('borrowUpdate'))
    } else {
      showToast(res.message, 'error')
    }
  }, 800)
}

function handleReturn() {
  if (!borrowRecord.value || returnLock || returning.value) return
  
  returnLock = true
  returning.value = true
  
  setTimeout(() => {
    const res = returnBook(borrowRecord.value.id)
    returning.value = false
    returnLock = false
    
    if (res.success) {
      book.value.borrowed = Math.max(0, book.value.borrowed - 1)
      isBorrowed.value = false
      borrowRecord.value = null
      showToast('归还成功', 'success')
      window.dispatchEvent(new Event('borrowUpdate'))
    } else {
      showToast(res.message, 'error')
    }
  }, 800)
}

function handleRenew() {
  if (!borrowRecord.value || borrowRecord.value.renewCount >= 1 || renewLock || renewing.value) return
  
  renewLock = true
  renewing.value = true
  
  setTimeout(() => {
    const res = renewBook(borrowRecord.value.id)
    renewing.value = false
    renewLock = false
    
    if (res.success) {
      borrowRecord.value = res.record
      showToast('续借成功，已延长30天', 'success')
      window.dispatchEvent(new Event('borrowUpdate'))
    } else {
      showToast(res.message, 'error')
    }
  }, 800)
}

function loadBorrowRecord() {
  if (!book.value) return
  const records = getBorrowRecords()
  borrowRecord.value = records.find(r => r.bookId === book.value.id && r.status === 'borrowing') || null
}

function loadBookData() {
  const bookId = route.params.id
  book.value = getBookById(bookId)
  isFavorited.value = isFavorite(bookId)
  isBorrowed.value = isBookBorrowed(bookId)
  loadBorrowRecord()
  
  if (!book.value) {
    showToast('图书不存在', 'error')
    setTimeout(() => router.back(), 1500)
  }
}

function onBorrowUpdate() {
  if (book.value) {
    isBorrowed.value = isBookBorrowed(book.value.id)
    loadBorrowRecord()
  }
}

onMounted(() => {
  loadBookData()
  window.addEventListener('borrowUpdate', onBorrowUpdate)
})

onUnmounted(() => {
  window.removeEventListener('borrowUpdate', onBorrowUpdate)
})

watch(() => route.params.id, () => {
  loadBookData()
})
</script>

<style scoped>
.book-detail-page {
  min-height: 100vh;
  background: #f5f6f8;
  padding-bottom: 70px;
}

.detail-content {
  padding-bottom: 20px;
}

.book-header {
  background: #fff;
  padding: 20px 16px;
  display: flex;
  gap: 16px;
}

.book-cover {
  width: 100px;
  height: 140px;
  object-fit: cover;
  border-radius: 8px;
  flex-shrink: 0;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
}

.book-basic {
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: 6px;
  overflow: hidden;
}

.book-title {
  font-size: 18px;
  font-weight: 600;
  color: #333;
  line-height: 1.3;
}

.book-author, .book-publisher, .book-isbn {
  font-size: 12px;
  color: #999;
}

.book-status {
  margin-top: 8px;
  display: flex;
  align-items: center;
  gap: 10px;
  flex-wrap: wrap;
}

.status-tag {
  font-size: 11px;
  padding: 2px 8px;
  border-radius: 4px;
  font-weight: 500;
}

.status-tag.available {
  background: #f6ffed;
  color: #52c41a;
}

.status-tag.unavailable {
  background: #fff1f0;
  color: #ff4d4f;
}

.stock-info {
  font-size: 11px;
  color: #999;
}

.info-section {
  background: #fff;
  margin-top: 10px;
  padding: 16px;
}

.section-title {
  display: flex;
  align-items: center;
  gap: 8px;
  margin-bottom: 12px;
}

.title-bar {
  width: 3px;
  height: 14px;
  background: linear-gradient(180deg, #4facfe, #00f2fe);
  border-radius: 2px;
}

.section-title h3 {
  font-size: 15px;
  font-weight: 600;
  color: #333;
}

.book-description {
  font-size: 13px;
  color: #666;
  line-height: 1.8;
  text-align: justify;
}

.info-grid {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 12px;
}

.info-item {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.info-label {
  font-size: 12px;
  color: #999;
}

.info-value {
  font-size: 13px;
  color: #333;
}

.bottom-space {
  height: 20px;
}

.bottom-bar {
  position: fixed;
  bottom: 0;
  left: 0;
  right: 0;
  background: #fff;
  padding: 10px 16px;
  padding-bottom: calc(10px + env(safe-area-inset-bottom));
  display: flex;
  gap: 12px;
  border-top: 1px solid #eee;
  z-index: 50;
}

.action-btn {
  flex: 1;
  height: 44px;
  border-radius: 22px;
  font-size: 15px;
  font-weight: 500;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 6px;
  transition: all 0.2s;
}

.favorite-btn {
  flex: 0 0 100px;
  background: #f5f6f8;
  color: #666;
  border: none;
}

.favorite-btn.active {
  color: #ff4d4f;
}

.favorite-btn:active {
  opacity: 0.8;
}

.borrow-btn {
  background: linear-gradient(135deg, #4facfe 0%, #00f2fe 100%);
  color: #fff;
  border: none;
}

.borrow-btn:active:not(.disabled) {
  opacity: 0.8;
}

.borrow-btn.disabled {
  background: #ccc;
  color: #999;
  cursor: not-allowed;
}

.return-btn {
  flex: 1;
  background: #f5f6f8;
  color: #666;
  border: none;
}

.return-btn:active:not(.disabled) {
  background: #e8e8e8;
}

.return-btn.disabled {
  background: #e8e8e8;
  color: #ccc;
  cursor: not-allowed;
}

.renew-btn {
  flex: 1;
  background: linear-gradient(135deg, #52c41a 0%, #95de64 100%);
  color: #fff;
  border: none;
}

.renew-btn:active:not(.disabled) {
  opacity: 0.8;
}

.renew-btn.disabled {
  background: #ccc;
  color: #999;
  cursor: not-allowed;
}

.btn-icon {
  font-size: 18px;
}

.btn-text {
  font-size: 13px;
}

.loading-dot {
  width: 16px;
  height: 16px;
  border: 2px solid rgba(255, 255, 255, 0.3);
  border-top-color: #fff;
  border-radius: 50%;
  animation: spin 0.8s linear infinite;
}

@keyframes spin {
  to { transform: rotate(360deg); }
}
</style>
