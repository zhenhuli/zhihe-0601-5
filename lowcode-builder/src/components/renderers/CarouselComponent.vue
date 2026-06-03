<template>
  <div
    :class="['component-wrapper', { selected, locked: isLocked }]"
    :style="wrapperStyle"
    @mousedown="onWrapperMouseDown"
  >
    <div :style="computedStyle" class="lc-carousel">
      <div class="carousel-track">
        <div
          v-for="(slide, index) in component.props.slides"
          :key="index"
          class="carousel-slide"
          :class="{ active: index === currentSlide }"
        >
          <img :src="slide.image" :alt="slide.title" draggable="false" />
          <div v-if="slide.title" class="slide-caption">
            <h3>{{ slide.title }}</h3>
            <p>{{ slide.description }}</p>
          </div>
        </div>
      </div>
      <div class="carousel-dots">
        <span
          v-for="(_, i) in component.props.slides"
          :key="i"
          :class="['dot', { active: i === currentSlide }]"
        ></span>
      </div>
      <div class="carousel-arrow prev">‹</div>
      <div class="carousel-arrow next">›</div>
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

const currentSlide = ref(0)
let timer = null

const wrapperStyle = computed(() => ({
  position: computedStyle.value.position || 'absolute',
  left: computedStyle.value.left,
  top: computedStyle.value.top,
  zIndex: computedStyle.value.zIndex || 1
}))

function startAutoPlay() {
  if (props.component.props.autoPlay) {
    timer = setInterval(() => {
      const slides = props.component.props.slides?.length || 1
      currentSlide.value = (currentSlide.value + 1) % slides
    }, props.component.props.interval || 3000)
  }
}

function stopAutoPlay() {
  if (timer) {
    clearInterval(timer)
    timer = null
  }
}

onMounted(() => {
  startAutoPlay()
})

onUnmounted(() => {
  stopAutoPlay()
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
.lc-carousel {
  position: relative;
  overflow: hidden;
  height: 100%;
  width: 100%;
}
.carousel-track {
  position: relative;
  height: 100%;
}
.carousel-slide {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  opacity: 0;
  transition: opacity 0.5s;
}
.carousel-slide.active {
  opacity: 1;
}
.carousel-slide img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}
.slide-caption {
  position: absolute;
  bottom: 0;
  left: 0;
  right: 0;
  padding: 20px;
  background: linear-gradient(transparent, rgba(0,0,0,0.7));
  color: #fff;
}
.slide-caption h3 {
  margin: 0 0 8px 0;
}
.slide-caption p {
  margin: 0;
  opacity: 0.9;
}
.carousel-dots {
  position: absolute;
  bottom: 10px;
  left: 50%;
  transform: translateX(-50%);
  display: flex;
  gap: 8px;
}
.dot {
  width: 8px;
  height: 8px;
  border-radius: 50%;
  background: rgba(255,255,255,0.5);
  cursor: pointer;
  transition: all 0.3s;
}
.dot.active {
  background: #fff;
  width: 24px;
  border-radius: 4px;
}
.carousel-arrow {
  position: absolute;
  top: 50%;
  transform: translateY(-50%);
  width: 36px;
  height: 36px;
  background: rgba(0,0,0,0.3);
  color: #fff;
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: 50%;
  cursor: pointer;
  font-size: 24px;
}
.carousel-arrow.prev {
  left: 10px;
}
.carousel-arrow.next {
  right: 10px;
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
