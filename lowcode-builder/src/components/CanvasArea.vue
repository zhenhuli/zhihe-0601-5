<template>
  <div class="canvas-area" ref="canvasAreaRef">
    <div
      class="canvas-container"
      :style="containerStyle"
      @click="onCanvasClick"
      @dragover.prevent="onDragOver"
      @drop="onDrop"
      @mousedown="onCanvasMouseDown"
      @mousemove="onCanvasMouseMove"
      @mouseup="onCanvasMouseUp"
      @keydown="onKeyDown"
      tabindex="0"
    >
      <div v-if="store.showGrid" class="grid-background" :style="gridStyle"></div>
      
      <div v-if="showAlignLines" class="align-lines">
        <div
          v-for="line in alignLines"
          :key="line.type + line.pos"
          :class="['align-line', line.type]"
          :style="{ [line.type]: line.pos + 'px' }"
        ></div>
      </div>
      
      <div v-if="dragState.isDragging" class="drag-preview" :style="dragPreviewStyle"></div>
      
      <ComponentRenderer
        v-for="comp in rootComponents"
        :key="comp.id"
        :component="comp"
        @dragStart="onDragStart"
        @resizeStart="onResizeStart"
      />
      
      <div v-if="!store.components.length && !store.previewMode" class="canvas-empty">
        <div class="empty-icon">🎨</div>
        <div class="empty-text">从左侧拖拽组件到此处开始创建页面</div>
        <div class="empty-tip">支持组件拖拽、调整大小、嵌套布局</div>
      </div>
      
      <div v-if="store.previewMode && !store.components.length" class="canvas-empty">
        <div class="empty-icon">📄</div>
        <div class="empty-text">预览模式</div>
        <div class="empty-tip">页面暂无内容，请退出预览添加组件</div>
      </div>
    </div>
    
    <div class="canvas-info">
      <span>画布尺寸: {{ canvasWidth }} × {{ canvasHeight }}</span>
      <span>组件数量: {{ store.components.length }}</span>
      <span v-if="store.selectedIds.length">已选: {{ store.selectedIds.length }}</span>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, reactive, onMounted, onUnmounted, nextTick } from 'vue'
import { useEditorStore } from '@/stores/editor'
import ComponentRenderer from './ComponentRenderer.vue'

const store = useEditorStore()

const canvasAreaRef = ref(null)
const canvasRef = ref(null)

const dragState = reactive({
  isDragging: false,
  isResizing: false,
  dragIds: [],
  resizeId: null,
  resizeDirection: '',
  startX: 0,
  startY: 0,
  startPositions: [],
  startSize: { width: 0, height: 0 },
  currentX: 0,
  currentY: 0,
  previewX: 0,
  previewY: 0,
  previewWidth: 0,
  previewHeight: 0
})

const alignLines = ref([])
const showAlignLines = ref(false)

const deviceSizes = {
  pc: { width: 1200, height: 800 },
  tablet: { width: 768, height: 1024 },
  mobile: { width: 375, height: 667 }
}

const canvasWidth = computed(() => deviceSizes[store.currentDevice].width)
const canvasHeight = computed(() => deviceSizes[store.currentDevice].height)

const containerStyle = computed(() => ({
  width: canvasWidth.value + 'px',
  height: canvasHeight.value + 'px'
}))

const gridStyle = computed(() => ({
  backgroundSize: `${store.gridSize}px ${store.gridSize}px`
}))

const rootComponents = computed(() => {
  return store.components.filter(c => !c.parentId)
})

const dragPreviewStyle = computed(() => ({
  left: dragState.previewX + 'px',
  top: dragState.previewY + 'px',
  width: dragState.previewWidth + 'px',
  height: dragState.previewHeight + 'px'
}))

function snapToGrid(value) {
  if (!store.snapToGrid) return value
  const gridSize = store.gridSize
  return Math.round(value / gridSize) * gridSize
}

