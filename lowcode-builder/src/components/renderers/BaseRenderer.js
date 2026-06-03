import { computed } from 'vue'
import { useEditorStore } from '@/stores/editor'

export function useRenderer(props) {
  const store = useEditorStore()

  const styles = computed(() => {
    const baseStyles = props.component.styles[store.currentDevice] || {}
    return { ...baseStyles }
  })

  const computedStyle = computed(() => {
    const s = { ...styles.value }
    if (!props.component.visible) {
      s.display = 'none'
    }
    return s
  })

  const isLocked = computed(() => props.component.locked)

  return {
    store,
    styles,
    computedStyle,
    isLocked
  }
}

export function renderResizeHandles(selected, isLocked) {
  if (!selected || isLocked) return null
  
  const handles = ['n', 's', 'e', 'w', 'ne', 'nw', 'se', 'sw']
  return handles.map(dir => ({
    dir,
    class: `resize-handle ${dir}`
  }))
}
