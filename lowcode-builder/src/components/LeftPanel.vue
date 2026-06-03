<template>
  <div class="left-panel">
    <div class="panel-header">
      <h3>组件库</h3>
    </div>
    
    <div class="search-box">
      <input 
        v-model="searchText" 
        type="text" 
        placeholder="搜索组件..."
        class="search-input"
      />
      <span class="search-icon">🔍</span>
    </div>

    <div class="category-tabs">
      <button
        v-for="cat in categories"
        :key="cat.key"
        :class="['tab-btn', { active: activeCategory === cat.key }]"
        @click="activeCategory = cat.key"
      >
        <span class="tab-icon">{{ cat.icon }}</span>
        <span class="tab-name">{{ cat.name }}</span>
      </button>
    </div>

    <div class="component-list" @dragover.prevent>
      <div
        v-for="comp in filteredComponents"
        :key="comp.type"
        class="component-item"
        :class="{ 'is-favorite': store.isFavorite(comp.type) }"
        draggable="true"
        @dragstart="onDragStart($event, comp.type)"
        @click="onComponentClick(comp.type)"
      >
        <span class="comp-icon">{{ comp.icon }}</span>
        <span class="comp-name">{{ comp.name }}</span>
        <button 
          class="favorite-btn"
          @click.stop="store.toggleFavorite(comp.type)"
          :title="store.isFavorite(comp.type) ? '取消收藏' : '收藏'"
        >
          {{ store.isFavorite(comp.type) ? '⭐' : '☆' }}
        </button>
      </div>
      
      <div v-if="filteredComponents.length === 0" class="empty-tip">
        {{ activeCategory === 'favorite' ? '暂无收藏组件' : '未找到匹配组件' }}
      </div>
    </div>

    <div class="template-section">
      <div class="section-header" @click="templateExpanded = !templateExpanded">
        <span>📚 页面模板</span>
        <span class="expand-icon">{{ templateExpanded ? '▼' : '▶' }}</span>
      </div>
      
      <div v-show="templateExpanded" class="template-list">
        <div
          v-for="tpl in store.getAllTemplates()"
          :key="tpl.id"
          class="template-item"
          @click="applyTemplate(tpl)"
        >
          <span class="tpl-icon">{{ tpl.thumbnail }}</span>
          <div class="tpl-info">
            <div class="tpl-name">{{ tpl.name }}</div>
            <div class="tpl-desc">{{ tpl.description }}</div>
          </div>
          <button 
            v-if="!tpl.builtin"
            class="delete-tpl-btn"
            @click.stop="deleteTemplate(tpl.id)"
            title="删除模板"
          >
            ✕
          </button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed } from 'vue'
import { useEditorStore } from '@/stores/editor'
import { componentDefinitions, categories } from '@/data/components'

const store = useEditorStore()

const searchText = ref('')
const activeCategory = ref('basic')
const templateExpanded = ref(false)

const filteredComponents = computed(() => {
  let comps = []
  
  if (activeCategory.value === 'favorite') {
    comps = store.favorites.map(type => componentDefinitions[type]).filter(Boolean)
  } else {
    comps = Object.values(componentDefinitions).filter(
      c => c.category === activeCategory.value
    )
  }

  if (searchText.value) {
    const keyword = searchText.value.toLowerCase()
    comps = comps.filter(c => 
      c.name.toLowerCase().includes(keyword) || 
      c.type.toLowerCase().includes(keyword)
    )
  }

  return comps
})

function onDragStart(e, type) {
  e.dataTransfer.setData('componentType', type)
  e.dataTransfer.effectAllowed = 'copy'
}

function onComponentClick(type) {
  const comp = store.createComponent(type)
  if (comp) {
    store.selectComponent(comp.id)
  }
}

function applyTemplate(tpl) {
  if (confirm(`确定要套用模板「${tpl.name}」吗？当前画布内容将被替换。`)) {
    store.applyTemplate(tpl)
  }
}

function deleteTemplate(id) {
  if (confirm('确定要删除这个模板吗？')) {
    store.deleteUserTemplate(id)
  }
}
</script>

<style scoped>
.left-panel {
  width: 240px;
  height: 100%;
  background: #fff;
  border-right: 1px solid #e8e8e8;
  display: flex;
  flex-direction: column;
  overflow: hidden;
}

