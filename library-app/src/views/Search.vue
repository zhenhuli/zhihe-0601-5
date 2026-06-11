<template>
  <div class="search-page">
    <div class="search-header">
      <div class="search-bar">
        <span class="search-icon">🔍</span>
        <input 
          ref="searchInput"
          v-model="keyword" 
          type="text" 
          placeholder="搜索书名、作者、ISBN"
          @input="onSearchInput"
          @keyup.enter="doSearch"
        />
        <span v-if="keyword" class="clear-btn" @click="clearKeyword">✕</span>
      </div>
      <span class="cancel-btn" @click="goBack">取消</span>
    </div>

    <div class="search-content">
      <div v-if="hotCategories.length > 0" class="history-section">
        <div class="history-title">热门分类</div>
        <div class="tag-list">
          <span 
            v-for="cat in hotCategories" 
            :key="cat.id" 
            class="tag"
            :class="{ active: activeCategory === cat.id }"
            @click="searchByCategory(cat.id)"
          >
            {{ cat.icon }} {{ cat.name }}
          </span>
        </div>
      </div>

      <div v-if="!hasSearched && searchHistory.length > 0" class="history-section">
        <div class="history-title">
          <span>搜索历史</span>
          <span class="clear-history" @click="clearHistory">清空</span>
        </div>
        <div class="tag-list">
          <span 
            v-for="(item, index) in searchHistory" 
            :key="index" 
            class="tag history-tag"
            @click="searchKeyword(item)"
          >
            {{ item }}
          </span>
        </div>
      </div>

      <div v-if="hasSearched" class="search-results">
        <div v-if="loading" class="loading">
          <div class="loading-spinner"></div>
          <span>搜索中...</span>
        </div>

        <div v-else-if="results.length === 0" class="empty">
          <span class="empty-icon">📭</span>
          <span class="empty-text">未找到相关图书</span>
        </div>

        <div v-else class="result-list">
          <div 
            v-for="book in displayResults" 
            :key="book.id" 
            class="result-item"
            @click="goDetail(book.id)"
          >
            <img :src="book.cover" :alt="book.title" class="result-cover" />
            <div class="result-info">
              <h4 class="result-title ellipsis-1">{{ book.title }}</h4>
              <p class="result-author ellipsis-1">{{ book.author }}</p>
              <p class="result-desc ellipsis-2">{{ book.description }}</p>
              <div class="result-meta">
                <span class="meta-tag" :class="{ low: (book.total - book.borrowed) <= 2 }">
                  可借 {{ book.total - book.borrowed }} 本
                </span>
                <span class="meta-isbn">ISBN: {{ book.isbn }}</span>
              </div>
            </div>
          </div>

          <div v-if="hasMore" class="load-more" @click="loadMore">
            加载更多
          </div>
          <div v-else-if="displayResults.length > 0" class="no-more">
            没有更多了
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted, watch } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import { searchBooks, categories, getBooksByCategory, getNewBooks, getHotBooks } from '../data/books'

const router = useRouter()
const route = useRoute()

const keyword = ref('')
const results = ref([])
const displayResults = ref([])
const loading = ref(false)
const hasSearched = ref(false)
const activeCategory = ref('')
const page = ref(1)
const pageSize = 10
const searchHistory = ref([])
const searchInput = ref(null)

const hotCategories = computed(() => categories.slice(0, 8))

const hasMore = computed(() => {
  return displayResults.value.length < results.value.length
})

let searchTimer = null

function onSearchInput() {
  if (searchTimer) clearTimeout(searchTimer)
  
  if (!keyword.value.trim()) {
    hasSearched.value = false
    results.value = []
    displayResults.value = []
    return
  }
  
  searchTimer = setTimeout(() => {
    doSearch()
  }, 300)
}

function doSearch() {
  const kw = keyword.value.trim()
  if (!kw) return
  
  loading.value = true
  hasSearched.value = true
  activeCategory.value = ''
  
  setTimeout(() => {
    results.value = searchBooks(kw)
    page.value = 1
    displayResults.value = results.value.slice(0, pageSize)
    loading.value = false
    
    addToHistory(kw)
  }, 500)
}

function searchKeyword(kw) {
  keyword.value = kw
  doSearch()
}

function searchByCategory(id) {
  keyword.value = ''
  activeCategory.value = id
  hasSearched.value = true
  loading.value = true
  
  setTimeout(() => {
    results.value = getBooksByCategory(id)
    page.value = 1
    displayResults.value = results.value.slice(0, pageSize)
    loading.value = false
  }, 300)
}

function clearKeyword() {
  keyword.value = ''
  hasSearched.value = false
  activeCategory.value = ''
  results.value = []
  displayResults.value = []
  searchInput.value?.focus()
}

