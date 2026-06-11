<template>
  <div class="borrow-page">
    <div class="page-header">
      <h1 class="page-title">我的借阅</h1>
      <p class="page-subtitle">共 {{ totalCount }} 本借阅记录</p>
    </div>

    <div class="tab-bar">
      <div 
        v-for="tab in tabs" 
        :key="tab.key" 
        class="tab-item"
        :class="{ active: activeTab === tab.key }"
        @click="switchTab(tab.key)"
      >
        {{ tab.name }}
        <span v-if="tab.count > 0" class="tab-count">{{ tab.count }}</span>
      </div>
    </div>

    <div class="tab-content">
      <div v-if="loading" class="loading">
        <div class="loading-spinner"></div>
        <span>加载中...</span>
      </div>

      <div v-else-if="displayList.length === 0" class="empty">
        <span class="empty-icon">{{ emptyIcon }}</span>
        <span class="empty-text">{{ emptyText }}</span>
      </div>

      <div v-else class="borrow-list">
        <div 
          v-for="record in displayList" 
          :key="record.id" 
          class="borrow-card"
          :class="{ overdue: record.overdueDays > 0 }"
          @click="goDetail(record.bookId)"
        >
          <img :src="record.bookCover" :alt="record.bookTitle" class="book-cover" />
          <div class="book-info">
            <h4 class="book-title ellipsis-1">{{ record.bookTitle }}</h4>
            <p class="book-author ellipsis-1">{{ record.bookAuthor }}</p>
            
            <div class="borrow-info">
              <div class="info-row">
                <span class="info-label">借阅日期</span>
                <span class="info-value">{{ formatDate(record.borrowDate) }}</span>
              </div>
              <div class="info-row">
                <span class="info-label">应还日期</span>
                <span class="info-value" :class="{ 'text-red': record.overdueDays > 0 }">
                  {{ formatDate(record.dueDate) }}
                </span>
              </div>
              <div v-if="record.status === 'returned'" class="info-row">
                <span class="info-label">归还日期</span>
                <span class="info-value">{{ formatDate(record.returnDate) }}</span>
              </div>
            </div>

            <div v-if="record.overdueDays > 0" class="overdue-tag">
              ⚠️ 已逾期 {{ record.overdueDays }} 天
            </div>

            <div v-if="record.status === 'borrowing'" class="card-actions">
              <button 
                class="action-btn return-btn"
                @click.stop="handleReturn(record)"
              >
                归还
              </button>
              <button 
                class="action-btn renew-btn"
                :class="{ disabled: record.renewCount >= 1 || renewingId === record.id }"
                @click.stop="handleRenew(record)"
              >
                <span v-if="renewingId === record.id" class="btn-loading"></span>
                <span v-else-if="record.renewCount >= 1">已续借</span>
                <span v-else>续借</span>
              </button>
            </div>

            <div v-if="record.status === 'returned'" class="returned-badge">
              ✓ 已归还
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
    </div>

    <Toast v-model:visible="toastVisible" :message="toastMessage" :type="toastType" />
  </div>
</template>

<script setup>
import { ref, computed, onMounted, onActivated, watch } from 'vue'
import { useRouter } from 'vue-router'
import Toast from '../components/Toast.vue'
import { getBorrowRecords, returnBook, renewBook } from '../utils/storage'

const router = useRouter()

const activeTab = ref('borrowing')
const allRecords = ref([])
const displayList = ref([])
const loading = ref(false)
const page = ref(1)
const pageSize = 10
const renewingId = ref(null)
const toastVisible = ref(false)
const toastMessage = ref('')
const toastType = ref('info')

const tabs = computed(() => [
  { key: 'borrowing', name: '在借', count: borrowingList.value.length },
  { key: 'overdue', name: '逾期', count: overdueList.value.length },
  { key: 'returned', name: '已归还', count: returnedList.value.length }
])

const totalCount = computed(() => allRecords.value.length)

const borrowingList = computed(() => {
  return allRecords.value.filter(r => {
    if (r.status !== 'borrowing') return false
    const dueDate = new Date(r.dueDate)
    return new Date() <= dueDate
  }).sort((a, b) => new Date(b.borrowDate) - new Date(a.borrowDate))
})

const overdueList = computed(() => {
  const now = new Date()
  return allRecords.value
    .filter(r => r.status === 'borrowing')
    .filter(r => now > new Date(r.dueDate))
    .map(r => {
      const dueDate = new Date(r.dueDate)
      const overdueDays = Math.floor((now - dueDate) / (1000 * 60 * 60 * 24))
      return { ...r, overdueDays }
    })
    .sort((a, b) => b.overdueDays - a.overdueDays)
})

const returnedList = computed(() => {
  return allRecords.value
    .filter(r => r.status === 'returned')
    .sort((a, b) => new Date(b.returnDate) - new Date(a.returnDate))
})

const currentList = computed(() => {
  switch (activeTab.value) {
    case 'borrowing': return borrowingList.value
    case 'overdue': return overdueList.value
    case 'returned': return returnedList.value
    default: return []
  }
})

