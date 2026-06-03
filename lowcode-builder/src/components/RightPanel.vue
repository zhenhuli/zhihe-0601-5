<template>
  <div class="right-panel">
    <div class="panel-header">
      <h3>属性配置</h3>
    </div>

    <div v-if="!store.currentComponent" class="empty-panel">
      <div class="empty-icon">🎯</div>
      <div class="empty-text">请选择画布中的组件</div>
      <div class="empty-hint">点击画布中的任意组件进行属性配置</div>
    </div>

    <div v-else class="config-content">
      <div class="comp-info">
        <span class="comp-icon">{{ componentDef.icon }}</span>
        <div class="comp-meta">
          <div class="comp-name">{{ componentDef.name }}</div>
          <div class="comp-id">ID: {{ store.currentComponent.id }}</div>
        </div>
        <div class="comp-actions">
          <button 
            class="action-btn" 
            :class="{ locked: store.currentComponent.locked }"
            @click="store.toggleLock(store.currentComponent.id)"
            :title="store.currentComponent.locked ? '解锁' : '锁定'"
          >
            {{ store.currentComponent.locked ? '🔒' : '🔓' }}
          </button>
          <button 
            class="action-btn"
            @click="store.duplicateComponent(store.currentComponent.id)"
            title="复制"
          >
            📋
          </button>
          <button 
            class="action-btn delete"
            @click="store.removeComponent(store.currentComponent.id)"
            title="删除"
          >
            🗑️
          </button>
        </div>
      </div>

      <div class="config-tabs">
        <button 
          v-for="tab in tabs" 
          :key="tab.key"
          :class="['tab-btn', { active: activeTab === tab.key }]"
          @click="activeTab = tab.key"
        >
          {{ tab.label }}
        </button>
      </div>

      <div class="config-body">
        <div v-show="activeTab === 'props'" class="config-section">
          <template v-if="componentDef.propConfig && componentDef.propConfig.length">
            <div 
              v-for="item in componentDef.propConfig" 
              :key="item.key"
              class="config-item"
            >
              <label class="config-label">{{ item.label }}</label>
              <div class="config-control">
                <template v-if="item.type === 'input'">
                  <input 
                    type="text" 
                    :value="store.currentComponent.props[item.key]"
                    @input="updateProp(item.key, $event.target.value)"
                    class="config-input"
                    :disabled="store.currentComponent.locked"
                  />
                </template>
                
                <template v-else-if="item.type === 'textarea'">
                  <textarea 
                    :value="store.currentComponent.props[item.key]"
                    @input="updateProp(item.key, $event.target.value)"
                    class="config-textarea"
                    :disabled="store.currentComponent.locked"
                    rows="3"
                  ></textarea>
                </template>
                
                <template v-else-if="item.type === 'number'">
                  <input 
                    type="number" 
                    :value="store.currentComponent.props[item.key]"
                    @input="updateProp(item.key, Number($event.target.value))"
                    class="config-input"
                    :disabled="store.currentComponent.locked"
                  />
                </template>
                
                <template v-else-if="item.type === 'select'">
                  <select 
                    :value="store.currentComponent.props[item.key]"
                    @change="updateProp(item.key, $event.target.value)"
                    class="config-select"
                    :disabled="store.currentComponent.locked"
                  >
                    <option 
                      v-for="opt in item.options" 
                      :key="opt.value" 
                      :value="opt.value"
                    >
                      {{ opt.label }}
                    </option>
                  </select>
                </template>
                
                <template v-else-if="item.type === 'switch'">
                  <button 
                    :class="['switch-btn', { active: store.currentComponent.props[item.key] }]"
                    @click="updateProp(item.key, !store.currentComponent.props[item.key])"
                    :disabled="store.currentComponent.locked"
                  >
                    <span class="switch-dot"></span>
                  </button>
                </template>
                
                <template v-else-if="item.type === 'event'">
                  <div class="event-config">
                    <select 
                      :value="getEventAction(item.key)"
                      @change="updateEvent(item.key, $event.target.value)"
                      class="config-select"
                      :disabled="store.currentComponent.locked"
                    >
                      <option value="">无动作</option>
                      <option value="link">跳转链接</option>
                      <option value="alert">弹窗提示</option>
                      <option value="custom">自定义代码</option>
                    </select>
                  </div>
                </template>
              </div>
            </div>
          </template>
          <div v-else class="no-config">该组件暂无属性配置</div>
        </div>

        <div v-show="activeTab === 'style'" class="config-section">
          <template v-if="componentDef.styleConfig && componentDef.styleConfig.length">
            <div 
              v-for="group in componentDef.styleConfig" 
              :key="group.group"
              class="style-group"
            >
              <div class="group-title" @click="toggleGroup(group.group)">
                <span>{{ group.group }}</span>
                <span class="expand-icon">{{ expandedGroups[group.group] ? '▼' : '▶' }}</span>
              </div>
              
              <div v-show="expandedGroups[group.group]" class="group-items">
                <div 
                  v-for="item in group.items" 
                  :key="item.key"
                  class="config-item"
                >
                  <label class="config-label">{{ item.label }}</label>
                  <div class="config-control">
                    <template v-if="item.type === 'input'">
                      <input 
                        type="text" 
                        :value="currentStyles[item.key]"
                        @input="updateStyle(item.key, $event.target.value)"
                        class="config-input"
                        :disabled="store.currentComponent.locked"
                      />
                    </template>
                    
                    <template v-else-if="item.type === 'color'">
                      <div class="color-picker-wrap">
                        <input 
                          type="color" 
                          :value="formatColorValue(currentStyles[item.key])"
                          @input="updateStyle(item.key, $event.target.value)"
                          class="config-color"
                          :disabled="store.currentComponent.locked"
                        />
                        <input 
                          type="text" 
                          :value="currentStyles[item.key]"
                          @input="updateStyle(item.key, $event.target.value)"
                          class="config-input color-value"
                          :disabled="store.currentComponent.locked"
                        />
                      </div>
                    </template>
                    
                    <template v-else-if="item.type === 'select'">
                      <select 
                        :value="currentStyles[item.key]"
                        @change="updateStyle(item.key, $event.target.value)"
                        class="config-select"
                        :disabled="store.currentComponent.locked"
                      >
                        <option 
                          v-for="opt in item.options" 
                          :key="opt.value" 
                          :value="opt.value"
                        >
                          {{ opt.label }}
                        </option>
                      </select>
                    </template>
                    
                    <template v-else-if="item.type === 'event'">
                      <div class="event-config">
                        <select 
                          :value="getEventAction(item.key)"
                          @change="updateEvent(item.key, $event.target.value)"
                          class="config-select"
                          :disabled="store.currentComponent.locked"
                        >
                          <option value="">无动作</option>
                          <option value="link">跳转链接</option>
                          <option value="alert">弹窗提示</option>
                          <option value="custom">自定义代码</option>
                        </select>
                      </div>
                    </template>
                  </div>
                </div>
              </div>
            </div>
          </template>
          <div v-else class="no-config">该组件暂无样式配置</div>
        </div>

        <div v-show="activeTab === 'advanced'" class="config-section">
          <div class="config-item">
            <label class="config-label">组件锁定</label>
            <div class="config-control">
              <button 
                :class="['switch-btn', { active: store.currentComponent.locked }]"
                @click="store.toggleLock(store.currentComponent.id)"
              >
                <span class="switch-dot"></span>
              </button>
            </div>
          </div>
          
          <div class="config-item">
            <label class="config-label">组件可见</label>
            <div class="config-control">
              <button 
                :class="['switch-btn', { active: store.currentComponent.visible }]"
                @click="store.updateComponent(store.currentComponent.id, { visible: !store.currentComponent.visible })"
                :disabled="store.currentComponent.locked"
              >
                <span class="switch-dot"></span>
              </button>
            </div>
          </div>

          <div class="config-item">
            <label class="config-label">层级顺序</label>
            <div class="config-control z-index-control">
              <button 
                class="z-btn"
                @click="store.bringToFront(store.currentComponent.id)"
                :disabled="store.currentComponent.locked"
              >
                置顶
              </button>
              <button 
                class="z-btn"
                @click="store.sendToBack(store.currentComponent.id)"
                :disabled="store.currentComponent.locked"
              >
                置底
              </button>
              <input 
                type="number" 
                :value="currentStyles.zIndex || 1"
                @input="updateStyle('zIndex', Number($event.target.value))"
                class="config-input z-input"
                :disabled="store.currentComponent.locked"
              />
            </div>
          </div>

          <div class="config-item">
            <label class="config-label">点击跳转</label>
            <div class="config-control">
              <input 
                type="text" 
                :value="store.currentComponent.props.link || ''"
                @input="updateProp('link', $event.target.value)"
                class="config-input"
                placeholder="输入跳转链接"
                :disabled="store.currentComponent.locked"
              />
            </div>
          </div>

          <div class="config-item">
            <label class="config-label">鼠标悬停提示</label>
            <div class="config-control">
              <input 
                type="text" 
                :value="store.currentComponent.props.title || ''"
                @input="updateProp('title', $event.target.value)"
                class="config-input"
                placeholder="输入提示文字"
                :disabled="store.currentComponent.locked"
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, reactive, watch } from 'vue'
import { useEditorStore } from '@/stores/editor'
import { componentDefinitions } from '@/data/components'

