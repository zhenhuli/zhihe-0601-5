<template>
  <component
    :is="currentComponent"
    :component="component"
    :selected="isSelected"
    :draggable="!store.previewMode"
    @mousedown="onMouseDown"
    @mouseenter="onMouseEnter"
    @mouseleave="onMouseLeave"
    @dragStart="$emit('dragStart', $event)"
    @resizeStart="$emit('resizeStart', $event)"
  />
</template>

<script setup>
import { computed } from 'vue'
import { useEditorStore } from '@/stores/editor'
import ButtonComponent from './renderers/ButtonComponent.vue'
import InputComponent from './renderers/InputComponent.vue'
import TextComponent from './renderers/TextComponent.vue'
import ImageComponent from './renderers/ImageComponent.vue'
import GridComponent from './renderers/GridComponent.vue'
import CardComponent from './renderers/CardComponent.vue'
import ModalComponent from './renderers/ModalComponent.vue'
import SplitComponent from './renderers/SplitComponent.vue'
import CarouselComponent from './renderers/CarouselComponent.vue'
import FormComponent from './renderers/FormComponent.vue'
import TableComponent from './renderers/TableComponent.vue'
import CountdownComponent from './renderers/CountdownComponent.vue'
import NoticeComponent from './renderers/NoticeComponent.vue'

const props = defineProps({
  component: {
    type: Object,
    required: true
  }
})

const emit = defineEmits(['select', 'dragStart', 'dragMove', 'dragEnd', 'resizeStart', 'mouseEnter', 'mouseLeave'])

const store = useEditorStore()

const comp = {
  button: ButtonComponent,
  input: InputComponent,
  text: TextComponent,
  image: ImageComponent,
  grid: GridComponent,
  card: CardComponent,
  modal: ModalComponent,
  split: SplitComponent,
  carousel: CarouselComponent,
  form: FormComponent,
  table: TableComponent,
  countdown: CountdownComponent,
  notice: NoticeComponent
}

const isSelected = computed(() => {
  return store.selectedIds.includes(props.component.id)
})

const currentComponent = computed(() => {
  return comp[props.component.type]
})

function onMouseDown(e) {
  if (store.previewMode) return
  if (props.component.locked) return
  
  e.stopPropagation()
  
  const isMulti = e.ctrlKey || e.metaKey
  store.selectComponent(props.component.id, isMulti)
  
  emit('select', props.component.id)
  emit('dragStart', {
    id: props.component.id,
    event: e
  })
}

function onMouseEnter() {
  emit('mouseEnter', props.component.id)
}

function onMouseLeave() {
  emit('mouseLeave', props.component.id)
}
</script>