const hasMore = computed(() => {
  return displayList.value.length < currentList.value.length
})

const emptyIcon = computed(() => {
  switch (activeTab.value) {
    case 'borrowing': return '📖'
    case 'overdue': return '⏰'
    case 'returned': return '📚'
    default: return '📭'
  }
})

const emptyText = computed(() => {
  switch (activeTab.value) {
    case 'borrowing': return '暂无在借图书'
    case 'overdue': return '暂无逾期图书'
    case 'returned': return '暂无归还记录'
    default: return '暂无数据'
  }
})

let renewLock = false

function switchTab(key) {
  if (activeTab.value === key) return
  activeTab.value = key
  page.value = 1
  loading.value = true
  
  setTimeout(() => {
    displayList.value = currentList.value.slice(0, pageSize)
    loading.value = false
  }, 200)
}

function loadMore() {
  page.value++
  const end = page.value * pageSize
  displayList.value = currentList.value.slice(0, end)
}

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
    loadRecords()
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
      loadRecords()
      window.dispatchEvent(new Event('borrowUpdate'))
    } else {
      showToast(res.message, 'error')
    }
  }, 800)
}

function loadRecords() {
  allRecords.value = getBorrowRecords()
  displayList.value = currentList.value.slice(0, page.value * pageSize)
}

onMounted(() => {
  loading.value = true
  setTimeout(() => {
    loadRecords()
    loading.value = false
  }, 300)
})

watch(activeTab, () => {
  page.value = 1
  displayList.value = currentList.value.slice(0, pageSize)
})
</script>

<style scoped>
.borrow-page {
  min-height: 100vh;
  background: #f5f6f8;
  padding-bottom: 70px;
}

.page-header {
  background: linear-gradient(135deg, #4facfe 0%, #00f2fe 100%);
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

.tab-bar {
  background: #fff;
  display: flex;
  margin: -16px 12px 0;
  border-radius: 12px;
  padding: 4px;
  position: relative;
  z-index: 10;
  box-shadow: 0 2px 12px rgba(0, 0, 0, 0.06);
}

.tab-item {
  flex: 1;
  height: 36px;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 4px;
  font-size: 13px;
  color: #666;
  border-radius: 8px;
  transition: all 0.2s;
}

.tab-item.active {
  background: linear-gradient(135deg, #4facfe 0%, #00f2fe 100%);
  color: #fff;
  font-weight: 500;
}

.tab-count {
  min-width: 18px;
  height: 18px;
  padding: 0 5px;
  background: #f5f6f8;
  border-radius: 9px;
  font-size: 11px;
  display: flex;
  align-items: center;
  justify-content: center;
}

.tab-item.active .tab-count {
  background: rgba(255, 255, 255, 0.3);
  color: #fff;
}

.tab-content {
  padding: 12px;
}

.borrow-list {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.borrow-card {
  display: flex;
  gap: 12px;
  background: #fff;
  border-radius: 12px;
  padding: 14px;
  position: relative;
  transition: all 0.2s;
}

.borrow-card:active {
  opacity: 0.8;
}

.borrow-card.overdue {
  border-left: 3px solid #ff4d4f;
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
}

.book-title {
  font-size: 15px;
  font-weight: 500;
  color: #333;
}

.book-author {
  font-size: 12px;
  color: #999;
}

.borrow-info {
  margin-top: 4px;
  display: flex;
  flex-direction: column;
  gap: 3px;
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

.overdue-tag {
  font-size: 11px;
  color: #ff4d4f;
  background: #fff1f0;
  padding: 3px 8px;
  border-radius: 4px;
  align-self: flex-start;
  margin-top: 2px;
}

.card-actions {
  display: flex;
  gap: 10px;
  margin-top: 8px;
}

.action-btn {
  flex: 1;
  height: 30px;
  border-radius: 15px;
  font-size: 12px;
  font-weight: 500;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 4px;
  transition: all 0.2s;
}

.return-btn {
  background: #f5f6f8;
  color: #666;
  border: none;
}

.return-btn:active {
  background: #e8e8e8;
}

.renew-btn {
  background: linear-gradient(135deg, #4facfe 0%, #00f2fe 100%);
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

.btn-loading {
  width: 12px;
  height: 12px;
  border: 2px solid rgba(255, 255, 255, 0.3);
  border-top-color: #fff;
  border-radius: 50%;
  animation: spin 0.8s linear infinite;
}

@keyframes spin {
  to { transform: rotate(360deg); }
}

.returned-badge {
  font-size: 11px;
  color: #52c41a;
  margin-top: auto;
  font-weight: 500;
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
  border-top-color: #4facfe;
  border-radius: 50%;
  animation: spin 0.8s linear infinite;
}

.empty {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 80px 20px;
  color: #999;
  gap: 12px;
}

.empty-icon {
  font-size: 48px;
}

.empty-text {
  font-size: 14px;
}

.load-more, .no-more {
  text-align: center;
  padding: 16px;
  font-size: 13px;
  color: #999;
}

.load-more {
  color: #4facfe;
}

.load-more:active {
  opacity: 0.7;
}
</style>
