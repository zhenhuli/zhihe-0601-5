<template>
  <div class="overdue-page">
    <div class="page-header">
      <div class="header-icon">⏰</div>
      <h1 class="page-title">逾期提醒</h1>
      <p class="page-subtitle">请及时归还逾期图书，避免影响您的借阅权益</p>
    </div>

    <div class="stats-card">
      <div class="stat-item">
        <span class="stat-num">{{ overdueBooks.length }}</span>
        <span class="stat-label">逾期本数</span>
      </div>
      <div class="stat-divider"></div>
      <div class="stat-item">
        <span class="stat-num">{{ totalOverdueDays }}</span>
        <span class="stat-label">累计逾期天数</span>
      </div>
      <div class="stat-divider"></div>
      <div class="stat-item">
        <span class="stat-num">{{ maxOverdueDays }}</span>
        <span class="stat-label">最长逾期</span>
      </div>
    </div>

    <div class="warning-tips">
      <span class="tip-icon">💡</span>
      <div class="tip-content">
        <p class="tip-title">温馨提示</p>
        <ul class="tip-list">
          <li>• 逾期图书将产生逾期费用，每本每天 0.5 元</li>
          <li>• 逾期未还将暂停您的借阅权限</li>
          <li>• 如有特殊情况请联系图书馆管理员</li>
        </ul>
      </div>
    </div>

    <div class="section-title">
      <h3>逾期列表</h3>
    </div>

    <div class="overdue-list">
      <div v-if="loading" class="loading">
        <div class="loading-spinner"></div>
        <span>加载中...</span>
      </div>

      <div v-else-if="displayList.length === 0" class="empty">
        <span class="empty-icon">🎉</span>
        <span class="empty-text">暂无逾期图书</span>
        <span class="empty-tip">继续保持良好的借阅习惯哦</span>
      </div>

      <div 
        v-for="record in displayList" 
        :key="record.id" 
        class="overdue-card"
        @click="goDetail(record.bookId)"
      >
        <img :src="record.bookCover" :alt="record.bookTitle" class="book-cover" />
        <div class="book-info">
          <h4 class="book-title ellipsis-1">{{ record.bookTitle }}</h4>
          <p class="book-author ellipsis-1">{{ record.bookAuthor }}</p>
          
          <div class="overdue-info">
            <div class="info-row">
              <span class="info-label">应还日期</span>
              <span class="info-value text-red">{{ formatDate(record.dueDate) }}</span>
            </div>
            <div class="info-row">
              <span class="info-label">借阅日期</span>
              <span class="info-value">{{ formatDate(record.borrowDate) }}</span>
            </div>
          </div>

          <div class="overdue-badge">
            <span class="overdue-days">{{ record.overdueDays }}</span>
            <span class="overdue-text">天</span>
          </div>

          <div class="card-actions">
            <button class="action-btn renew-btn" :class="{ disabled: record.renewCount >= 1 || renewingId === record.id }" @click.stop="handleRenew(record)">
              <span v-if="renewingId === record.id" class="btn-loading"></span>
              <span v-else-if="record.renewCount >= 1">已续借</span>
              <span v-else>续借</span>
            </button>
            <button class="action-btn return-btn" @click.stop="handleReturn(record)">
              立即归还
            </button>
          </div>
        </div>
      </div>

      <div v-if="hasMore" class="load-more" @click="loadMore">
        加载更多
      </div>
      <div v-else-if="displayList.length > 0" class="no-more">
        没有更多了
      </div>
    </div>

    <Toast v-model:visible="toastVisible" :message="toastMessage" :type="toastType" />
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import Toast from '../components/Toast.vue'
import { getOverdueBooks, returnBook, renewBook } from '../utils/storage'

const router = useRouter()

const overdueBooks = ref([])
const displayList = ref([])
const loading = ref(false)
const page = ref(1)
const pageSize = 10
const renewingId = ref(null)
const toastVisible = ref(false)
const toastMessage = ref('')
const toastType = ref('info')

const hasMore = computed(() => {
  return displayList.value.length < overdueBooks.value.length
})

const totalOverdueDays = computed(() => {
  return overdueBooks.value.reduce((sum, book) => sum + book.overdueDays, 0)
})

const maxOverdueDays = computed(() => {
  if (overdueBooks.value.length === 0) return 0
  return Math.max(...overdueBooks.value.map(b => b.overdueDays))
})

let renewLock = false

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

function handleReturn(record) {
  const res = returnBook(record.id)
  if (res.success) {
    showToast('归还成功', 'success')
    loadOverdueBooks()
    window.dispatchEvent(new Event('borrowUpdate'))
  } else {
    showToast(res.message, 'error')
  }
}

function handleRenew(record) {
  if (record.renewCount >= 1 || renewLock || renewingId.value) return
  
  renewLock = true
  renewingId.value = record.id
  
  setTimeout(() => {
    const res = renewBook(record.id)
    renewingId.value = null
    renewLock = false
    
    if (res.success) {
      showToast('续借成功，已延长30天', 'success')
      loadOverdueBooks()
      window.dispatchEvent(new Event('borrowUpdate'))
    } else {
      showToast(res.message, 'error')
    }
  }, 800)
}

