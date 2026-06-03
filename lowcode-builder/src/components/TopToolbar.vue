<template>
  <div class="top-toolbar">
    <div class="toolbar-left">
      <div class="logo">
        <span class="logo-icon">🎨</span>
        <span class="logo-text">低代码搭建器</span>
      </div>
    </div>

    <div class="toolbar-center">
      <div class="device-switcher">
        <button
          v-for="(device, key) in store.deviceSizes"
          :key="key"
          :class="['device-btn', { active: store.currentDevice === key }]"
          @click="store.setCurrentDevice(key)"
        >
          <span class="device-icon">{{ getDeviceIcon(key) }}</span>
          <span class="device-label">{{ device.label }}</span>
        </button>
      </div>
    </div>

    <div class="toolbar-right">
      <div class="tool-group">
        <button 
          class="tool-btn" 
          :disabled="!store.canUndo"
          @click="store.undo"
          title="撤销 (Ctrl+Z)"
        >
          ↩️ 撤销
        </button>
        <button 
          class="tool-btn" 
          :disabled="!store.canRedo"
          @click="store.redo"
          title="重做 (Ctrl+Y)"
        >
          ↪️ 重做
        </button>
      </div>

      <div class="divider"></div>

      <div class="tool-group">
        <button 
          class="tool-btn" 
          :disabled="!store.selectedIds.length"
          @click="store.copyComponent"
          title="复制 (Ctrl+C)"
        >
          📋 复制
        </button>
        <button 
          class="tool-btn" 
          :disabled="!store.clipboard"
          @click="store.pasteComponent"
          title="粘贴 (Ctrl+V)"
        >
          📄 粘贴
        </button>
        <button 
          class="tool-btn" 
          :disabled="!store.selectedIds.length"
          @click="store.lockSelected"
          :title="hasLockedSelected ? '解锁选中' : '锁定选中'"
        >
          {{ hasLockedSelected ? '🔓 解锁' : '🔒 锁定' }}
        </button>
        <button 
          class="tool-btn delete" 
          :disabled="!store.selectedIds.length"
          @click="store.removeSelected"
          title="删除 (Delete)"
        >
          🗑️ 删除
        </button>
      </div>

      <div class="divider"></div>

      <div class="tool-group">
        <button 
          class="tool-btn"
          @click="store.showGrid = !store.showGrid"
          :class="{ active: store.showGrid }"
          title="显示网格"
        >
          ⊞ 网格
        </button>
        <button 
          class="tool-btn"
          @click="store.snapToGrid = !store.snapToGrid"
          :class="{ active: store.snapToGrid }"
          title="吸附网格"
        >
          🧲 吸附
        </button>
        <button 
          class="tool-btn"
          @click="store.clearCanvas"
          title="清空画布"
        >
          🗑️ 清空
        </button>
      </div>

      <div class="divider"></div>

      <div class="tool-group">
        <button 
          class="tool-btn save-tpl"
          @click="saveAsTemplate"
          title="保存为模板"
        >
          💾 存模板
        </button>
        <button 
          class="tool-btn preview"
          @click="togglePreview"
          title="预览页面"
        >
          👁️ {{ store.previewMode ? '编辑' : '预览' }}
        </button>
        <button 
          class="tool-btn save"
          @click="saveProject"
          title="保存项目"
        >
          💾 保存
        </button>
        <button 
          class="tool-btn export"
          @click="exportCode"
          title="导出代码"
        >
          📤 导出
        </button>
      </div>
    </div>
  </div>
</template>

<script setup>
import { computed } from 'vue'
import { useEditorStore } from '@/stores/editor'
import { generateFullCode } from '@/utils/codeGenerator'
import { downloadFile, copyToClipboard } from '@/utils/helpers'

const store = useEditorStore()

const hasLockedSelected = computed(() => {
  return store.selectedComponents.some(c => c.locked)
})

function getDeviceIcon(device) {
  const icons = {
    pc: '💻',
    tablet: '📱',
    mobile: '📲'
  }
  return icons[device] || '💻'
}

function togglePreview() {
  store.previewMode = !store.previewMode
}

function saveAsTemplate() {
  const name = prompt('请输入模板名称：', '我的模板')
  if (name) {
    store.saveAsTemplate(name)
    alert('模板保存成功！')
  }
}