const store = useEditorStore()

const activeTab = ref('props')
const expandedGroups = reactive({})

const tabs = [
  { key: 'props', label: '属性' },
  { key: 'style', label: '样式' },
  { key: 'advanced', label: '高级' }
]

const componentDef = computed(() => {
  if (!store.currentComponent) return null
  return componentDefinitions[store.currentComponent.type] || null
})

const currentStyles = computed({
  get() {
    if (!store.currentComponent) return {}
    return store.currentComponent.styles[store.currentDevice] || {}
  },
  set(val) {
    if (store.currentComponent && !store.currentComponent.locked) {
      store.updateComponentStyles(store.currentComponent.id, val, store.currentDevice)
    }
  }
})

watch(() => store.currentComponent?.id, () => {
  if (componentDef.value?.styleConfig) {
    componentDef.value.styleConfig.forEach(group => {
      if (expandedGroups[group.group] === undefined) {
        expandedGroups[group.group] = true
      }
    })
  }
}, { immediate: true })

function updateProp(key, value) {
  if (store.currentComponent && !store.currentComponent.locked) {
    store.updateComponentProps(store.currentComponent.id, { [key]: value })
  }
}

function updateStyle(key, value) {
  if (store.currentComponent && !store.currentComponent.locked) {
    store.updateComponentStyles(store.currentComponent.id, { [key]: value }, store.currentDevice)
  }
}