function calculateAlignLines(currentComp, allComps) {
  if (!store.snapToGrid) return []
  
  const lines = []
  const threshold = 8
  const currentRect = {
    left: currentComp.styles[store.currentDevice]?.left || 0,
    right: (currentComp.styles[store.currentDevice]?.left || 0) + 
           (currentComp.styles[store.currentDevice]?.width || 100),
    top: currentComp.styles[store.currentDevice]?.top || 0,
    bottom: (currentComp.styles[store.currentDevice]?.top || 0) + 
            (currentComp.styles[store.currentDevice]?.height || 50),
    centerX: (currentComp.styles[store.currentDevice]?.left || 0) + 
             ((currentComp.styles[store.currentDevice]?.width || 100) / 2),
    centerY: (currentComp.styles[store.currentDevice]?.top || 0) + 
             ((currentComp.styles[store.currentDevice]?.height || 50) / 2)
  }
  
  allComps.forEach(comp => {
    if (comp.id === currentComp.id) return
    
    const rect = {
      left: comp.styles[store.currentDevice]?.left || 0,
      right: (comp.styles[store.currentDevice]?.left || 0) + 
             (comp.styles[store.currentDevice]?.width || 100),
      top: comp.styles[store.currentDevice]?.top || 0,
      bottom: (comp.styles[store.currentDevice]?.top || 0) + 
              (comp.styles[store.currentDevice]?.height || 50),
      centerX: (comp.styles[store.currentDevice]?.left || 0) + 
               ((comp.styles[store.currentDevice]?.width || 100) / 2),
      centerY: (comp.styles[store.currentDevice]?.top || 0) + 
               ((comp.styles[store.currentDevice]?.height || 50) / 2)
    }
    
    if (Math.abs(currentRect.left - rect.left) < threshold) {
      lines.push({ type: 'left', pos: rect.left })
    }
    if (Math.abs(currentRect.right - rect.right) < threshold) {
      lines.push({ type: 'left', pos: rect.right })
    }
    if (Math.abs(currentRect.top - rect.top) < threshold) {
      lines.push({ type: 'top', pos: rect.top })
    }
    if (Math.abs(currentRect.bottom - rect.bottom) < threshold) {
      lines.push({ type: 'top', pos: rect.bottom })
    }
    if (Math.abs(currentRect.centerX - rect.centerX) < threshold) {
      lines.push({ type: 'left', pos: rect.centerX })
    }
    if (Math.abs(currentRect.centerY - rect.centerY) < threshold) {
      lines.push({ type: 'top', pos: rect.centerY })
    }
  })
  
  return lines
}

function onDragStart(data) {
  if (store.previewMode) return
  
  dragState.isDragging = true
  dragState.dragIds = [...store.selectedIds]
  dragState.startX = data.event.clientX
  dragState.startY = data.event.clientY
  
  dragState.startPositions = dragState.dragIds.map(id => {
    const comp = store.getComponentById(id)
    return {
      id,
      left: comp?.styles[store.currentDevice]?.left || 0,
      top: comp?.styles[store.currentDevice]?.top || 0,
      width: comp?.styles[store.currentDevice]?.width || 100,
      height: comp?.styles[store.currentDevice]?.height || 50
    }
  })
  
  const first = dragState.startPositions[0]
  if (first) {
    dragState.previewX = first.left
    dragState.previewY = first.top
    dragState.previewWidth = first.width
    dragState.previewHeight = first.height
  }
  
  document.addEventListener('mousemove', onDocumentMouseMove)
  document.addEventListener('mouseup', onDocumentMouseUp)
}

function onResizeStart(data) {
  if (store.previewMode) return
  
  dragState.isResizing = true
  dragState.resizeId = data.id
  dragState.resizeDirection = data.direction
  dragState.startX = data.event.clientX
  dragState.startY = data.event.clientY
  
  const comp = store.getComponentById(data.id)
  dragState.startSize = {
    left: comp?.styles[store.currentDevice]?.left || 0,
    top: comp?.styles[store.currentDevice]?.top || 0,
    width: comp?.styles[store.currentDevice]?.width || 100,
    height: comp?.styles[store.currentDevice]?.height || 50
  }
  
  document.addEventListener('mousemove', onDocumentMouseMove)
  document.addEventListener('mouseup', onDocumentMouseUp)
}