.panel-header {
  padding: 16px;
  border-bottom: 1px solid #f0f0f0;
}

.panel-header h3 {
  margin: 0;
  font-size: 16px;
  font-weight: 600;
  color: #333;
}

.search-box {
  position: relative;
  padding: 12px 16px;
  border-bottom: 1px solid #f0f0f0;
}

.search-input {
  width: 100%;
  height: 32px;
  padding: 0 32px 0 12px;
  border: 1px solid #d9d9d9;
  border-radius: 4px;
  font-size: 13px;
  transition: all 0.3s;
}

.search-input:focus {
  border-color: #1890ff;
  box-shadow: 0 0 0 2px rgba(24, 144, 255, 0.2);
}

.search-icon {
  position: absolute;
  right: 24px;
  top: 50%;
  transform: translateY(-50%);
  font-size: 14px;
  color: #bfbfbf;
}

.category-tabs {
  display: flex;
  flex-wrap: wrap;
  padding: 8px;
  gap: 4px;
  border-bottom: 1px solid #f0f0f0;
}

.tab-btn {
  flex: 1;
  min-width: 50px;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 2px;
  padding: 8px 4px;
  border-radius: 4px;
  font-size: 12px;
  color: #666;
  transition: all 0.2s;
  border: none;
  background: transparent;
  cursor: pointer;
}

.tab-btn:hover {
  background: #f5f5f5;
}

.tab-btn.active {
  background: #e6f7ff;
  color: #1890ff;
}

.tab-icon {
  font-size: 16px;
}

.tab-name {
  font-size: 11px;
}

.component-list {
  flex: 1;
  overflow-y: auto;
  padding: 8px;
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 8px;
  align-content: start;
}

.component-item {
  position: relative;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 4px;
  padding: 12px 8px;
  border: 1px solid #e8e8e8;
  border-radius: 6px;
  cursor: grab;
  transition: all 0.2s;
  background: #fff;
}

.component-item:hover {
  border-color: #1890ff;
  box-shadow: 0 2px 8px rgba(24, 144, 255, 0.15);
  transform: translateY(-2px);
}

.component-item:active {
  cursor: grabbing;
}

.component-item.is-favorite {
  border-color: #faad14;
}

.comp-icon {
  font-size: 24px;
}

.comp-name {
  font-size: 12px;
  color: #333;
  text-align: center;
}

.favorite-btn {
  position: absolute;
  top: 4px;
  right: 4px;
  width: 20px;
  height: 20px;
  font-size: 12px;
  opacity: 0;
  transition: opacity 0.2s;
  background: transparent;
  border: none;
  cursor: pointer;
}

.component-item:hover .favorite-btn {
  opacity: 1;
}

.empty-tip {
  grid-column: 1 / -1;
  text-align: center;
  padding: 40px 20px;
  color: #999;
  font-size: 13px;
}

.template-section {
  border-top: 1px solid #e8e8e8;
  max-height: 300px;
  display: flex;
  flex-direction: column;
}

.section-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 12px 16px;
  font-size: 13px;
  font-weight: 500;
  color: #333;
  cursor: pointer;
  background: #fafafa;
  transition: background 0.2s;
}

.section-header:hover {
  background: #f5f5f5;
}

.expand-icon {
  font-size: 10px;
  color: #999;
}

.template-list {
  flex: 1;
  overflow-y: auto;
  padding: 8px;
}

.template-item {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 10px;
  margin-bottom: 6px;
  border-radius: 6px;
  cursor: pointer;
  transition: all 0.2s;
  border: 1px solid transparent;
}

.template-item:hover {
  background: #f5f5f5;
  border-color: #e8e8e8;
}

.tpl-icon {
  font-size: 24px;
  flex-shrink: 0;
}

.tpl-info {
  flex: 1;
  min-width: 0;
}

.tpl-name {
  font-size: 13px;
  font-weight: 500;
  color: #333;
  margin-bottom: 2px;
}

.tpl-desc {
  font-size: 11px;
  color: #999;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.delete-tpl-btn {
  width: 20px;
  height: 20px;
  font-size: 12px;
  color: #ff4d4f;
  opacity: 0;
  transition: opacity 0.2s;
  background: transparent;
  border: none;
  cursor: pointer;
}

.template-item:hover .delete-tpl-btn {
  opacity: 1;
}
</style>
