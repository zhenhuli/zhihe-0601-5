import { componentDefinitions } from '@/data/components'
import { stylesToString } from '@/utils/helpers'

function getComponentStyles(component, device = 'pc') {
  return component.styles[device] || component.styles.pc || {}
}

function generateComponentHTML(component, indent = '', device = 'pc') {
  const def = componentDefinitions[component.type]
  if (!def) return ''

  const styles = getComponentStyles(component, device)
  const props = component.props
  const styleStr = stylesToString(styles)

  let html = ''
  const id = `comp-${component.id}`

  switch (component.type) {
    case 'button':
      html = `${indent}<button id="${id}" class="lc-btn" style="${styleStr}" ${props.disabled ? 'disabled' : ''}>${props.text}</button>`
      break

    case 'input':
      html = `${indent}<input id="${id}" class="lc-input" type="${props.type}" placeholder="${props.placeholder}" value="${props.value || ''}" style="${styleStr}" ${props.disabled ? 'disabled' : ''} ${props.readonly ? 'readonly' : ''} />`
      break

    case 'text':
      const tag = props.tag || 'p'
      html = `${indent}<${tag} id="${id}" class="lc-text" style="${styleStr}">${props.content}</${tag}>`
      break

    case 'image':
      html = `${indent}<img id="${id}" class="lc-image" src="${props.src}" alt="${props.alt || ''}" style="${styleStr}" />`
      break

    case 'grid':
      const columns = props.columns || 2
      const gap = props.gap || '16px'
      const gridStyle = stylesToString({
        ...styles,
        display: 'grid',
        gridTemplateColumns: `repeat(${columns}, 1fr)`,
        gap: gap
      })
      html = `${indent}<div id="${id}" class="lc-grid" style="${gridStyle}">`
      if (component.children && component.children.length) {
        component.children.forEach(child => {
          html += '\n' + generateComponentHTML(child, indent + '  ', device)
        })
      }
      html += `\n${indent}</div>`
      break

    case 'card':
      html = `${indent}<div id="${id}" class="lc-card" style="${styleStr}">`
      if (props.showTitle && props.title) {
        html += `\n${indent}  <div class="lc-card-title" style="font-size: 16px; font-weight: bold; margin-bottom: 12px; color: #333;">${props.title}</div>`
      }
      if (component.children && component.children.length) {
        html += `\n${indent}  <div class="lc-card-body">`
        component.children.forEach(child => {
          html += '\n' + generateComponentHTML(child, indent + '    ', device)
        })
        html += `\n${indent}  </div>`
      }
      html += `\n${indent}</div>`
      break

    case 'modal':
      const maskStyle = 'position: fixed; left: 0; top: 0; width: 100%; height: 100%; background: rgba(0,0,0,0.5); z-index: 999; display: flex; align-items: center; justify-content: center;'
      html = `${indent}<div id="${id}-mask" class="lc-modal-mask" style="${props.visible ? maskStyle : maskStyle + ' display: none;'}">`
      html += `\n${indent}  <div id="${id}" class="lc-modal" style="${styleStr}">`
      if (props.title) {
        html += `\n${indent}    <div class="lc-modal-title" style="font-size: 18px; font-weight: bold; margin-bottom: 16px; color: #333;">${props.title}</div>`
      }
      if (component.children && component.children.length) {
        html += `\n${indent}    <div class="lc-modal-body">`
        component.children.forEach(child => {
          html += '\n' + generateComponentHTML(child, indent + '      ', device)
        })
        html += `\n${indent}    </div>`
      }
      html += `\n${indent}  </div>`
      html += `\n${indent}</div>`
      break

    case 'split':
      const direction = props.direction || 'horizontal'
      const ratio = props.ratio || '1:1'
      const parts = ratio.split(':').map(Number)
      const flexDir = direction === 'horizontal' ? 'row' : 'column'
      const flexStyle = stylesToString({
        ...styles,
        display: 'flex',
        flexDirection: flexDir,
        gap: styles.gap || '10px'
      })
      html = `${indent}<div id="${id}" class="lc-split" style="${flexStyle}">`
      if (component.children && component.children.length) {
        component.children.forEach((child, index) => {
          const flex = parts[index % parts.length] || 1
          const childStyle = `flex: ${flex}; min-width: 0;`
          html += `\n${indent}  <div class="lc-split-item" style="${childStyle}">`
          html += '\n' + generateComponentHTML(child, indent + '    ', device)
          html += `\n${indent}  </div>`
        })
      }
      html += `\n${indent}</div>`
      break

    case 'carousel':
      html = `${indent}<div id="${id}" class="lc-carousel" style="${styleStr}">`
      if (props.images && props.images.length) {
        html += `\n${indent}  <div class="lc-carousel-track" style="display: flex; width: 100%; height: 100%;">`
        props.images.forEach((img, idx) => {
          const display = idx === 0 ? 'block' : 'none'
          html += `\n${indent}    <img src="${img.src}" alt="${img.title || ''}" data-index="${idx}" style="flex: 0 0 100%; height: 100%; object-fit: cover; display: ${display};" />`
        })
        html += `\n${indent}  </div>`
        if (props.showArrows) {
          html += `\n${indent}  <button class="lc-carousel-prev" style="position: absolute; left: 10px; top: 50%; transform: translateY(-50%); width: 36px; height: 36px; border-radius: 50%; background: rgba(0,0,0,0.3); color: #fff; border: none; cursor: pointer;">‹</button>`
          html += `\n${indent}  <button class="lc-carousel-next" style="position: absolute; right: 10px; top: 50%; transform: translateY(-50%); width: 36px; height: 36px; border-radius: 50%; background: rgba(0,0,0,0.3); color: #fff; border: none; cursor: pointer;">›</button>`
        }
        if (props.showDots) {
          html += `\n${indent}  <div class="lc-carousel-dots" style="position: absolute; bottom: 12px; left: 50%; transform: translateX(-50%); display: flex; gap: 8px;">`
          props.images.forEach((_, idx) => {
            const active = idx === 0 ? 'background: #fff;' : 'background: rgba(255,255,255,0.5);'
            html += `\n${indent}    <span data-index="${idx}" class="lc-carousel-dot" style="width: 8px; height: 8px; border-radius: 50%; ${active} cursor: pointer;"></span>`
          })
          html += `\n${indent}  </div>`
        }
      }
      html += `\n${indent}</div>`
      break

    case 'form':
      html = `${indent}<form id="${id}" class="lc-form" style="${styleStr}">`
      if (props.title) {
        html += `\n${indent}  <div class="lc-form-title" style="font-size: 18px; font-weight: bold; margin-bottom: 16px; color: #333;">${props.title}</div>`
      }
      if (component.children && component.children.length) {
        component.children.forEach(child => {
          html += '\n' + generateComponentHTML(child, indent + '  ', device)
        })
      }
      html += `\n${indent}  <button type="submit" class="lc-form-submit" style="margin-top: 16px; width: 100%; height: 40px; background: #1890ff; color: #fff; border: none; border-radius: 4px; cursor: pointer;">${props.submitText || '提交'}</button>`
      html += `\n${indent}</form>`
      break

    case 'table':
      const borderStyle = props.bordered ? 'border: 1px solid #e8e8e8;' : ''
      html = `${indent}<table id="${id}" class="lc-table" style="${styleStr} ${borderStyle}">`
      if (props.columns && props.columns.length) {
        html += `\n${indent}  <thead><tr style="background: #fafafa;">`
        props.columns.forEach(col => {
          html += `<th style="padding: 12px; text-align: left; ${borderStyle} font-weight: bold;">${col.title}</th>`
        })
        html += `</tr></thead>`
      }
      if (props.data && props.data.length) {
        html += `\n${indent}  <tbody>`
        props.data.forEach((row, rowIdx) => {
          const bgColor = props.striped && rowIdx % 2 === 1 ? 'background: #fafafa;' : ''
          html += `\n${indent}    <tr style="${bgColor}">`
          props.columns.forEach(col => {
            html += `<td style="padding: 12px; ${borderStyle}">${row[col.key] || ''}</td>`
          })
          html += `</tr>`
        })
        html += `\n${indent}  </tbody>`
      }
      html += `\n${indent}</table>`
      break

    case 'countdown':
      html = `${indent}<div id="${id}" class="lc-countdown" style="${styleStr}" data-end-time="${props.endTime}" data-format="${props.format}">00天 00:00:00</div>`
      break

    case 'notice':
      const iconHtml = props.showIcon ? '📢&nbsp;&nbsp;' : ''
      html = `${indent}<div id="${id}" class="lc-notice" style="${styleStr}; overflow: hidden;" data-speed="${props.speed}" data-direction="${props.direction}">`
      html += `\n${indent}  <div class="lc-notice-content" style="white-space: nowrap;">${iconHtml}${props.content}</div>`
      html += `\n${indent}</div>`
      break

    default:
      html = `${indent}<div id="${id}" class="lc-unknown" style="${styleStr}">${component.type}</div>`
  }

  return html
}