function onDocumentMouseMove(e) {
  if (dragState.isDragging) {
    const dx = e.clientX - dragState.startX
    const dy = e.clientY - dragState.startY
    
    dragState.startPositions.forEach(pos => {
      let newLeft = pos.left + dx
      let newTop = pos.top + dy
      
      newLeft = Math.max(0, Math.min(canvasWidth.value - pos.width, newLeft))
      newTop = Math.max(0, Math.min(canvasHeight.value - pos.height, newTop))
      
      newLeft = snapToGrid(newLeft)
      newTop = snapToGrid(newTop)
      
      store.updateComponentStyle(pos.id, 'left', newLeft)
      store.updateComponentStyle(pos.id, 'top', newTop)
      
      if (pos.id === dragState.dragIds[0]) {
        dragState.previewX = newLeft
        dragState.previewY = newTop
      }
      
      const currentComp = store.getComponentById(pos.id)
      if (currentComp) {
        alignLines.value = calculateAlignLines(currentComp, store.components)
        showAlignLines.value = alignLines.value.length > 0
      }
    })
  } else if (dragState.isResizing) {
    const dx = e.clientX - dragState.startX
    const dy = e.clientY - dragState.startY
    const dir = dragState.resizeDirection
    let { left, top, width, height } = dragState.startSize
    
    if (dir.includes('e')) {
      width = Math.max(50, width + dx)
    }
    if (dir.includes('w')) {
      const newWidth = Math.max(50, width - dx)
      left = left + (width - newWidth)
      width = newWidth
    }
    if (dir.includes('s')) {
      height = Math.max(30, height + dy)
    }
    if (dir.includes('n')) {
      const newHeight = Math.max(30, height - dy)
      top = top + (height - newHeight)
      height = newHeight
    }
    
    width = snapToGrid(width)
    height = snapToGrid(height)
    left = snapToGrid(left)
    top = snapToGrid(top)
    
    store.updateComponentStyle(dragState.resizeId, 'left', left)
    store.updateComponentStyle(dragState.resizeId, 'top', top)
    store.updateComponentStyle(dragState.resizeId, 'width', width)
    store.updateComponentStyle(dragState.resizeId, 'height', height)
    
    dragState.previewX = left
    dragState.previewY = top
    dragState.previewWidth = width
    dragState.previewHeight = height
  }
}

function onDocumentMouseUp() {
  if (dragState.isDragging || dragState.isResizing) {
    store.saveHistory()
  }
  
  dragState.isDragging = false
  dragState.isResizing = false
  dragState.dragIds = []
  dragState.resizeId = null
  showAlignLines.value = false
  alignLines.value = []
  
  document.removeEventListener('mousemove', onDocumentMouseMove)
  document.removeEventListener('mouseup', onDocumentMouseUp)
}

function onCanvasClick(e) {
  if (e.target === e.currentTarget || e.target.classList.contains('grid-background')) {
    store.clearSelection()
  }
}

function onCanvasMouseDown(e) {
  if (store.previewMode) return
  if (e.target === e.currentTarget || e.target.classList.contains('grid-background')) {
    store.clearSelection()
  }
}

function onCanvasMouseMove(e) {
}

function onCanvasMouseUp() {
}

function onDragOver(e) {
  e.dataTransfer.dropEffect = 'move'
}

