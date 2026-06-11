<template>
  <div class="book-card" @click="goDetail">
    <div class="book-cover">
      <img :src="book.cover" :alt="book.title" />
      <span v-if="book.isNew" class="new-tag">新书</span>
      <span v-if="available <= 0" class="sold-out">已借空</span>
    </div>
    <div class="book-info">
      <h4 class="book-title ellipsis-2">{{ book.title }}</h4>
      <p class="book-author ellipsis-1">{{ book.author }}</p>
      <div class="book-bottom">
        <span class="available" :class="{ low: available <= 2 }">
          可借 {{ available }} 本
        </span>
      </div>
    </div>
  </div>
</template>

<script setup>
import { computed } from 'vue'
import { useRouter } from 'vue-router'

const props = defineProps({
  book: {
    type: Object,
    required: true
  }
})

const router = useRouter()

const available = computed(() => props.book.total - props.book.borrowed)

function goDetail() {
  router.push(`/book/${props.book.id}`)
}
</script>

<style scoped>
.book-card {
  background: #fff;
  border-radius: 12px;
  overflow: hidden;
  transition: transform 0.2s;
}

.book-card:active {
  transform: scale(0.98);
}

.book-cover {
  position: relative;
  width: 100%;
  padding-top: 140%;
  background: #f0f0f0;
}

.book-cover img {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.new-tag {
  position: absolute;
  top: 8px;
  left: 8px;
  background: linear-gradient(135deg, #ff6b6b, #ff8e53);
  color: #fff;
  font-size: 10px;
  padding: 2px 8px;
  border-radius: 10px;
  line-height: 1.4;
}

.sold-out {
  position: absolute;
  top: 50%;
  left: 50%;
  transform: translate(-50%, -50%);
  background: rgba(0, 0, 0, 0.6);
  color: #fff;
  font-size: 12px;
  padding: 6px 12px;
  border-radius: 4px;
}

.book-info {
  padding: 10px;
}

.book-title {
  font-size: 13px;
  font-weight: 500;
  color: #333;
  line-height: 1.4;
  height: 36px;
  margin-bottom: 4px;
}

.book-author {
  font-size: 11px;
  color: #999;
  margin-bottom: 8px;
}

.book-bottom {
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.available {
  font-size: 11px;
  color: #52c41a;
}

.available.low {
  color: #fa8c16;
}
</style>
