const baseStyle = {
  position: 'absolute',
  left: '50px',
  top: '50px',
  width: '120px',
  height: '40px',
  zIndex: 1,
  opacity: 1,
  rotate: 0
}

export const componentDefinitions = {
  button: {
    type: 'button',
    name: '按钮',
    category: 'basic',
    icon: '🔘',
    canHaveChildren: false,
    defaultProps: {
      text: '按钮',
      type: 'primary',
      disabled: false
    },
    defaultStyles: {
      ...baseStyle,
      width: '100px',
      height: '40px',
      backgroundColor: '#1890ff',
      color: '#ffffff',
      fontSize: '14px',
      fontWeight: 'normal',
      borderRadius: '4px',
      borderWidth: '0px',
      borderStyle: 'solid',
      borderColor: '#1890ff',
      padding: '8px 16px',
      textAlign: 'center',
      lineHeight: '24px',
      cursor: 'pointer',
      transition: 'all 0.3s'
    },
    propConfig: [
      { key: 'text', label: '文字', type: 'input' },
      { key: 'type', label: '类型', type: 'select', options: [
        { label: '主要', value: 'primary' },
        { label: '默认', value: 'default' },
        { label: '虚线', value: 'dashed' },
        { label: '链接', value: 'link' },
        { label: '文本', value: 'text' }
      ]},
      { key: 'disabled', label: '禁用', type: 'switch' }
    ],
    styleConfig: [
      { group: '布局', items: [
        { key: 'width', label: '宽度', type: 'input' },
        { key: 'height', label: '高度', type: 'input' },
        { key: 'left', label: 'X坐标', type: 'input' },
        { key: 'top', label: 'Y坐标', type: 'input' },
        { key: 'zIndex', label: '层级', type: 'input' }
      ]},
      { group: '文字', items: [
        { key: 'color', label: '颜色', type: 'color' },
        { key: 'fontSize', label: '字号', type: 'input' },
        { key: 'fontWeight', label: '字重', type: 'select', options: [
          { label: '正常', value: 'normal' },
          { label: '加粗', value: 'bold' },
          { label: '更细', value: 'lighter' }
        ]},
        { key: 'textAlign', label: '对齐', type: 'select', options: [
          { label: '左对齐', value: 'left' },
          { label: '居中', value: 'center' },
          { label: '右对齐', value: 'right' }
        ]},
        { key: 'lineHeight', label: '行高', type: 'input' }
      ]},
      { group: '背景边框', items: [
        { key: 'backgroundColor', label: '背景色', type: 'color' },
        { key: 'borderRadius', label: '圆角', type: 'input' },
        { key: 'borderWidth', label: '边框宽', type: 'input' },
        { key: 'borderStyle', label: '边框样式', type: 'select', options: [
          { label: '实线', value: 'solid' },
          { label: '虚线', value: 'dashed' },
          { label: '点线', value: 'dotted' },
          { label: '无', value: 'none' }
        ]},
        { key: 'borderColor', label: '边框色', type: 'color' }
      ]},
      { group: '动画', items: [
        { key: 'transition', label: '过渡', type: 'input' },
        { key: 'opacity', label: '透明度', type: 'input' }
      ]},
      { group: '事件', items: [
        { key: 'onClick', label: '点击事件', type: 'event' },
        { key: 'link', label: '跳转链接', type: 'input' }
      ]}
    ]
  },

  input: {
    type: 'input',
    name: '输入框',
    category: 'basic',
    icon: '📝',
    canHaveChildren: false,
    defaultProps: {
      placeholder: '请输入内容',
      value: '',
      type: 'text',
      disabled: false,
      readonly: false
    },
    defaultStyles: {
      ...baseStyle,
      width: '200px',
      height: '36px',
      backgroundColor: '#ffffff',
      color: '#333333',
      fontSize: '14px',
      borderRadius: '4px',
      borderWidth: '1px',
      borderStyle: 'solid',
      borderColor: '#d9d9d9',
      padding: '8px 12px',
      outline: 'none'
    },
    propConfig: [
      { key: 'placeholder', label: '占位文字', type: 'input' },
      { key: 'value', label: '默认值', type: 'input' },
      { key: 'type', label: '类型', type: 'select', options: [
        { label: '文本', value: 'text' },
        { label: '密码', value: 'password' },
        { label: '数字', value: 'number' },
        { label: '邮箱', value: 'email' },
        { label: '电话', value: 'tel' }
      ]},
      { key: 'disabled', label: '禁用', type: 'switch' },
      { key: 'readonly', label: '只读', type: 'switch' }
    ],
    styleConfig: [
      { group: '布局', items: [
        { key: 'width', label: '宽度', type: 'input' },
        { key: 'height', label: '高度', type: 'input' },
        { key: 'left', label: 'X坐标', type: 'input' },
        { key: 'top', label: 'Y坐标', type: 'input' }
      ]},
      { group: '样式', items: [
        { key: 'backgroundColor', label: '背景色', type: 'color' },
        { key: 'color', label: '文字颜色', type: 'color' },
        { key: 'fontSize', label: '字号', type: 'input' },
        { key: 'borderRadius', label: '圆角', type: 'input' },
        { key: 'borderColor', label: '边框色', type: 'color' }
      ]}
    ]
  },

  text: {
    type: 'text',
    name: '文本',
    category: 'basic',
    icon: '📄',
    canHaveChildren: false,
    defaultProps: {
      content: '这是一段文本内容',
      tag: 'p'
    },
    defaultStyles: {
      ...baseStyle,
      width: 'auto',
      height: 'auto',
      color: '#333333',
      fontSize: '14px',
      fontWeight: 'normal',
      lineHeight: '1.5',
      textAlign: 'left'
    },
    propConfig: [
      { key: 'content', label: '内容', type: 'textarea' },
      { key: 'tag', label: '标签', type: 'select', options: [
        { label: '普通', value: 'p' },
        { label: 'H1', value: 'h1' },
        { label: 'H2', value: 'h2' },
        { label: 'H3', value: 'h3' },
        { label: 'H4', value: 'h4' },
        { label: 'H5', value: 'h5' },
        { label: 'H6', value: 'h6' },
        { label: 'span', value: 'span' },
        { label: 'div', value: 'div' }
      ]}
    ],
    styleConfig: [
      { group: '布局', items: [
        { key: 'width', label: '宽度', type: 'input' },
        { key: 'left', label: 'X坐标', type: 'input' },
        { key: 'top', label: 'Y坐标', type: 'input' }
      ]},
      { group: '文字', items: [
        { key: 'color', label: '颜色', type: 'color' },
        { key: 'fontSize', label: '字号', type: 'input' },
        { key: 'fontWeight', label: '字重', type: 'select', options: [
          { label: '正常', value: 'normal' },
          { label: '加粗', value: 'bold' },
          { label: '更细', value: 'lighter' }
        ]},
        { key: 'textAlign', label: '对齐', type: 'select', options: [
          { label: '左对齐', value: 'left' },
          { label: '居中', value: 'center' },
          { label: '右对齐', value: 'right' }
        ]},
        { key: 'lineHeight', label: '行高', type: 'input' }
      ]},
      { group: '事件', items: [
        { key: 'onClick', label: '点击事件', type: 'event' },
        { key: 'link', label: '跳转链接', type: 'input' }
      ]}
    ]
  },

  image: {
    type: 'image',
    name: '图片',
    category: 'basic',
    icon: '🖼️',
    canHaveChildren: false,
    defaultProps: {
      src: 'https://picsum.photos/300/200',
      alt: '图片',
      fit: 'cover'
    },
    defaultStyles: {
      ...baseStyle,
      width: '300px',
      height: '200px',
      borderRadius: '0px',
      borderWidth: '0px',
      borderStyle: 'solid',
      borderColor: '#eeeeee',
      objectFit: 'cover',
      cursor: 'pointer'
    },
    propConfig: [
      { key: 'src', label: '图片地址', type: 'input' },
      { key: 'alt', label: '替代文字', type: 'input' },
      { key: 'fit', label: '填充方式', type: 'select', options: [
        { label: '填充', value: 'fill' },
        { label: '覆盖', value: 'cover' },
        { label: '包含', value: 'contain' },
        { label: '无', value: 'none' }
      ]}
    ],
    styleConfig: [
      { group: '布局', items: [
        { key: 'width', label: '宽度', type: 'input' },
        { key: 'height', label: '高度', type: 'input' },
        { key: 'left', label: 'X坐标', type: 'input' },
        { key: 'top', label: 'Y坐标', type: 'input' }
      ]},
      { group: '样式', items: [
        { key: 'borderRadius', label: '圆角', type: 'input' },
        { key: 'borderWidth', label: '边框宽', type: 'input' },
        { key: 'borderColor', label: '边框色', type: 'color' },
        { key: 'objectFit', label: '填充', type: 'select', options: [
          { label: '填充', value: 'fill' },
          { label: '覆盖', value: 'cover' },
          { label: '包含', value: 'contain' }
        ]},
        { key: 'opacity', label: '透明度', type: 'input' }
      ]},
      { group: '事件', items: [
        { key: 'onClick', label: '点击事件', type: 'event' },
        { key: 'link', label: '跳转链接', type: 'input' }
      ]}
    ]
  },

  grid: {
    type: 'grid',
    name: '栅格',
    category: 'layout',
    icon: '⊞',
    canHaveChildren: true,
    defaultProps: {
      columns: 2,
      gap: '16px'
    },
    defaultStyles: {
      ...baseStyle,
      width: '500px',
      height: '200px',
      backgroundColor: 'transparent',
      padding: '16px',
      borderWidth: '1px',
      borderStyle: 'dashed',
      borderColor: '#cccccc',
      borderRadius: '4px'
    },
    propConfig: [
      { key: 'columns', label: '列数', type: 'input' },
      { key: 'gap', label: '间距', type: 'input' }
    ],
    styleConfig: [
      { group: '布局', items: [
        { key: 'width', label: '宽度', type: 'input' },
        { key: 'height', label: '高度', type: 'input' },
        { key: 'left', label: 'X坐标', type: 'input' },
        { key: 'top', label: 'Y坐标', type: 'input' },
        { key: 'padding', label: '内边距', type: 'input' }
      ]},
      { group: '样式', items: [
        { key: 'backgroundColor', label: '背景色', type: 'color' },
        { key: 'borderRadius', label: '圆角', type: 'input' },
        { key: 'borderColor', label: '边框色', type: 'color' }
      ]}
    ]
  },

  card: {
    type: 'card',
    name: '卡片',
    category: 'layout',
    icon: '🃏',
    canHaveChildren: true,
    defaultProps: {
      title: '卡片标题',
      showTitle: true
    },
    defaultStyles: {
      ...baseStyle,
      width: '300px',
      height: '200px',
      backgroundColor: '#ffffff',
      borderRadius: '8px',
      boxShadow: '0 2px 8px rgba(0,0,0,0.1)',
      padding: '16px',
      borderWidth: '1px',
      borderStyle: 'solid',
      borderColor: '#eeeeee'
    },
    propConfig: [
      { key: 'title', label: '标题', type: 'input' },
      { key: 'showTitle', label: '显示标题', type: 'switch' }
    ],
    styleConfig: [
      { group: '布局', items: [
        { key: 'width', label: '宽度', type: 'input' },
        { key: 'height', label: '高度', type: 'input' },
        { key: 'left', label: 'X坐标', type: 'input' },
        { key: 'top', label: 'Y坐标', type: 'input' },
        { key: 'padding', label: '内边距', type: 'input' }
      ]},
      { group: '样式', items: [
        { key: 'backgroundColor', label: '背景色', type: 'color' },
        { key: 'borderRadius', label: '圆角', type: 'input' },
        { key: 'boxShadow', label: '阴影', type: 'input' },
        { key: 'borderColor', label: '边框色', type: 'color' }
      ]}
    ]
  },

  modal: {
    type: 'modal',
    name: '弹窗',
    category: 'layout',
    icon: '📋',
    canHaveChildren: true,
    defaultProps: {
      title: '弹窗标题',
      visible: false,
      maskClosable: true
    },
    defaultStyles: {
      ...baseStyle,
      width: '400px',
      height: '300px',
      backgroundColor: '#ffffff',
      borderRadius: '8px',
      boxShadow: '0 4px 16px rgba(0,0,0,0.2)',
      padding: '20px',
      display: 'none'
    },
    propConfig: [
      { key: 'title', label: '标题', type: 'input' },
      { key: 'visible', label: '显示', type: 'switch' },
      { key: 'maskClosable', label: '点击遮罩关闭', type: 'switch' }
    ],
    styleConfig: [
      { group: '布局', items: [
        { key: 'width', label: '宽度', type: 'input' },
        { key: 'height', label: '高度', type: 'input' },
        { key: 'left', label: 'X坐标', type: 'input' },
        { key: 'top', label: 'Y坐标', type: 'input' }
      ]},
      { group: '样式', items: [
        { key: 'backgroundColor', label: '背景色', type: 'color' },
        { key: 'borderRadius', label: '圆角', type: 'input' },
        { key: 'boxShadow', label: '阴影', type: 'input' }
      ]}
    ]
  },

  split: {
    type: 'split',
    name: '分栏',
    category: 'layout',
    icon: '⊢',
    canHaveChildren: true,
    defaultProps: {
      direction: 'horizontal',
      ratio: '1:1'
    },
    defaultStyles: {
      ...baseStyle,
      width: '500px',
      height: '200px',
      backgroundColor: 'transparent',
      borderWidth: '1px',
      borderStyle: 'dashed',
      borderColor: '#cccccc',
      borderRadius: '4px',
      gap: '10px'
    },
    propConfig: [
      { key: 'direction', label: '方向', type: 'select', options: [
        { label: '水平', value: 'horizontal' },
        { label: '垂直', value: 'vertical' }
      ]},
      { key: 'ratio', label: '比例', type: 'select', options: [
        { label: '1:1', value: '1:1' },
        { label: '1:2', value: '1:2' },
        { label: '2:1', value: '2:1' },
        { label: '1:3', value: '1:3' },
        { label: '3:1', value: '3:1' }
      ]}
    ],
    styleConfig: [
      { group: '布局', items: [
        { key: 'width', label: '宽度', type: 'input' },
        { key: 'height', label: '高度', type: 'input' },
        { key: 'left', label: 'X坐标', type: 'input' },
        { key: 'top', label: 'Y坐标', type: 'input' },
        { key: 'gap', label: '间距', type: 'input' }
      ]},
      { group: '样式', items: [
        { key: 'backgroundColor', label: '背景色', type: 'color' },
        { key: 'borderColor', label: '边框色', type: 'color' }
      ]}
    ]
  },

  carousel: {
    type: 'carousel',
    name: '轮播',
    category: 'advanced',
    icon: '🎠',
    canHaveChildren: false,
    defaultProps: {
      images: [
        { src: 'https://picsum.photos/800/300?random=1', title: '轮播图1' },
        { src: 'https://picsum.photos/800/300?random=2', title: '轮播图2' },
        { src: 'https://picsum.photos/800/300?random=3', title: '轮播图3' }
      ],
      autoplay: true,
      interval: 3000,
      showDots: true,
      showArrows: true
    },
    defaultStyles: {
      ...baseStyle,
      width: '600px',
      height: '300px',
      borderRadius: '8px',
      overflow: 'hidden'
    },
    propConfig: [
      { key: 'autoplay', label: '自动播放', type: 'switch' },
      { key: 'interval', label: '间隔(ms)', type: 'input' },
      { key: 'showDots', label: '显示指示点', type: 'switch' },
      { key: 'showArrows', label: '显示箭头', type: 'switch' }
    ],
    styleConfig: [
      { group: '布局', items: [
        { key: 'width', label: '宽度', type: 'input' },
        { key: 'height', label: '高度', type: 'input' },
        { key: 'left', label: 'X坐标', type: 'input' },
        { key: 'top', label: 'Y坐标', type: 'input' }
      ]},
      { group: '样式', items: [
        { key: 'borderRadius', label: '圆角', type: 'input' }
      ]}
    ]
  },

  form: {
    type: 'form',
    name: '表单',
    category: 'advanced',
    icon: '📑',
    canHaveChildren: true,
    defaultProps: {
      title: '表单标题',
      submitText: '提交',
      layout: 'vertical'
    },
    defaultStyles: {
      ...baseStyle,
      width: '400px',
      height: 'auto',
      backgroundColor: '#ffffff',
      padding: '20px',
      borderRadius: '8px',
      borderWidth: '1px',
      borderStyle: 'solid',
      borderColor: '#eeeeee'
    },
    propConfig: [
      { key: 'title', label: '标题', type: 'input' },
      { key: 'submitText', label: '提交按钮文字', type: 'input' },
      { key: 'layout', label: '布局', type: 'select', options: [
        { label: '垂直', value: 'vertical' },
        { label: '水平', value: 'horizontal' },
        { label: '内联', value: 'inline' }
      ]}
    ],
    styleConfig: [
      { group: '布局', items: [
        { key: 'width', label: '宽度', type: 'input' },
        { key: 'left', label: 'X坐标', type: 'input' },
        { key: 'top', label: 'Y坐标', type: 'input' },
        { key: 'padding', label: '内边距', type: 'input' }
      ]},
      { group: '样式', items: [
        { key: 'backgroundColor', label: '背景色', type: 'color' },
        { key: 'borderRadius', label: '圆角', type: 'input' }
      ]}
    ]
  },

  table: {
    type: 'table',
    name: '表格',
    category: 'advanced',
    icon: '📊',
    canHaveChildren: false,
    defaultProps: {
      columns: [
        { title: '姓名', key: 'name', width: 100 },
        { title: '年龄', key: 'age', width: 80 },
        { title: '地址', key: 'address', width: 200 }
      ],
      data: [
        { name: '张三', age: 28, address: '北京市朝阳区' },
        { name: '李四', age: 32, address: '上海市浦东新区' },
        { name: '王五', age: 25, address: '广州市天河区' }
      ],
      bordered: true,
      striped: true
    },
    defaultStyles: {
      ...baseStyle,
      width: '500px',
      height: 'auto',
      fontSize: '14px',
      borderCollapse: 'collapse'
    },
    propConfig: [
      { key: 'bordered', label: '显示边框', type: 'switch' },
      { key: 'striped', label: '斑马纹', type: 'switch' }
    ],
    styleConfig: [
      { group: '布局', items: [
        { key: 'width', label: '宽度', type: 'input' },
        { key: 'left', label: 'X坐标', type: 'input' },
        { key: 'top', label: 'Y坐标', type: 'input' }
      ]},
      { group: '样式', items: [
        { key: 'fontSize', label: '字号', type: 'input' },
        { key: 'color', label: '文字颜色', type: 'color' }
      ]}
    ]
  },

  countdown: {
    type: 'countdown',
    name: '倒计时',
    category: 'advanced',
    icon: '⏱️',
    canHaveChildren: false,
    defaultProps: {
      endTime: Date.now() + 86400000 * 3,
      format: 'DD天 HH:mm:ss',
      showDay: true,
      showHour: true,
      showMinute: true,
      showSecond: true
    },
    defaultStyles: {
      ...baseStyle,
      width: '250px',
      height: '60px',
      color: '#ff4d4f',
      fontSize: '24px',
      fontWeight: 'bold',
      textAlign: 'center',
      lineHeight: '60px',
      backgroundColor: 'rgba(255,77,79,0.1)',
      borderRadius: '8px'
    },
    propConfig: [
      { key: 'format', label: '格式', type: 'input' },
      { key: 'showDay', label: '显示天', type: 'switch' },
      { key: 'showHour', label: '显示时', type: 'switch' },
      { key: 'showMinute', label: '显示分', type: 'switch' },
      { key: 'showSecond', label: '显示秒', type: 'switch' }
    ],
    styleConfig: [
      { group: '布局', items: [
        { key: 'width', label: '宽度', type: 'input' },
        { key: 'height', label: '高度', type: 'input' },
        { key: 'left', label: 'X坐标', type: 'input' },
        { key: 'top', label: 'Y坐标', type: 'input' }
      ]},
      { group: '样式', items: [
        { key: 'color', label: '颜色', type: 'color' },
        { key: 'fontSize', label: '字号', type: 'input' },
        { key: 'fontWeight', label: '字重', type: 'select', options: [
          { label: '正常', value: 'normal' },
          { label: '加粗', value: 'bold' }
        ]},
        { key: 'backgroundColor', label: '背景色', type: 'color' },
        { key: 'borderRadius', label: '圆角', type: 'input' }
      ]}
    ]
  },

  notice: {
    type: 'notice',
    name: '公告栏',
    category: 'advanced',
    icon: '📢',
    canHaveChildren: false,
    defaultProps: {
      content: '欢迎使用低代码可视化搭建工具！',
      speed: 50,
      direction: 'left',
      showIcon: true
    },
    defaultStyles: {
      ...baseStyle,
      width: '100%',
      height: '40px',
      backgroundColor: '#fff7e6',
      color: '#fa8c16',
      fontSize: '14px',
      lineHeight: '40px',
      padding: '0 16px',
      borderRadius: '4px',
      overflow: 'hidden'
    },
    propConfig: [
      { key: 'content', label: '公告内容', type: 'textarea' },
      { key: 'speed', label: '速度', type: 'input' },
      { key: 'direction', label: '方向', type: 'select', options: [
        { label: '向左', value: 'left' },
        { label: '向右', value: 'right' },
        { label: '向上', value: 'up' },
        { label: '向下', value: 'down' }
      ]},
      { key: 'showIcon', label: '显示图标', type: 'switch' }
    ],
    styleConfig: [
      { group: '布局', items: [
        { key: 'width', label: '宽度', type: 'input' },
        { key: 'height', label: '高度', type: 'input' },
        { key: 'left', label: 'X坐标', type: 'input' },
        { key: 'top', label: 'Y坐标', type: 'input' }
      ]},
      { group: '样式', items: [
        { key: 'color', label: '文字颜色', type: 'color' },
        { key: 'fontSize', label: '字号', type: 'input' },
        { key: 'backgroundColor', label: '背景色', type: 'color' },
        { key: 'borderRadius', label: '圆角', type: 'input' }
      ]}
    ]
  }
}

export const categories = [
  { key: 'basic', name: '基础组件', icon: '📦' },
  { key: 'layout', name: '布局组件', icon: '📐' },
  { key: 'advanced', name: '高级组件', icon: '⚙️' },
  { key: 'favorite', name: '我的收藏', icon: '⭐' }
]

export function getComponentsByCategory(category) {
  return Object.values(componentDefinitions).filter(c => {
    if (category === 'favorite') {
      return false
    }
    return c.category === category
  })
}