function onDrop(e) {
  e.preventDefault()
  const type = e.dataTransfer.getData('componentType')
  if (!type) return
  
  const rect = e.currentTarget.getBoundingClientRect()
  const x = snapToGrid(e.clientX - rect.left - 50)
  const y = snapToGrid(e.clientY - rect.top - 25)
  
  const comp = store.addComponent(type)
  if (comp) {
    store.updateComponentStyle(comp.id, 'left', x + 'px')
    store.updateComponentStyle(comp.id, 'top', y + 'px')
    store.updateComponentStyle(comp.id, 'position', 'absolute')
    store.selectComponent(comp.id)
    store.saveHistory()
  }
}

function onKeyDown(e) {
  if (store.previewMode) return
  
  if (e.key === 'Delete' || e.key === 'Backspace') {
    if (store.selectedIds.length > 0) {
      e.preventDefault()
      store.removeSelectedComponents()
      store.saveHistory()
    }
  }
  
  if ((e.ctrlKey || e.metaKey) && e.key === 'c') {
    e.preventDefault()
    store.copyComponents()
  }
  
  if ((e.ctrlKey || e.metaKey) && e.key === 'v') {
    e.preventDefault()
    store.pasteComponents()
    store.saveHistory()
  }
  
  if ((e.ctrlKey || e.metaKey) && e.key === 'a') {
    e.preventDefault()
    store.selectAllComponents()
  }
  
  if ((e.ctrlKey || e.metaKey) && e.key === 'z') {
    e.preventDefault()
    if (e.shiftKey) {
      store.redo()
    } else {
      store.undo()
    }
  }
  
  if ((e.ctrlKey || e.metaKey) && e.key === 'y') {
    e.preventDefault()
    store.redo()
  }
  
  if ((e.ctrlKey || e.metaKey) && e.key === 'l') {
    e.preventDefault()
    store.toggleLockSelected()
  }
}

onMounted(() => {
  window.addEventListener('keydown', onKeyDown)
  nextTick(() => {
    canvasRef.value?.focus()
  })
})

onUnmounted(() => {
  window.removeEventListener('keydown', onKeyDown)
  document.removeEventListener('mousemove', onDocumentMouseMove)
  document.removeEventListener('mouseup', onDocumentMouseUp)
})
</script>

<style scoped>
.canvas-area {
  flex: 1;
  background: #f0f2f5;
  overflow: auto;
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: 24px;
  position: relative;
}

.canvas-container {
  position: relative;
  background: #fff;
  box-shadow: 0 2px 12px rgba(0, 0, 0, 0.1);
  border-radius: 4px;
  overflow: hidden;
  transition: width 0.3s, height 0.3s;
}

.grid-background {
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  pointer-events: none;
  background-image: 
    linear-gradient(to right, #e8e8e8 1px, transparent 1px),
    linear-gradient(to bottom, #e8e8e8 1px, transparent 1px);
  z-index: 0;
}

.align-lines {
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  pointer-events: none;
  z-index: 1000;
}

.align-line {
  position: absolute;
  background: #1890ff;
  z-index: 1000;
}

.align-line.left {
  width: 1px;
  top: 0;
  bottom: 0;
}

.align-line.top {
  height: 1px;
  left: 0;
  right: 0;
}

.drag-preview {
  position: absolute;
  border: 2px dashed #1890ff;
  background: rgba(24, 144, 255, 0.1);
  pointer-events: none;
  z-index: 999;
}

.canvas-empty {
  position: absolute;
  top: 50%;
  left: 50%;
  transform: translate(-50%, -50%);
  text-align: center;
  color: #999;
  pointer-events: none;
}

.empty-icon {
  font-size: 48px;
  margin-bottom: 16px;
}

.empty-text {
  font-size: 16px;
  color: #666;
  margin-bottom: 8px;
}

.empty-tip {
  font-size: 14px;
  color: #999;
}

.canvas-info {
  display: flex;
  gap: 24px;
  margin-top: 16px;
  padding: 8px 16px;
  background: #fff;
  border-radius: 4px;
  box-shadow: 0 1px 4px rgba(0, 0, 0, 0.1);
  font-size: 12px;
  color: #666;
}
</style>
