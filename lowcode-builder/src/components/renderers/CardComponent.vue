<template>
  <div
    :class="['component-wrapper', 'layout-container', { selected, locked: isLocked }]"
    :style="wrapperStyle"
    @mousedown="onWrapperMouseDown"
  >
    <div :style="computedStyle" class="lc-card">
      <div v-if="component.props.showHeader" class="card-header">
        {{ component.props.title }}
      </div>
      <div
        class="card-content drop-zone"
        @dragover.prevent="onDragOver"
        @drop="onDrop"
      >
        <ComponentRenderer
          v-for="child in children"
          :key="child.id"
          :component="child"
          @dragStart="$emit('dragStart', $event)"
          @resizeStart="$emit('resizeStart', $event)"
          @select="$emit('select', $event)"
        />
        <div v-if="!children.length" class="empty-tip">
          拖拽组件到此处
        </div>
      </div>
    </div>
    <div v-if="selected && !isLocked" class="resize-handles">
      <div v-for="handle in resizeHandles" :key="handle.dir"
           :class="['resize-handle', handle.dir]"
           @mousedown.stop="onResizeStart($event, handle.dir)">
      </div>
    </div>
  </div>
</template>

<script setup>
import { computed } from 'vue'
import { useRenderer, renderResizeHandles } from './BaseRenderer'
import ComponentRenderer from '../ComponentRenderer.vue'
import { useEditorStore } from '@/stores/editor'

const props = defineProps({
  component: { type: Object, required: true },
  selected: { type: Boolean, default: false }
})

const emit = defineEmits(['dragStart', 'resizeStart', 'select'])

const store = useEditorStore()
const { computedStyle, isLocked } = useRenderer(props)
const resizeHandles = computed(() => renderResizeHandles(props.selected, isLocked.value))

const children = computed(() => {
  return store.components.filter(c => c.parentId === props.component.id)
})

const wrapperStyle = computed(() => ({
  position: computedStyle.value.position || 'absolute',
  left: computedStyle.value.left,
  top: computedStyle.value.top,
  zIndex: computedStyle.value.zIndex || 1
}))

function onWrapperMouseDown(e) {
  if (isLocked.value) e.stopPropagation()
}

function onResizeStart(e, direction) {
  e.stopPropagation()
  emit('resizeStart', { id: props.component.id, direction, event: e })
}

function onDragOver(e) {
  e.dataTransfer.dropEffect = 'move'
}

function onDrop(e) {
  e.stopPropagation()
  const type = e.dataTransfer.getData('componentType')
  if (type) {
    const rect = e.currentTarget.getBoundingClientRect()
    const x = e.clientX - rect.left
    const y = e.clientY - rect.top
    const comp = store.addComponent(type, props.component.id)
    if (comp) {
      store.updateComponentStyle(comp.id, 'left', x + 'px')
      store.updateComponentStyle(comp.id, 'top', y + 'px')
      store.updateComponentStyle(comp.id, 'position', 'absolute')
      store.selectComponent(comp.id)
      store.saveHistory()
    }
  }
}
</script>

<style scoped>
.component-wrapper {
  position: absolute;
  transition: box-shadow 0.2s;
}
.component-wrapper.selected {
  box-shadow: 0 0 0 2px #1890ff;
}
.component-wrapper.locked {
  opacity: 0.7;
  cursor: not-allowed;
}
.lc-card {
  background: #fff;
  border-radius: 8px;
  box-shadow: 0 2px 12px rgba(0,0,0,0.1);
  overflow: hidden;
  height: 100%;
  display: flex;
  flex-direction: column;
}
.card-header {
  padding: 12px 16px;
  background: #f5f5f5;
  border-bottom: 1px solid #e8e8e8;
  font-weight: 600;
}
.card-content {
  flex: 1;
  padding: 16px;
  position: relative;
  min-height: 100px;
}
.drop-zone {
  position: relative;
}
.empty-tip {
  position: absolute;
  top: 50%;
  left: 50%;
  transform: translate(-50%, -50%);
  color: #999;
  font-size: 14px;
  pointer-events: none;
}
.resize-handles {
  position: absolute;
  top: 0; left: 0; right: 0; bottom: 0;
  pointer-events: none;
}
.resize-handle {
  position: absolute;
  width: 10px;
  height: 10px;
  background: #fff;
  border: 2px solid #1890ff;
  pointer-events: auto;
}
.resize-handle.n { top: -5px; left: 50%; transform: translateX(-50%); cursor: n-resize; }
.resize-handle.s { bottom: -5px; left: 50%; transform: translateX(-50%); cursor: s-resize; }
.resize-handle.e { right: -5px; top: 50%; transform: translateY(-50%); cursor: e-resize; }
.resize-handle.w { left: -5px; top: 50%; transform: translateY(-50%); cursor: w-resize; }
.resize-handle.ne { top: -5px; right: -5px; cursor: ne-resize; }
.resize-handle.nw { top: -5px; left: -5px; cursor: nw-resize; }
.resize-handle.se { bottom: -5px; right: -5px; cursor: se-resize; }
.resize-handle.sw { bottom: -5px; left: -5px; cursor: sw-resize; }
</style>