function saveProject() {
  const project = store.exportProject()
  const data = JSON.stringify(project, null, 2)
  downloadFile(data, 'project.json', 'application/json')
  alert('项目保存成功！')
}

async function exportCode() {
  const code = generateFullCode(store.components, store.currentDevice)
  
  const options = [
    { label: '完整HTML页面', value: 'full' },
    { label: '仅HTML结构', value: 'html' },
    { label: '仅CSS样式', value: 'css' },
    { label: '仅JS代码', value: 'js' },
    { label: '复制全部代码', value: 'copy' }
  ]
  
  const choice = prompt(
    '请选择导出方式：\n' + options.map((o, i) => `${i + 1}. ${o.label}`).join('\n'),
    '1'
  )
  
  if (choice === null) return
  
  const index = parseInt(choice) - 1
  if (index < 0 || index >= options.length) {
    alert('无效选择')
    return
  }
  
  const selected = options[index]
  
  if (selected.value === 'copy') {
    await copyToClipboard(code.full)
    alert('代码已复制到剪贴板！')
  } else if (selected.value === 'full') {
    downloadFile(code.full, 'index.html', 'text/html')
  } else if (selected.value === 'html') {
    downloadFile(code.html, 'index.html', 'text/html')
  } else if (selected.value === 'css') {
    downloadFile(code.css, 'styles.css', 'text/css')
  } else if (selected.value === 'js') {
    downloadFile(code.js, 'script.js', 'text/javascript')
  }
}
</script>

<style scoped>
.top-toolbar {
  height: 56px;
  background: #fff;
  border-bottom: 1px solid #e8e8e8;
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 0 16px;
  gap: 16px;
}

.toolbar-left {
  display: flex;
  align-items: center;
}

.logo {
  display: flex;
  align-items: center;
  gap: 8px;
}

.logo-icon {
  font-size: 24px;
}

.logo-text {
  font-size: 16px;
  font-weight: 600;
  color: #333;
}

.toolbar-center {
  flex: 1;
  display: flex;
  justify-content: center;
}

.device-switcher {
  display: flex;
  background: #f5f5f5;
  border-radius: 6px;
  padding: 4px;
  gap: 2px;
}

.device-btn {
  display: flex;
  align-items: center;
  gap: 6px;
  padding: 6px 16px;
  border-radius: 4px;
  font-size: 13px;
  color: #666;
  transition: all 0.2s;
  background: transparent;
  border: none;
  cursor: pointer;
}

.device-btn:hover {
  background: #e8e8e8;
}

.device-btn.active {
  background: #fff;
  color: #1890ff;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);
}

.device-icon {
  font-size: 14px;
}

.toolbar-right {
  display: flex;
  align-items: center;
  gap: 8px;
}

.tool-group {
  display: flex;
  align-items: center;
  gap: 4px;
}

.tool-btn {
  display: flex;
  align-items: center;
  gap: 4px;
  padding: 6px 12px;
  font-size: 13px;
  color: #666;
  background: #f5f5f5;
  border: 1px solid transparent;
  border-radius: 4px;
  cursor: pointer;
  transition: all 0.2s;
}

.tool-btn:hover:not(:disabled) {
  background: #e6f7ff;
  color: #1890ff;
  border-color: #1890ff;
}

.tool-btn.active {
  background: #e6f7ff;
  color: #1890ff;
  border-color: #1890ff;
}

.tool-btn:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

.tool-btn.delete:hover:not(:disabled) {
  background: #fff1f0;
  color: #ff4d4f;
  border-color: #ff4d4f;
}

.tool-btn.preview {
  background: #e6f7ff;
  color: #1890ff;
}

.tool-btn.save {
  background: #f6ffed;
  color: #52c41a;
}

.tool-btn.save:hover:not(:disabled) {
  background: #d9f7be;
  border-color: #52c41a;
}

.tool-btn.export {
  background: #fff7e6;
  color: #fa8c16;
}

.tool-btn.export:hover:not(:disabled) {
  background: #ffe7ba;
  border-color: #fa8c16;
}

.tool-btn.save-tpl {
  background: #f9f0ff;
  color: #722ed1;
}

.tool-btn.save-tpl:hover:not(:disabled) {
  background: #efdbff;
  border-color: #722ed1;
}

.divider {
  width: 1px;
  height: 24px;
  background: #e8e8e8;
}
</style>