function loadMore() {
  page.value++
  const end = page.value * pageSize
  displayList.value = overdueBooks.value.slice(0, end)
}

function loadOverdueBooks() {
  overdueBooks.value = getOverdueBooks()
  displayList.value = overdueBooks.value.slice(0, page.value * pageSize)
}

onMounted(() => {
  loading.value = true
  setTimeout(() => {
    loadOverdueBooks()
    loading.value = false
  }, 300)
})
</script>

<style scoped>
.overdue-page {
  min-height: 100vh;
  background: #f5f6f8;
  padding-bottom: 70px;
}

.page-header {
  background: linear-gradient(135deg, #ff6b6b 0%, #ff8e53 100%);
  padding: 24px 20px 40px;
  color: #fff;
  text-align: center;
}

.header-icon {
  font-size: 48px;
  margin-bottom: 8px;
}

.page-title {
  font-size: 22px;
  font-weight: 600;
  margin-bottom: 6px;
}

.page-subtitle {
  font-size: 12px;
  opacity: 0.9;
}

.stats-card {
  display: flex;
  background: #fff;
  margin: -24px 16px 16px;
  border-radius: 12px;
  padding: 20px 0;
  position: relative;
  z-index: 10;
  box-shadow: 0 4px 20px rgba(0, 0, 0, 0.08);
}

.stat-item {
  flex: 1;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 4px;
}

.stat-num {
  font-size: 24px;
  font-weight: 700;
  color: #ff4d4f;
}

.stat-label {
  font-size: 11px;
  color: #999;
}

.stat-divider {
  width: 1px;
  background: #f0f0f0;
  margin: 4px 0;
}

.warning-tips {
  display: flex;
  gap: 12px;
  margin: 0 16px 16px;
  padding: 14px;
  background: #fffbe6;
  border-radius: 10px;
  border: 1px solid #ffe58f;
}

.tip-icon {
  font-size: 20px;
  flex-shrink: 0;
}

.tip-content {
  flex: 1;
}

.tip-title {
  font-size: 13px;
  font-weight: 500;
  color: #d48806;
  margin-bottom: 6px;
}

.tip-list {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.tip-list li {
  font-size: 11px;
  color: #ad6800;
  line-height: 1.6;
}

.section-title {
  padding: 8px 16px 12px;
}

.section-title h3 {
  font-size: 15px;
  font-weight: 600;
  color: #333;
}

.overdue-list {
  padding: 0 16px;
}

.overdue-card {
  display: flex;
  gap: 12px;
  background: #fff;
  border-radius: 12px;
  padding: 14px;
  margin-bottom: 12px;
  position: relative;
  border-left: 3px solid #ff4d4f;
}

.overdue-card:active {
  opacity: 0.8;
}

.book-cover {
  width: 70px;
  height: 98px;
  object-fit: cover;
  border-radius: 6px;
  flex-shrink: 0;
}

.book-info {
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: 6px;
  overflow: hidden;
  position: relative;
}

.book-title {
  font-size: 15px;
  font-weight: 500;
  color: #333;
  padding-right: 50px;
}

.book-author {
  font-size: 12px;
  color: #999;
}

.overdue-info {
  display: flex;
  flex-direction: column;
  gap: 3px;
  margin-top: 2px;
}

.info-row {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 11px;
}

.info-label {
  color: #bbb;
  flex-shrink: 0;
}

.info-value {
  color: #666;
}

.text-red {
  color: #ff4d4f !important;
  font-weight: 500;
}

.overdue-badge {
  position: absolute;
  top: 0;
  right: 0;
  display: flex;
  align-items: baseline;
  gap: 2px;
}

.overdue-days {
  font-size: 24px;
  font-weight: 700;
  color: #ff4d4f;
  line-height: 1;
}

.overdue-text {
  font-size: 12px;
  color: #ff4d4f;
}

.card-actions {
  display: flex;
  gap: 10px;
  margin-top: 8px;
}

.action-btn {
  flex: 1;
  height: 32px;
  border-radius: 16px;
  font-size: 12px;
  font-weight: 500;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 4px;
  transition: all 0.2s;
  border: none;
}

.renew-btn {
  background: #f5f6f8;
  color: #666;
}

.renew-btn:active:not(.disabled) {
  background: #e8e8e8;
}

.renew-btn.disabled {
  color: #ccc;
  cursor: not-allowed;
}

.return-btn {
  background: linear-gradient(135deg, #ff6b6b 0%, #ff8e53 100%);
  color: #fff;
}

.return-btn:active {
  opacity: 0.8;
}

.btn-loading {
  width: 12px;
  height: 12px;
  border: 2px solid #e0e0e0;
  border-top-color: #999;
  border-radius: 50%;
  animation: spin 0.8s linear infinite;
}

@keyframes spin {
  to { transform: rotate(360deg); }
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
  border-top-color: #ff6b6b;
  border-radius: 50%;
  animation: spin 0.8s linear infinite;
}

.empty {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 60px 20px;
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
  text-align: center;
  padding: 16px;
  font-size: 13px;
  color: #999;
}

.load-more {
  color: #ff6b6b;
}

.load-more:active {
  opacity: 0.7;
}
</style>