function goBack() {
  router.back()
}

function goDetail(id) {
  router.push(`/book/${id}`)
}

function loadMore() {
  page.value++
  const end = page.value * pageSize
  displayResults.value = results.value.slice(0, end)
}

function addToHistory(kw) {
  const history = searchHistory.value.filter(h => h !== kw)
  history.unshift(kw)
  searchHistory.value = history.slice(0, 10)
  localStorage.setItem('search_history', JSON.stringify(searchHistory.value))
}

function clearHistory() {
  searchHistory.value = []
  localStorage.removeItem('search_history')
}

onMounted(() => {
  const history = localStorage.getItem('search_history')
  if (history) {
    searchHistory.value = JSON.parse(history)
  }
  
  const queryCategory = route.query.category
  const queryType = route.query.type
  
  if (queryCategory) {
    searchByCategory(queryCategory)
  } else if (queryType === 'new') {
    hasSearched.value = true
    loading.value = true
    setTimeout(() => {
      results.value = getNewBooks(20)
      page.value = 1
      displayResults.value = results.value.slice(0, pageSize)
      loading.value = false
    }, 300)
  } else if (queryType === 'hot') {
    hasSearched.value = true
    loading.value = true
    setTimeout(() => {
      results.value = getHotBooks(20)
      page.value = 1
      displayResults.value = results.value.slice(0, pageSize)
      loading.value = false
    }, 300)
  }
})
</script>

<style scoped>
.search-page {
  min-height: 100vh;
  background: #f5f6f8;
}

.search-header {
  position: sticky;
  top: 0;
  background: #fff;
  padding: 8px 12px;
  display: flex;
  align-items: center;
  gap: 10px;
  z-index: 100;
  border-bottom: 1px solid #f0f0f0;
}

.search-bar {
  flex: 1;
  background: #f5f6f8;
  height: 36px;
  border-radius: 18px;
  display: flex;
  align-items: center;
  padding: 0 12px;
  gap: 8px;
}

.search-icon {
  font-size: 14px;
  opacity: 0.6;
}

.search-bar input {
  flex: 1;
  background: transparent;
  font-size: 14px;
  color: #333;
}

.clear-btn {
  font-size: 12px;
  color: #ccc;
  width: 18px;
  height: 18px;
  display: flex;
  align-items: center;
  justify-content: center;
  background: #ddd;
  border-radius: 50%;
  color: #fff;
}

.cancel-btn {
  font-size: 14px;
  color: #4facfe;
  flex-shrink: 0;
}

.search-content {
  padding: 12px;
}

.history-section {
  margin-bottom: 20px;
}

.history-title {
  font-size: 14px;
  font-weight: 500;
  color: #333;
  margin-bottom: 12px;
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.clear-history {
  font-size: 12px;
  color: #999;
  font-weight: normal;
}

.tag-list {
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
}

.tag {
  background: #fff;
  padding: 6px 14px;
  border-radius: 16px;
  font-size: 13px;
  color: #666;
  border: 1px solid #eee;
}

.tag:active {
  background: #f0f9ff;
  border-color: #4facfe;
  color: #4facfe;
}

.tag.active {
  background: linear-gradient(135deg, #4facfe 0%, #00f2fe 100%);
  border-color: transparent;
  color: #fff;
  font-weight: 500;
}

.history-tag {
  background: #f5f6f8;
  border-color: transparent;
}

.result-list {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.result-item {
  display: flex;
  gap: 12px;
  background: #fff;
  border-radius: 10px;
  padding: 12px;
}

.result-item:active {
  opacity: 0.8;
}

.result-cover {
  width: 80px;
  height: 112px;
  object-fit: cover;
  border-radius: 6px;
  flex-shrink: 0;
}

.result-info {
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: 4px;
  overflow: hidden;
}

.result-title {
  font-size: 15px;
  font-weight: 500;
  color: #333;
}

.result-author {
  font-size: 12px;
  color: #999;
}

.result-desc {
  font-size: 12px;
  color: #666;
  line-height: 1.5;
  flex: 1;
}

.result-meta {
  display: flex;
  align-items: center;
  gap: 10px;
}

.meta-tag {
  font-size: 11px;
  color: #52c41a;
  background: #f6ffed;
  padding: 2px 8px;
  border-radius: 4px;
}

.meta-tag.low {
  color: #fa8c16;
  background: #fff7e6;
}

.meta-isbn {
  font-size: 11px;
  color: #bbb;
}

.loading {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 10px;
  padding: 40px;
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

@keyframes spin {
  to { transform: rotate(360deg); }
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
</style>