export function generateHTML(components, device = 'pc') {
  let html = `<!DOCTYPE html>
<html lang="zh-CN">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>生成的页面</title>
  <style>
    * { margin: 0; padding: 0; box-sizing: border-box; }
    body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; }
  </style>
</head>
<body style="position: relative; min-height: 100vh; background: #fff;">
`

  components.forEach(comp => {
    html += generateComponentHTML(comp, '  ', device) + '\n'
  })

  html += `</body>
</html>`

  return html
}

export function generateCSS(components, device = 'pc') {
  let css = `/* 低代码生成的CSS样式 */
/* 设备类型: ${device} */

* {
  margin: 0;
  padding: 0;
  box-sizing: border-box;
}

body {
  font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif;
  -webkit-font-smoothing: antialiased;
  -moz-osx-font-smoothing: grayscale;
  background: #ffffff;
  position: relative;
  min-height: 100vh;
}

.lc-btn {
  border: none;
  cursor: pointer;
  transition: all 0.3s ease;
  outline: none;
  font-family: inherit;
}

.lc-btn:hover {
  opacity: 0.85;
}

.lc-btn:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

.lc-input {
  border: 1px solid #d9d9d9;
  transition: all 0.3s ease;
  font-family: inherit;
}

.lc-input:focus {
  border-color: #1890ff;
  box-shadow: 0 0 0 2px rgba(24, 144, 255, 0.2);
}

.lc-text {
  word-break: break-word;
}

.lc-image {
  display: block;
  max-width: 100%;
}

.lc-card {
  position: relative;
}

.lc-grid {
  position: relative;
}

.lc-split {
  position: relative;
}

.lc-carousel {
  position: relative;
  overflow: hidden;
}

.lc-carousel-track {
  position: relative;
  height: 100%;
}

.lc-table {
  border-collapse: collapse;
  width: 100%;
}

.lc-countdown {
  font-variant-numeric: tabular-nums;
}

.lc-notice {
  overflow: hidden;
  position: relative;
}

.lc-notice-content {
  display: inline-block;
  white-space: nowrap;
}
`

  function addComponentStyles(component, css, device) {
    const styles = getComponentStyles(component, device)
    const id = `comp-${component.id}`
    css += `\n#${id} {\n`
    Object.entries(styles).forEach(([key, value]) => {
      if (value !== null && value !== undefined && value !== '') {
        const cssKey = key.replace(/([A-Z])/g, '-$1').toLowerCase()
        css += `  ${cssKey}: ${value};\n`
      }
    })
    css += `}\n`

    if (component.children && component.children.length) {
      component.children.forEach(child => {
        css = addComponentStyles(child, css, device)
      })
    }

    return css
  }

  components.forEach(comp => {
    css = addComponentStyles(comp, css, device)
  })

  return css
}

