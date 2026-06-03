<template>
  <div class="app-container">
    <TopToolbar />
    <div class="main-content">
      <LeftPanel v-if="!store.previewMode" />
      <CanvasArea />
      <RightPanel v-if="!store.previewMode && store.selectedIds.length > 0" />
    </div>
    <SourceCodePanel />
    
    <div v-if="showPreviewModal" class="preview-modal" @click.self="showPreviewModal = false">
      <div class="preview-header">
        <div class="preview-actions">
          <button class="preview-mode-btn" :class="{ active: previewDevice === 'pc' }" @click="previewDevice = 'pc'">
            💻 PC
          </button>
          <button class="preview-mode-btn" :class="{ active: previewDevice === 'tablet' }" @click="previewDevice = 'tablet'">
            📱 平板
          </button>
          <button class="preview-mode-btn" :class="{ active: previewDevice === 'mobile' }" @click="previewDevice = 'mobile'">
            📲 手机
          </button>
        </div>
        <button class="close-preview" @click="showPreviewModal = false">✕ 关闭预览</button>
      </div>
      <div class="preview-container">
        <iframe
          :style="previewStyle"
          class="preview-frame"
          :srcdoc="previewSrcdoc"
        ></iframe>
      </div>
    </div>
    
    <div v-if="showTemplateModal" class="template-modal" @click.self="showTemplateModal = false">
      <div class="template-dialog">
        <div class="template-header">
          <h3>选择页面模板</h3>
          <button class="close-btn" @click="showTemplateModal = false">✕</button>
        </div>
        <div class="template-list">
          <div
            v-for="template in allTemplates"
            :key="template.id"
            class="template-card"
            @click="applyTemplate(template)"
          >
            <div class="template-thumb" :style="{ background: template.thumbnail }">
              <span class="template-icon">{{ template.icon }}</span>
            </div>
            <div class="template-info">
              <div class="template-name">{{ template.name }}</div>
              <div class="template-desc">{{ template.description }}</div>
            </div>
          </div>
        </div>
        <div class="template-footer">
          <div v-if="store.userTemplates.length > 0" class="custom-templates">
            <h4>我的模板</h4>
            <div class="template-list">
              <div
                v-for="template in store.userTemplates"
                :key="template.id"
                class="template-card"
                @click="applyTemplate(template)"
              >
                <div class="template-thumb" style="background: linear-gradient(135deg, #667eea 0%, #764ba2 100%;">
                  <span class="template-icon">📄</span>
                </div>
                <div class="template-info">
                  <div class="template-name">{{ template.name }}</div>
                  <div class="template-desc">{{ template.description }}</div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
    
    <div v-if="showSaveTemplateModal" class="template-modal" @click.self="showSaveTemplateModal = false">
      <div class="template-dialog small">
        <div class="template-header">
          <h3>保存为模板</h3>
          <button class="close-btn" @click="showSaveTemplateModal = false">✕</button>
        </div>
        <div class="save-template-form">
          <div class="form-group">
            <label>模板名称</label>
            <input v-model="newTemplateName" type="text" placeholder="请输入模板名称" />
          </div>
          <div class="form-group">
            <label>模板描述</label>
            <textarea v-model="newTemplateDesc" placeholder="请输入模板描述"></textarea>
          </div>
          <div class="form-actions">
            <button class="cancel-btn" @click="showSaveTemplateModal = false">取消</button>
            <button class="confirm-btn" @click="saveAsTemplate">保存</button>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, watch } from 'vue'
import { useEditorStore } from '@/stores/editor'
import TopToolbar from './components/TopToolbar.vue'
import LeftPanel from './components/LeftPanel.vue'
import CanvasArea from './components/CanvasArea.vue'
import RightPanel from './components/RightPanel.vue'
import SourceCodePanel from './components/SourceCodePanel.vue'
import { generateFullCode } from './utils/codeGenerator'
import { templates as builtInTemplates } from './data/templates'

const store = useEditorStore()

const showPreviewModal = ref(false)
const showTemplateModal = ref(false)
const showSaveTemplateModal = ref(false)
const previewDevice = ref('pc')
const newTemplateName = ref('')
const newTemplateDesc = ref('')

const allTemplates = computed(() => builtInTemplates)

const previewStyle = computed(() => {
  const sizes = {
    pc: { width: '1200px', height: '800px' },
    tablet: { width: '768px', height: '1024px' },
    mobile: { width: '375px', height: '667px' }
  }
  return sizes[previewDevice.value]
})

const previewCode = computed(() => {
  const code = generateFullCode(store.components, previewDevice.value)
  return code
})

const previewHTML = computed(() => previewCode.value.html)
const previewCSS = computed(() => previewCode.value.css)
const previewJS = computed(() => previewCode.value.js)
const previewSrcdoc = computed(() => {
  const scriptEnd = '</sc' + 'ript>'
  return `<html><head><style>${previewCSS.value}</style></head><body>${previewHTML.value}<sc${'ript'}>${previewJS.value}${scriptEnd}</body></html>`
})

function applyTemplate(template) {
  store.loadTemplate(template)
  showTemplateModal.value = false
  showSaveTemplateModal.value = false
}

