<template>
  <div
    :class="['component-wrapper', { selected, locked: isLocked }]"
    :style="wrapperStyle"
    @mousedown="onWrapperMouseDown"
  >
    <div :style="computedStyle" class="lc-countdown">
      <div v-if="component.props.showTitle" class="countdown-title">
        {{ component.props.title }}
      </div>
      <div class="countdown-timer">
        <div class="time-block">
          <span class="time-value">{{ timeLeft.days }}</span>
          <span class="time-label">天</span>
        </div>
        <span class="time-separator">:</span>
        <div class="time-block">
          <span class="time-value">{{ timeLeft.hours }}</span>
          <span class="time-label">时</span>
        </div>
        <span class="time-separator">:</span>
        <div class="time-block">
          <span class="time-value">{{ timeLeft.minutes }}</span>
          <span class="time-label">分</span>
        </div>
        <span class="time-separator">:</span>
        <div class="time-block">
          <span class="time-value">{{ timeLeft.seconds }}</span>
          <span class="time-label">秒</span>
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
import { computed, ref, onMounted, onUnmounted } from 'vue'
import { useRenderer, renderResizeHandles } from './BaseRenderer'

const props = defineProps({
  component: { type: Object, required: true },
  selected: { type: Boolean, default: false }
})

const emit = defineEmits(['resizeStart'])

const { computedStyle, isLocked } = useRenderer(props)
const resizeHandles = computed(() => renderResizeHandles(props.selected, isLocked.value))

const now = ref(Date.now())
let timer = null

const timeLeft = computed(() => {
  const targetTime = new Date(props.component.props.targetTime).getTime()
  let diff = Math.max(0, targetTime - now.value)
  
  const days = Math.floor(diff / (1000 * 60 * 60 * 24))
  diff -= days * (1000 * 60 * 60 * 24)
  const hours = Math.floor(diff / (1000 * 60 * 60))
  diff -= hours * (1000 * 60 * 60)
  const minutes = Math.floor(diff / (1000 * 60))
  diff -= minutes * (1000 * 60)
  const seconds = Math.floor(diff / 1000)
  
  return {
    days: String(days).padStart(2, '0'),
    hours: String(hours).padStart(2, '0'),
    minutes: String(minutes).padStart(2, '0'),
    seconds: String(seconds).padStart(2, '0')
  }
})

const wrapperStyle = computed(() => ({
  position: computedStyle.value.position || 'absolute',
  left: computedStyle.value.left,
  top: computedStyle.value.top,
  zIndex: computedStyle.value.zIndex || 1
}))

onMounted(() => {
  timer = setInterval(() => {
    now.value = Date.now()
  }, 1000)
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
.lc-countdown {
  background: #fff;
  border-radius: 8px;
  padding: 20px;
  height: 100%;
  box-sizing: border-box;
  display: flex;
  flex-direction: column;
  justify-content: center;
  align-items: center;
}
.countdown-title {
  font-size: 16px;
  font-weight: 600;
  margin-bottom: 16px;
  color: #333;
}
.countdown-timer {
  display: flex;
  align-items: center;
  gap: 4px;
}
.time-block {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 4px;
}
.time-value {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: #fff;
  padding: 8px 12px;
  border-radius: 6px;
  font-size: 20px;
  font-weight: 700;
  font-family: 'Monaco', 'Menlo', monospace;
  min-width: 40px;
  text-align: center;
}
.time-label {
  font-size: 12px;
  color: #999;
}
.time-separator {
  font-size: 20px;
  font-weight: 700;
  color: #667eea;
  margin: 0 4px 16px 4px;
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
