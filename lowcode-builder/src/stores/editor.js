import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import { generateId, deepClone } from '@/utils/helpers'
import { componentDefinitions } from '@/data/components'
import { templates } from '@/data/templates'

export const useEditorStore = defineStore('editor', () => {
  const components = ref([])
  const selectedIds = ref([])
  const history = ref([])
  const historyIndex = ref(-1)
  const clipboard = ref(null)
  const currentDevice = ref('pc')
  const favorites = ref(JSON.parse(localStorage.getItem('lc_favorites') || '[]'))
  const userTemplates = ref(JSON.parse(localStorage.getItem('lc_templates') || '[]'))
  const showGrid = ref(true)
  const snapToGrid = ref(true)
  const gridSize = ref(10)
  const showSourceCode = ref(true)
  const sourceCodeTab = ref('html')
  const previewMode = ref(false)
  const showPreview = ref(false)
  const showTemplateModal = ref(false)
  const showSaveTemplate = ref(false)

  const deviceSizes = {
    pc: { width: 1200, height: 800, label: 'PC' },
    tablet: { width: 768, height: 1024, label: '平板' },
    mobile: { width: 375, height: 667, label: '手机' }
  }

  const selectedComponents = computed(() => {
    return selectedIds.value.map(id => findComponentById(id)).filter(Boolean)
  })

  const currentComponent = computed(() => {
    if (selectedIds.value.length === 1) {
      return findComponentById(selectedIds.value[0])
    }
    return null
  })

  const canUndo = computed(() => historyIndex.value > 0)
  const canRedo = computed(() => historyIndex.value < history.value.length - 1)

  function findComponentById(id, comps = components.value) {
    return comps.find(c => c.id === id) || null
  }

  function findParentComponent(id, comps = components.value, parent = null) {
    for (const comp of comps) {
      if (comp.id === id) return { parent, list: comps }
    }
    return null
  }

  function saveHistory() {
    const state = deepClone(components.value)
    history.value = history.value.slice(0, historyIndex.value + 1)
    history.value.push(state)
    historyIndex.value = history.value.length - 1
    if (history.value.length > 50) {
      history.value.shift()
      historyIndex.value--
    }
  }

  function undo() {
    if (canUndo.value) {
      historyIndex.value--
      components.value = deepClone(history.value[historyIndex.value])
      selectedIds.value = []
    }
  }

  function redo() {
    if (canRedo.value) {
      historyIndex.value++
      components.value = deepClone(history.value[historyIndex.value])
      selectedIds.value = []
    }
  }

  function createComponent(type, parentId = null, insertIndex = -1) {
    const def = componentDefinitions[type]
    if (!def) return null

    const component = {
      id: generateId(),
      type,
      parentId,
      locked: false,
      visible: true,
      props: deepClone(def.defaultProps),
      styles: {
        pc: deepClone(def.defaultStyles),
        tablet: deepClone(def.defaultStyles),
        mobile: deepClone(def.defaultStyles)
      },
      events: {}
    }

    if (insertIndex >= 0) {
      components.value.splice(insertIndex, 0, component)
    } else {
      components.value.push(component)
    }

    saveHistory()
    return component
  }

  function removeComponent(id) {
    const idsToRemove = [id]
    findChildIds(id).forEach(childId => idsToRemove.push(childId))
    
    components.value = components.value.filter(c => !idsToRemove.includes(c.id))
    selectedIds.value = selectedIds.value.filter(sid => !idsToRemove.includes(sid))
    saveHistory()
  }

  function findChildIds(parentId) {
    const ids = []
    components.value.forEach(c => {
      if (c.parentId === parentId) {
        ids.push(c.id)
        ids.push(...findChildIds(c.id))
      }
    })
    return ids
  }

  function removeSelected() {
    const ids = [...selectedIds.value]
    ids.forEach(id => removeComponent(id))
  }

  function updateComponent(id, updates) {
    const comp = findComponentById(id)
    if (comp && !comp.locked) {
      Object.assign(comp, updates)
      saveHistory()
    }
  }

  function updateComponentProps(id, props) {
    const comp = findComponentById(id)
    if (comp && !comp.locked) {
      Object.assign(comp.props, props)
      saveHistory()
    }
  }

  function updateComponentStyles(id, styles, device = currentDevice.value) {
    const comp = findComponentById(id)
    if (comp && !comp.locked) {
      Object.assign(comp.styles[device], styles)
      saveHistory()
    }
  }

  function selectComponent(id, multi = false) {
    if (multi) {
      if (selectedIds.value.includes(id)) {
        selectedIds.value = selectedIds.value.filter(sid => sid !== id)
      } else {
        selectedIds.value.push(id)
      }
    } else {
      selectedIds.value = [id]
    }
  }

  function clearSelection() {
    selectedIds.value = []
  }

  function copyComponent() {
    if (selectedIds.value.length) {
      const ids = [...selectedIds.value]
      selectedIds.value.forEach(id => {
        findChildIds(id).forEach(childId => {
          if (!ids.includes(childId)) ids.push(childId)
        })
      })
      const comps = ids.map(id => findComponentById(id)).filter(Boolean)
      clipboard.value = deepClone(comps)
    }
  }

  function pasteComponent() {
    if (!clipboard.value) return

    const offset = 20
    const idMap = {}
    const newComps = []

    clipboard.value.forEach(comp => {
      const newComp = deepClone(comp)
      const oldId = newComp.id
      newComp.id = generateId()
      idMap[oldId] = newComp.id

      const styles = newComp.styles[currentDevice.value]
      if (!newComp.parentId) {
        if (styles.position === 'absolute') {
          styles.left = (parseInt(styles.left) || 0) + offset
          styles.top = (parseInt(styles.top) || 0) + offset
        }
      }

      newComps.push(newComp)
    })

    newComps.forEach(comp => {
      if (comp.parentId && idMap[comp.parentId]) {
        comp.parentId = idMap[comp.parentId]
      }
      components.value.push(comp)
    })

    if (newComps.length > 0) {
      selectedIds.value = [newComps[0].id]
    }

    saveHistory()
  }

  function regenerateIds(comps) {
    const idMap = {}
    comps.forEach(comp => {
      const oldId = comp.id
      comp.id = generateId()
      idMap[oldId] = comp.id
    })
    comps.forEach(comp => {
      if (comp.parentId && idMap[comp.parentId]) {
        comp.parentId = idMap[comp.parentId]
      }
    })
  }

  function duplicateComponent(id) {
    const comp = findComponentById(id)
    if (!comp) return

    selectComponent(id)
    copyComponent()
    pasteComponent()
  }

  function toggleLock(id) {
    const comp = findComponentById(id)
    if (comp) {
      comp.locked = !comp.locked
      saveHistory()
    }
  }

  function lockSelected() {
    selectedIds.value.forEach(id => toggleLock(id))
  }

  function moveComponent(id, dx, dy) {
    const comp = findComponentById(id)
    if (!comp || comp.locked) return

    const styles = comp.styles[currentDevice.value]
    if (styles.position !== 'absolute') {
      styles.position = 'absolute'
    }

    let newLeft = (parseInt(styles.left) || 0) + dx
    let newTop = (parseInt(styles.top) || 0) + dy

    if (snapToGrid.value) {
      newLeft = Math.round(newLeft / gridSize.value) * gridSize.value
      newTop = Math.round(newTop / gridSize.value) * gridSize.value
    }

    styles.left = newLeft + 'px'
    styles.top = newTop + 'px'
  }

  function moveSelected(dx, dy) {
    selectedIds.value.forEach(id => moveComponent(id, dx, dy))
    saveHistory()
  }

  function resizeComponent(id, direction, dx, dy) {
    const comp = findComponentById(id)
    if (!comp || comp.locked) return

    const styles = comp.styles[currentDevice.value]
    let width = parseInt(styles.width) || 100
    let height = parseInt(styles.height) || 100
    let left = parseInt(styles.left) || 0
    let top = parseInt(styles.top) || 0

    if (direction.includes('e')) width += dx
    if (direction.includes('s')) height += dy
    if (direction.includes('w')) { width -= dx; left += dx }
    if (direction.includes('n')) { height -= dy; top += dy }

    width = Math.max(20, width)
    height = Math.max(20, height)

    if (snapToGrid.value) {
      width = Math.round(width / gridSize.value) * gridSize.value
      height = Math.round(height / gridSize.value) * gridSize.value
      left = Math.round(left / gridSize.value) * gridSize.value
      top = Math.round(top / gridSize.value) * gridSize.value
    }

    styles.width = width + 'px'
    styles.height = height + 'px'
    styles.left = left + 'px'
    styles.top = top + 'px'
  }

  function setCurrentDevice(device) {
    currentDevice.value = device
  }

  function toggleFavorite(type) {
    const index = favorites.value.indexOf(type)
    if (index > -1) {
      favorites.value.splice(index, 1)
    } else {
      favorites.value.push(type)
    }
    localStorage.setItem('lc_favorites', JSON.stringify(favorites.value))
  }

  function isFavorite(type) {
    return favorites.value.includes(type)
  }

  function clearCanvas() {
    if (confirm('确定要清空画布吗？此操作不可撤销。')) {
      components.value = []
      selectedIds.value = []
      saveHistory()
    }
  }

  function applyTemplate(template) {
    const flatComps = []
    function flatten(comps, parentId = null) {
      comps.forEach(comp => {
        const children = comp.children || []
        const flatComp = { ...comp, parentId }
        delete flatComp.children
        flatComps.push(flatComp)
        if (children.length > 0) {
          flatten(children, comp.id)
        }
      })
    }
    flatten(deepClone(template.components))
    components.value = flatComps
    selectedIds.value = []
    regenerateIds(components.value)
    saveHistory()
  }

  function saveAsTemplate(name) {
    const template = {
      id: generateId(),
      name,
      components: deepClone(components.value),
      createdAt: Date.now()
    }
    userTemplates.value.push(template)
    localStorage.setItem('lc_templates', JSON.stringify(userTemplates.value))
  }

  function deleteUserTemplate(id) {
    userTemplates.value = userTemplates.value.filter(t => t.id !== id)
    localStorage.setItem('lc_templates', JSON.stringify(userTemplates.value))
  }

  function getAllTemplates() {
    return [
      ...templates.map(t => ({ ...t, builtin: true })),
      ...userTemplates.value.map(t => ({ ...t, builtin: false }))
    ]
  }

  function loadProject(project) {
    components.value = deepClone(project.components)
    history.value = [deepClone(components.value)]
    historyIndex.value = 0
    selectedIds.value = []
  }

  function exportProject() {
    return {
      version: '1.0',
      createdAt: Date.now(),
      components: deepClone(components.value)
    }
  }

  function setComponentZIndex(id, zIndex) {
    const comp = findComponentById(id)
    if (comp) {
      comp.styles[currentDevice.value].zIndex = zIndex
      saveHistory()
    }
  }

  function bringToFront(id) {
    const maxZ = Math.max(0, ...components.value.map(c => parseInt(c.styles[currentDevice.value].zIndex) || 0))
    setComponentZIndex(id, maxZ + 1)
  }

  function sendToBack(id) {
    const minZ = Math.min(0, ...components.value.map(c => parseInt(c.styles[currentDevice.value].zIndex) || 0))
    setComponentZIndex(id, minZ - 1)
  }

  saveHistory()

  const getComponentById = findComponentById
  const addComponent = createComponent
  const removeSelectedComponents = removeSelected
  const copyComponents = copyComponent
  const pasteComponents = pasteComponent
  const loadTemplate = applyTemplate
  const saveUserTemplate = saveAsTemplate

  function updateComponentStyle(id, key, value) {
    const comp = findComponentById(id)
    if (comp) {
      comp.styles[currentDevice.value][key] = value
    }
  }

  function selectAllComponents() {
    selectedIds.value = components.value.map(c => c.id)
  }

  function toggleLockSelected() {
    selectedIds.value.forEach(id => {
      const comp = findComponentById(id)
      if (comp) {
        comp.locked = !comp.locked
      }
    })
    saveHistory()
  }

  return {
    components,
    selectedIds,
    selectedComponents,
    currentComponent,
    currentDevice,
    deviceSizes,
    history,
    historyIndex,
    canUndo,
    canRedo,
    clipboard,
    favorites,
    userTemplates,
    showGrid,
    snapToGrid,
    gridSize,
    showSourceCode,
    sourceCodeTab,
    previewMode,
    showPreview,
    showTemplateModal,
    showSaveTemplate,

    findComponentById,
    findParentComponent,
    getComponentById,
    addComponent,
    updateComponentStyle,
    removeSelectedComponents,
    copyComponents,
    pasteComponents,
    selectAllComponents,
    toggleLockSelected,
    loadTemplate,
    saveUserTemplate,
    undo,
    redo,
    createComponent,
    removeComponent,
    removeSelected,
    updateComponent,
    updateComponentProps,
    updateComponentStyles,
    selectComponent,
    clearSelection,
    copyComponent,
    pasteComponent,
    duplicateComponent,
    toggleLock,
    lockSelected,
    moveComponent,
    moveSelected,
    resizeComponent,
    setCurrentDevice,
    toggleFavorite,
    isFavorite,
    clearCanvas,
    applyTemplate,
    saveAsTemplate,
    deleteUserTemplate,
    getAllTemplates,
    loadProject,
    exportProject,
    setComponentZIndex,
    bringToFront,
    sendToBack,
    saveHistory
  }
})
