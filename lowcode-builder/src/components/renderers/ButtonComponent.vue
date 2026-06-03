<template>
  <div
    :class="['component-wrapper', { selected, locked: isLocked }]"
    :style="wrapperStyle"
    @mousedown="onWrapperMouseDown"
  >
    <button
      :disabled="component.props.disabled"
      :style="computedStyle"
      class="lc-button"
    >
      {{ component.props.text }}
    </button>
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

const props = defineProps({
  component: { type: Object, required: true },
  selected: { type: Boolean, default: false }
})

const emit = defineEmits(['resizeStart'])

const { computedStyle, isLocked } = useRenderer(props)

const resizeHandles = computed(() => renderResizeHandles(props.selected, isLocked.value))

const wrapperStyle = computed(() => ({
  position: computedStyle.value.position || 'absolute',
  left: computedStyle.value.left,
  top: computedStyle.value.top,
  zIndex: computedStyle.value.zIndex || 1
}))

function onWrapperMouseDown(e) {
  if (isLocked.value) {
    e.stopPropagation()
  }
}

function onResizeStart(e, direction) {
  e.stopPropagation()
  emit('resizeStart', {
    id: props.component.id,
    direction,
    event: e
  })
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

.lc-button {
  border: none;
  cursor: pointer;
  transition: all 0.3s;
  outline: none;
  font-family: inherit;
  user-select: none;
  display: flex;
  align-items: center;
  justify-content: center;
}

.resize-handles {
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  pointer-events: none;
}

.resize-handle {
  position: absolute;
  width: 10px;
  height: 10px;
  background: #fff;
  border: 2px solid #1890ff;
  pointer-events: auto;
  cursor: pointer;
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
