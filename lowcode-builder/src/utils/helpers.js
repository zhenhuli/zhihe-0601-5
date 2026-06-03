export function generateId() {
  return 'comp_' + Date.now().toString(36) + Math.random().toString(36).substr(2, 9)
}

export function deepClone(obj) {
  if (obj === null || typeof obj !== 'object') return obj
  if (obj instanceof Date) return new Date(obj.getTime())
  if (obj instanceof Array) return obj.map(item => deepClone(item))
  const cloned = {}
  for (const key in obj) {
    if (Object.prototype.hasOwnProperty.call(obj, key)) {
      cloned[key] = deepClone(obj[key])
    }
  }
  return cloned
}

export function formatStyleValue(key, value) {
  if (value === null || value === undefined || value === '') return ''
  if (['width', 'height', 'left', 'top', 'right', 'bottom', 'margin', 'padding', 
       'borderRadius', 'fontSize', 'borderWidth'].includes(key)) {
    if (typeof value === 'number') return value + 'px'
    if (typeof value === 'string' && !isNaN(value) && value !== '') return value + 'px'
  }
  return value
}

export function stylesToString(styles) {
  if (!styles) return ''
  return Object.entries(styles)
    .filter(([_, v]) => v !== null && v !== undefined && v !== '')
    .map(([k, v]) => {
      const key = k.replace(/([A-Z])/g, '-$1').toLowerCase()
      return `${key}: ${formatStyleValue(k, v)}`
    })
    .join('; ')
}

export function downloadFile(content, filename, type = 'text/plain') {
  const blob = new Blob([content], { type })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = filename
  document.body.appendChild(a)
  a.click()
  document.body.removeChild(a)
  URL.revokeObjectURL(url)
}

export function copyToClipboard(text) {
  return navigator.clipboard.writeText(text)
}

export function getBoundingRect(el) {
  const rect = el.getBoundingClientRect()
  return {
    left: rect.left,
    top: rect.top,
    width: rect.width,
    height: rect.height,
    right: rect.right,
    bottom: rect.bottom
  }
}

export function snapToValue(value, gridSize) {
  return Math.round(value / gridSize) * gridSize
}

export function getAlignLines(components, currentId, device) {
  const lines = { v: [], h: [] }
  const current = components.find(c => c.id === currentId)
  if (!current) return lines

  const currentStyles = current.styles[device]
  const currentRect = {
    left: parseInt(currentStyles.left) || 0,
    top: parseInt(currentStyles.top) || 0,
    width: parseInt(currentStyles.width) || 100,
    height: parseInt(currentStyles.height) || 100
  }
  currentRect.right = currentRect.left + currentRect.width
  currentRect.bottom = currentRect.top + currentRect.height
  currentRect.centerX = currentRect.left + currentRect.width / 2
  currentRect.centerY = currentRect.top + currentRect.height / 2

  components.forEach(comp => {
    if (comp.id === currentId) return
    const styles = comp.styles[device]
    const rect = {
      left: parseInt(styles.left) || 0,
      top: parseInt(styles.top) || 0,
      width: parseInt(styles.width) || 100,
      height: parseInt(styles.height) || 100
    }
    rect.right = rect.left + rect.width
    rect.bottom = rect.top + rect.height
    rect.centerX = rect.left + rect.width / 2
    rect.centerY = rect.top + rect.height / 2

    lines.v.push(rect.left, rect.right, rect.centerX)
    lines.h.push(rect.top, rect.bottom, rect.centerY)
  })

  return { lines, currentRect }
}
