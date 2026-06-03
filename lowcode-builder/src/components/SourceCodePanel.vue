<template>
  <div v-if="store.showSourceCode" class="source-panel">
    <div class="panel-header">
      <div class="tabs">
        <button
          v-for="tab in tabs"
          :key="tab.key"
          :class="['tab-btn', { active: store.sourceCodeTab === tab.key }]"
          @click="store.sourceCodeTab = tab.key"
        >
          {{ tab.label }}
        </button>
      </div>
      <div class="actions">
        <button class="action-btn" @click="copyCode" title="复制代码">
          📋 复制
        </button>
        <button class="action-btn" @click="downloadCode" title="下载代码">
          ⬇️ 下载
        </button>
        <button class="action-btn close" @click="store.showSourceCode = false" title="关闭">
          ✕
        </button>
      </div>
    </div>
    <div class="code-content">
      <pre><code>{{ currentCode }}</code></pre>
    </div>
  </div>
</template>

<script setup>
import { computed } from 'vue'
import { useEditorStore } from '@/stores/editor'
import { generateFullCode } from '@/utils/codeGenerator'
import { copyToClipboard, downloadFile } from '@/utils/helpers'

const store = useEditorStore()

const tabs = [
  { key: 'html', label: 'HTML' },
  { key: 'css', label: 'CSS' },
  { key: 'js', label: 'JS' },
  { key: 'full', label: '完整代码' }
]

const code = computed(() => {
  return generateFullCode(store.components, store.currentDevice)
})

const currentCode = computed(() => {
  return code.value[store.sourceCodeTab] || ''
})

async function copyCode() {
  await copyToClipboard(currentCode.value)
  alert('代码已复制到剪贴板！')
}

function downloadCode() {
  const filenames = {
    html: 'index.html',
    css: 'styles.css',
    js: 'script.js',
    full: 'index.html'
  }
  const types = {
    html: 'text/html',
    css: 'text/css',
    js: 'text/javascript',
    full: 'text/html'
  }
  downloadFile(
    currentCode.value,
    filenames[store.sourceCodeTab],
    types[store.sourceCodeTab]
  )
}
</script>

<style scoped>
.source-panel {
  height: 280px;
  background: #1e1e1e;
  display: flex;
  flex-direction: column;
  border-top: 1px solid #333;
}

.panel-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 8px 16px;
  background: #2d2d2d;
  border-bottom: 1px solid #333;
}

.tabs {
  display: flex;
  gap: 4px;
}

.tab-btn {
  padding: 6px 16px;
  font-size: 13px;
  color: #999;
  background: transparent;
  border: none;
  border-radius: 4px 4px 0 0;
  cursor: pointer;
  transition: all 0.2s;
}

.tab-btn:hover {
  color: #fff;
}

.tab-btn.active {
  color: #1890ff;
  background: #1e1e1e;
}

.actions {
  display: flex;
  gap: 8px;
}

.action-btn {
  display: flex;
  align-items: center;
  gap: 4px;
  padding: 4px 12px;
  font-size: 12px;
  color: #ccc;
  background: #3a3a3a;
  border: 1px solid #444;
  border-radius: 4px;
  cursor: pointer;
  transition: all 0.2s;
}

.action-btn:hover {
  background: #4a4a4a;
  color: #fff;
}

.action-btn.close:hover {
  background: #ff4d4f;
  border-color: #ff4d4f;
}

.code-content {
  flex: 1;
  overflow: auto;
  padding: 16px;
}

.code-content pre {
  margin: 0;
  padding: 0;
  background: transparent;
}

.code-content code {
  font-family: 'Monaco', 'Menlo', 'Ubuntu Mono', 'Consolas', monospace;
  font-size: 12px;
  line-height: 1.6;
  color: #d4d4d4;
  white-space: pre-wrap;
  word-break: break-all;
}
</style>
