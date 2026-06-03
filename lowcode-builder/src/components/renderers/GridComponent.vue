<template>
  <div
    :class="['component-wrapper', 'layout-container', { selected, locked: isLocked }]"
    :style="wrapperStyle"
    @mousedown="onWrapperMouseDown"
  >
    <div :style="computedStyle" class="lc-grid">
      <div
        v-for="(col, index) in columns"
        :key="index"
        class="grid-col drop-zone"
        @dragover.prevent="onDragOver($event, index)"
        @drop="onDrop($event, index)"
      >
        <ComponentRenderer
          v-for="child in getColumnChildren(index)"
          :key="child.id"
          :component="child"
          @dragStart="$emit('dragStart', $event)"
          @resizeStart="$emit('resizeStart', $event)"
          @select="$emit('select', $event)"
        />
        <div v-if="!getColumnChildren(index).length" class="empty-tip">
          拖入组件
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

const columns = computed(() => {
  const cols = props.component.props.columns || 3
  return Array(cols).fill(null)
})

function getColumnChildren(colIndex) {
  return store.components.filter(
    c => c.parentId === props.component.id && c.props.gridColumn === colIndex
  )
}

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

function onDrop(e, colIndex) {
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
      store.updateComponentProps(comp.id, { gridColumn: colIndex })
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
.lc-grid {
  display: flex;
  gap: 16px;
  height: 100%;
  background: #fff;
  padding: 16px;
  box-sizing: border-box;
}
.grid-col {
  flex: 1;
  position: relative;
  min-height: 120px;
  border: 1px dashed #d9d9d9;
  border-radius: 4px;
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
  font-size: 12px;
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