function saveAsTemplate() {
  if (!newTemplateName.value.trim()) {
    alert('请输入模板名称')
    return
  }
  
  const template = {
    id: 'custom_' + Date.now(),
    name: newTemplateName.value,
    description: newTemplateDesc.value || '自定义模板',
    icon: '📄',
    thumbnail: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%',
    components: JSON.parse(JSON.stringify(store.components))
  }
  
  store.saveUserTemplate(template)
  
  newTemplateName.value = ''
  newTemplateDesc.value = ''
  showSaveTemplateModal.value = false
}

watch(() => store.showPreview, (val) => {
  if (val) {
    showPreviewModal.value = true
    store.showPreview = false
  }
})

watch(() => store.showTemplateModal, (val) => {
  if (val) {
    showTemplateModal.value = true
    store.showTemplateModal = false
  }
})

watch(() => store.showSaveTemplate, (val) => {
  if (val) {
    showSaveTemplateModal.value = true
    store.showSaveTemplate = false
  }
})
</script>

<style>
* {
  margin: 0;
  padding: 0;
  box-sizing: border-box;
}

html, body, #app {
  height: 100%;
  width: 100%;
  overflow: hidden;
}

body {
  font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif;
  font-size: 14px;
  color: #333;
  background: #f0f2f5;
}
</style>

<style scoped>
.app-container {
  height: 100vh;
  display: flex;
  flex-direction: column;
  background: #f0f2f5;
}

.main-content {
  flex: 1;
  display: flex;
  overflow: hidden;
}

.preview-modal {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0, 0, 0, 0.8);
  z-index: 2000;
  display: flex;
  flex-direction: column;
}

.preview-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 16px 32px;
  background: #1f1f1f;
  color: #fff;
}

.preview-actions {
  display: flex;
  gap: 12px;
}

.preview-mode-btn {
  padding: 8px 16px;
  background: #333;
  color: #999;
  border: none;
  border-radius: 4px;
  cursor: pointer;
  transition: all 0.2s;
}

.preview-mode-btn:hover {
  background: #444;
  color: #fff;
}

.preview-mode-btn.active {
  background: #1890ff;
  color: #fff;
}

.close-preview {
  padding: 8px 16px;
  background: #ff4d4f;
  color: #fff;
  border: none;
  border-radius: 4px;
  cursor: pointer;
}

.preview-container {
  flex: 1;
  display: flex;
  justify-content: center;
  align-items: center;
  padding: 24px;
  overflow: auto;
}

.preview-frame {
  border: none;
  border-radius: 8px;
  box-shadow: 0 8px 32px rgba(0, 0, 0, 0.3);
  background: #fff;
}

.template-modal {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0, 0, 0, 0.5);
  z-index: 2000;
  display: flex;
  justify-content: center;
  align-items: center;
}

.template-dialog {
  background: #fff;
  border-radius: 12px;
  width: 90%;
  max-width: 1000px;
  max-height: 80vh;
  display: flex;
  flex-direction: column;
  overflow: hidden;
}

.template-dialog.small {
  max-width: 500px;
  max-height: 400px;
}

.template-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 16px 24px;
  border-bottom: 1px solid #e8e8e8;
}

.template-header h3 {
  font-size: 18px;
  font-weight: 600;
}

.close-btn {
  background: none;
  border: none;
  font-size: 20px;
  cursor: pointer;
  color: #999;
}

.template-list {
  flex: 1;
  overflow-y: auto;
  padding: 24px;
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(220px, 1fr));
  gap: 16px;
}

.template-card {
  border: 2px solid #e8e8e8;
  border-radius: 8px;
  cursor: pointer;
  transition: all 0.2s;
  overflow: hidden;
}

.template-card:hover {
  border-color: #1890ff;
  transform: translateY(-2px);
  box-shadow: 0 4px 12px rgba(24, 144, 255, 0.15);
}

.template-thumb {
  height: 140px;
  display: flex;
  justify-content: center;
  align-items: center;
}

.template-icon {
  font-size: 48px;
}

.template-info {
  padding: 12px;
}

.template-name {
  font-weight: 600;
  margin-bottom: 4px;
}

.template-desc {
  font-size: 12px;
  color: #999;
}

.template-footer {
  border-top: 1px solid #e8e8e8;
  padding: 16px 24px;
}

.custom-templates h4 {
  margin-bottom: 12px;
  font-size: 14px;
  color: #666;
}

.save-template-form {
  padding: 24px;
}

.form-group {
  margin-bottom: 16px;
}

.form-group label {
  display: block;
  margin-bottom: 8px;
  font-weight: 500;
}

.form-group input,
.form-group textarea {
  width: 100%;
  padding: 8px 12px;
  border: 1px solid #d9d9d9;
  border-radius: 4px;
  font-size: 14px;
  box-sizing: border-box;
}

.form-group textarea {
  min-height: 80px;
  resize: vertical;
}

.form-actions {
  display: flex;
  justify-content: flex-end;
  gap: 12px;
  margin-top: 24px;
}

.cancel-btn {
  padding: 8px 24px;
  background: #f5f5f5;
  color: #666;
  border: none;
  border-radius: 4px;
  cursor: pointer;
}

.confirm-btn {
  padding: 8px 24px;
  background: #1890ff;
  color: #fff;
  border: none;
  border-radius: 4px;
  cursor: pointer;
}
</style>