function updateEvent(key, action) {
  if (store.currentComponent && !store.currentComponent.locked) {
    const events = { ...store.currentComponent.events }
    if (action) {
      events[key] = { action }
    } else {
      delete events[key]
    }
    store.updateComponent(store.currentComponent.id, { events })
  }
}

function getEventAction(key) {
  if (!store.currentComponent?.events) return ''
  return store.currentComponent.events[key]?.action || ''
}

function toggleGroup(group) {
  expandedGroups[group] = !expandedGroups[group]
}

function formatColorValue(value) {
  if (!value) return '#000000'
  if (value.startsWith('rgba') || value.startsWith('rgb')) {
    return '#000000'
  }
  return value
}
</script>

<style scoped>
.right-panel {
  width: 280px;
  height: 100%;
  background: #fff;
  border-left: 1px solid #e8e8e8;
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

.empty-panel {
  flex: 1;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 40px 20px;
  text-align: center;
}

.empty-icon {
  font-size: 48px;
  margin-bottom: 16px;
  opacity: 0.5;
}

.empty-text {
  font-size: 15px;
  color: #333;
  margin-bottom: 8px;
}

.empty-hint {
  font-size: 12px;
  color: #999;
}

.config-content {
  flex: 1;
  display: flex;
  flex-direction: column;
  overflow: hidden;
}

.comp-info {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 12px 16px;
  border-bottom: 1px solid #f0f0f0;
  background: #fafafa;
}

.comp-icon {
  font-size: 24px;
}

.comp-meta {
  flex: 1;
  min-width: 0;
}

.comp-name {
  font-size: 14px;
  font-weight: 500;
  color: #333;
}

.comp-id {
  font-size: 11px;
  color: #999;
  font-family: monospace;
}

.comp-actions {
  display: flex;
  gap: 4px;
}

.action-btn {
  width: 28px;
  height: 28px;
  font-size: 14px;
  border-radius: 4px;
  transition: all 0.2s;
  background: transparent;
  border: none;
  cursor: pointer;
}

.action-btn:hover {
  background: #f0f0f0;
}

.action-btn.delete:hover {
  background: #fff1f0;
}

.action-btn.locked {
  color: #faad14;
}

.config-tabs {
  display: flex;
  border-bottom: 1px solid #f0f0f0;
}

.tab-btn {
  flex: 1;
  height: 36px;
  font-size: 13px;
  color: #666;
  background: transparent;
  border: none;
  cursor: pointer;
  transition: all 0.2s;
}

.tab-btn:hover {
  color: #1890ff;
}

.tab-btn.active {
  color: #1890ff;
  font-weight: 500;
  border-bottom: 2px solid #1890ff;
}

.config-body {
  flex: 1;
  overflow-y: auto;
  padding: 4px 0;
}

.config-section {
  padding: 8px 0;
}

.style-group {
  border-bottom: 1px solid #f5f5f5;
}

.group-title {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 10px 16px;
  font-size: 13px;
  font-weight: 500;
  color: #333;
  cursor: pointer;
  background: #fafafa;
  transition: background 0.2s;
}

.group-title:hover {
  background: #f5f5f5;
}

.expand-icon {
  font-size: 10px;
  color: #999;
}

.group-items {
  padding: 8px 0;
}

.config-item {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 6px 16px;
}

.config-label {
  width: 70px;
  font-size: 12px;
  color: #666;
  flex-shrink: 0;
}

.config-control {
  flex: 1;
  min-width: 0;
}

.config-input,
.config-select,
.config-textarea {
  width: 100%;
  height: 28px;
  padding: 0 8px;
  border: 1px solid #d9d9d9;
  border-radius: 4px;
  font-size: 12px;
  transition: all 0.2s;
  background: #fff;
}

.config-textarea {
  height: auto;
  padding: 6px 8px;
  resize: vertical;
}

.config-input:focus,
.config-select:focus,
.config-textarea:focus {
  border-color: #1890ff;
  box-shadow: 0 0 0 2px rgba(24, 144, 255, 0.2);
}

.config-input:disabled,
.config-select:disabled,
.config-textarea:disabled {
  background: #f5f5f5;
  cursor: not-allowed;
  color: #bfbfbf;
}

.color-picker-wrap {
  display: flex;
  gap: 6px;
  align-items: center;
}

.config-color {
  width: 36px;
  height: 28px;
  padding: 2px;
  border: 1px solid #d9d9d9;
  border-radius: 4px;
  cursor: pointer;
  flex-shrink: 0;
}

.color-value {
  flex: 1;
}

.switch-btn {
  position: relative;
  width: 44px;
  height: 22px;
  border-radius: 11px;
  background: #bfbfbf;
  transition: all 0.2s;
  cursor: pointer;
  padding: 0;
  border: none;
}

.switch-btn.active {
  background: #1890ff;
}

.switch-btn:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

.switch-dot {
  position: absolute;
  top: 2px;
  left: 2px;
  width: 18px;
  height: 18px;
  border-radius: 50%;
  background: #fff;
  transition: all 0.2s;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.2);
}

.switch-btn.active .switch-dot {
  left: 24px;
}

.z-index-control {
  display: flex;
  gap: 6px;
  align-items: center;
}

.z-btn {
  padding: 0 8px;
  height: 28px;
  font-size: 12px;
  color: #666;
  background: #f5f5f5;
  border: 1px solid #d9d9d9;
  border-radius: 4px;
  cursor: pointer;
  transition: all 0.2s;
  flex-shrink: 0;
}

.z-btn:hover:not(:disabled) {
  color: #1890ff;
  border-color: #1890ff;
}

.z-btn:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

.z-input {
  width: 60px;
  flex-shrink: 0;
}

.no-config {
  padding: 40px 20px;
  text-align: center;
  color: #999;
  font-size: 13px;
}

.event-config {
  width: 100%;
}
</style>
