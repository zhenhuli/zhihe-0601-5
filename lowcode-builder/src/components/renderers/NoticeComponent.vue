<template>
  <div
    :class="['component-wrapper', { selected, locked: isLocked }]"
    :style="wrapperStyle"
    @mousedown="onWrapperMouseDown"
  >
    <div :style="computedStyle" class="lc-notice">
      <div class="notice-icon">
        {{ component.props.icon }}
      </div>
      <div class="notice-content">
        <div class="notice-text" :style="{ animationDuration: speed + 's' }">
          {{ currentNotice }}
        </div>
      </div>
      <div v-if="component.props.showClose" class="notice-close">
        ×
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
import { computed, ref, onMounted, onUnmounted } from 'vue'
import { useRenderer, renderResizeHandles } from './BaseRenderer'

const props = defineProps({
  component: { type: Object, required: true },
  selected: { type: Boolean, default: false }
})

const emit = defineEmits(['resizeStart'])

const { computedStyle, isLocked } = useRenderer(props)
const resizeHandles = computed(() => renderResizeHandles(props.selected, isLocked.value))

const currentIndex = ref(0)
let timer = null

const speed = computed(() => props.component.props.speed || 20)

const notices = computed(() => {
  return props.component.props.notices || ['暂无公告']
})

const currentNotice = computed(() => notices.value[currentIndex.value])

const wrapperStyle = computed(() => ({
  position: computedStyle.value.position || 'absolute',
  left: computedStyle.value.left,
  top: computedStyle.value.top,
  zIndex: computedStyle.value.zIndex || 1
}))

function startMarquee() {
  if (props.component.props.autoScroll) {
    timer = setInterval(() => {
      currentIndex.value = (currentIndex.value + 1) % notices.value.length
    }, props.component.props.interval || 3000)
  }
}

onMounted(() => {
  startMarquee()
})

onUnmounted(() => {
  if (timer) clearInterval(timer)
})

function onWrapperMouseDown(e) {
  if (isLocked.value) e.stopPropagation()
}

function onResizeStart(e, direction) {
  e.stopPropagation()
  emit('resizeStart', { id: props.component.id, direction, event: e })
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
.lc-notice {
  background: linear-gradient(135deg, #fff7e6 0%, #fff1b8 100%);
  border-radius: 6px;
  padding: 12px 16px;
  display: flex;
  align-items: center;
  gap: 12px;
  height: 100%;
  box-sizing: border-box;
  border: 1px solid #ffd591;
}
.notice-icon {
  font-size: 18px;
  flex-shrink: 0;
}
.notice-content {
  flex: 1;
  overflow: hidden;
  white-space: nowrap;
}
.notice-text {
  display: inline-block;
  white-space: nowrap;
  animation: marquee linear infinite;
  color: #d46b08;
  font-size: 14px;
}
@keyframes marquee {
  0% { transform: translateX(100%); }
  100% { transform: translateX(-100%); }
}
.notice-close {
  font-size: 18px;
  color: #d46b08;
  cursor: pointer;
  flex-shrink: 0;
  opacity: 0.7;
}
.notice-close:hover {
  opacity: 1;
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