export function generateJS(components, device = 'pc') {
  let js = `// 低代码生成的JavaScript代码
// 设备类型: ${device}

(function() {
  'use strict';

  // 轮播图功能
  function initCarousels() {
    const carousels = document.querySelectorAll('.lc-carousel');
    carousels.forEach(carousel => {
      const images = carousel.querySelectorAll('img[data-index]');
      const dots = carousel.querySelectorAll('.lc-carousel-dot');
      const prevBtn = carousel.querySelector('.lc-carousel-prev');
      const nextBtn = carousel.querySelector('.lc-carousel-next');
      let currentIndex = 0;
      let timer = null;

      const autoplay = carousel.dataset.autoplay !== 'false';
      const interval = parseInt(carousel.dataset.interval) || 3000;

      function show(index) {
        currentIndex = (index + images.length) % images.length;
        images.forEach((img, i) => {
          img.style.display = i === currentIndex ? 'block' : 'none';
        });
        dots.forEach((dot, i) => {
          dot.style.background = i === currentIndex ? '#fff' : 'rgba(255,255,255,0.5)';
        });
      }

      function next() {
        show(currentIndex + 1);
      }

      function prev() {
        show(currentIndex - 1);
      }

      function startAutoPlay() {
        if (autoplay && images.length > 1) {
          timer = setInterval(next, interval);
        }
      }

      function stopAutoPlay() {
        if (timer) {
          clearInterval(timer);
          timer = null;
        }
      }

      dots.forEach((dot, i) => {
        dot.addEventListener('click', () => {
          show(i);
        });
      });

      if (prevBtn) {
        prevBtn.addEventListener('click', prev);
      }
      if (nextBtn) {
        nextBtn.addEventListener('click', next);
      }

      carousel.addEventListener('mouseenter', stopAutoPlay);
      carousel.addEventListener('mouseleave', startAutoPlay);

      startAutoPlay();
    });
  }

  // 倒计时功能
  function initCountdowns() {
    const countdowns = document.querySelectorAll('.lc-countdown');
    countdowns.forEach(el => {
      const endTime = parseInt(el.dataset.endTime) || Date.now() + 86400000;
      const format = el.dataset.format || 'DD天 HH:mm:ss';

      function update() {
        const now = Date.now();
        let diff = Math.max(0, endTime - now);

        const days = Math.floor(diff / 86400000);
        diff -= days * 86400000;
        const hours = Math.floor(diff / 3600000);
        diff -= hours * 3600000;
        const minutes = Math.floor(diff / 60000);
        diff -= minutes * 60000;
        const seconds = Math.floor(diff / 1000);

        let text = format
          .replace('DD', String(days).padStart(2, '0'))
          .replace('HH', String(hours).padStart(2, '0'))
          .replace('mm', String(minutes).padStart(2, '0'))
          .replace('ss', String(seconds).padStart(2, '0'));

        el.textContent = text;
      }

      update();
      setInterval(update, 1000);
    });
  }

  // 公告栏滚动功能
  function initNotices() {
    const notices = document.querySelectorAll('.lc-notice');
    notices.forEach(el => {
      const content = el.querySelector('.lc-notice-content');
      if (!content) return;

      const speed = parseInt(el.dataset.speed) || 50;
      const direction = el.dataset.direction || 'left';

      let position = 0;
      const contentWidth = content.offsetWidth;
      const containerWidth = el.offsetWidth;

      if (contentWidth <= containerWidth) return;

      function scroll() {
        if (direction === 'left' || direction === 'right') {
          if (direction === 'left') {
            position--;
            if (position < -contentWidth) {
              position = containerWidth;
            }
          } else {
            position++;
            if (position > containerWidth) {
              position = -contentWidth;
            }
          }
          content.style.transform = \`translateX(\${position}px)\`;
        } else {
          if (direction === 'up') {
            position--;
            if (position < -content.offsetHeight) {
              position = containerWidth;
            }
          } else {
            position++;
            if (position > el.offsetHeight) {
              position = -content.offsetHeight;
            }
          }
          content.style.transform = \`translateY(\${position}px)\`;
        }
      }

      setInterval(scroll, 1000 / speed * 16);
    });
  }

  // 表单提交处理
  function initForms() {
    const forms = document.querySelectorAll('.lc-form');
    forms.forEach(form => {
      form.addEventListener('submit', function(e) {
        e.preventDefault();
        const formData = new FormData(form);
        const data = {};
        formData.forEach((value, key) => {
          data[key] = value;
        });
        console.log('表单提交数据:', data);
        alert('提交成功！');
      });
    });
  }

  // 点击事件处理
  function initClickEvents() {
    document.querySelectorAll('[data-link]').forEach(el => {
      el.addEventListener('click', function() {
        const link = this.dataset.link;
        if (link) {
          window.location.href = link;
        }
      });
    });
  }

  // 弹窗功能
  function initModals() {
    document.querySelectorAll('.lc-modal-mask').forEach(mask => {
      const modal = mask.querySelector('.lc-modal');
      const maskClosable = modal?.dataset.maskClosable !== 'false';

      if (maskClosable) {
        mask.addEventListener('click', function(e) {
          if (e.target === mask) {
            mask.style.display = 'none';
          }
        });
      }
    });
  }

  // 初始化所有功能
  function init() {
    initCarousels();
    initCountdowns();
    initNotices();
    initForms();
    initClickEvents();
    initModals();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }

  // 暴露全局方法
  window.LC = {
    showModal: function(id) {
      const mask = document.getElementById(id + '-mask');
      if (mask) mask.style.display = 'flex';
    },
    hideModal: function(id) {
      const mask = document.getElementById(id + '-mask');
      if (mask) mask.style.display = 'none';
    }
  };
})();
`

  return js
}

export function generateFullCode(components, device = 'pc') {
  const html = generateHTML(components, device)
  const css = generateCSS(components, device)
  const js = generateJS(components, device)

  return {
    html,
    css,
    js,
    full: `<!DOCTYPE html>
<html lang="zh-CN">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>生成的页面</title>
  <style>
${css}
  </style>
</head>
<body>
${components.map(c => generateComponentHTML(c, '  ', device)).join('\n')}
  <script>
${js}
  <\/script>
</body>
</html>`
  }
}
