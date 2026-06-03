import { generateId } from '@/utils/helpers'

function createComponent(type, props = {}, styles = {}, children = null) {
  const comp = {
    id: generateId(),
    type,
    parentId: null,
    locked: false,
    visible: true,
    props,
    styles: {
      pc: { ...styles },
      tablet: { ...styles },
      mobile: { ...styles }
    },
    events: {}
  }
  if (children !== null) {
    comp.children = children
  }
  return comp
}

const baseStyles = (overrides = {}) => ({
  position: 'absolute',
  left: '0px',
  top: '0px',
  width: '100%',
  height: 'auto',
  zIndex: 1,
  ...overrides
})

export const templates = [
  {
    id: 'template_1',
    name: '企业官网首页',
    thumbnail: '🏢',
    description: '标准企业官网首页模板，包含导航、Banner、产品展示等模块',
    components: [
      createComponent('text', { content: '企业官网', tag: 'h1' }, baseStyles({
        left: '50px', top: '30px', width: '300px', height: '60px',
        fontSize: '32px', fontWeight: 'bold', color: '#1890ff'
      })),
      createComponent('text', { content: '首页 | 产品 | 关于我们 | 联系我们', tag: 'div' }, baseStyles({
        left: '500px', top: '45px', width: '500px', height: '30px',
        fontSize: '16px', textAlign: 'right', color: '#333'
      })),
      createComponent('image', { src: 'https://picsum.photos/1200/400?random=10', alt: 'Banner' }, baseStyles({
        left: '50px', top: '100px', width: '1100px', height: '400px',
        borderRadius: '8px'
      })),
      createComponent('text', { content: '核心产品', tag: 'h2' }, baseStyles({
        left: '50px', top: '530px', width: '200px', height: '40px',
        fontSize: '24px', fontWeight: 'bold', color: '#333'
      })),
      createComponent('card', { title: '产品一', showTitle: true }, {
        position: 'absolute', left: '50px', top: '590px', width: '250px', height: '200px',
        backgroundColor: '#fff', borderRadius: '8px', boxShadow: '0 2px 8px rgba(0,0,0,0.1)',
        padding: '16px', zIndex: 1
      }, [
        createComponent('image', { src: 'https://picsum.photos/200/120?random=11', alt: '产品1' }, {
          position: 'relative', width: '100%', height: '120px', borderRadius: '4px'
        })
      ]),
      createComponent('card', { title: '产品二', showTitle: true }, {
        position: 'absolute', left: '330px', top: '590px', width: '250px', height: '200px',
        backgroundColor: '#fff', borderRadius: '8px', boxShadow: '0 2px 8px rgba(0,0,0,0.1)',
        padding: '16px', zIndex: 1
      }, [
        createComponent('image', { src: 'https://picsum.photos/200/120?random=12', alt: '产品2' }, {
          position: 'relative', width: '100%', height: '120px', borderRadius: '4px'
        })
      ]),
      createComponent('card', { title: '产品三', showTitle: true }, {
        position: 'absolute', left: '610px', top: '590px', width: '250px', height: '200px',
        backgroundColor: '#fff', borderRadius: '8px', boxShadow: '0 2px 8px rgba(0,0,0,0.1)',
        padding: '16px', zIndex: 1
      }, [
        createComponent('image', { src: 'https://picsum.photos/200/120?random=13', alt: '产品3' }, {
          position: 'relative', width: '100%', height: '120px', borderRadius: '4px'
        })
      ]),
      createComponent('card', { title: '产品四', showTitle: true }, {
        position: 'absolute', left: '890px', top: '590px', width: '250px', height: '200px',
        backgroundColor: '#fff', borderRadius: '8px', boxShadow: '0 2px 8px rgba(0,0,0,0.1)',
        padding: '16px', zIndex: 1
      }, [
        createComponent('image', { src: 'https://picsum.photos/200/120?random=14', alt: '产品4' }, {
          position: 'relative', width: '100%', height: '120px', borderRadius: '4px'
        })
      ]),
      createComponent('button', { text: '了解更多' }, baseStyles({
        left: '550px', top: '820px', width: '120px', height: '40px',
        backgroundColor: '#1890ff', color: '#fff', borderRadius: '4px',
        fontSize: '14px', textAlign: 'center', lineHeight: '40px'
      }))
    ]
  },

  {
    id: 'template_2',
    name: '活动促销页面',
    thumbnail: '🎁',
    description: '适合节日促销、限时抢购等活动页面',
    components: [
      createComponent('text', { content: '限时抢购', tag: 'h1' }, baseStyles({
        left: '50%', top: '30px', width: '300px', height: '60px',
        transform: 'translateX(-50%)', fontSize: '48px', fontWeight: 'bold',
        color: '#ff4d4f', textAlign: 'center'
      })),
      createComponent('countdown', {}, baseStyles({
        left: '50%', top: '110px', width: '400px', height: '80px',
        transform: 'translateX(-50%)', fontSize: '32px', color: '#ff4d4f',
        backgroundColor: 'rgba(255,77,79,0.1)', borderRadius: '8px',
        textAlign: 'center', lineHeight: '80px'
      })),
      createComponent('carousel', {}, baseStyles({
        left: '100px', top: '220px', width: '1000px', height: '400px',
        borderRadius: '12px', overflow: 'hidden'
      })),
      createComponent('card', { title: '爆款商品1', showTitle: true }, {
        position: 'absolute', left: '100px', top: '660px', width: '300px', height: '350px',
        backgroundColor: '#fff', borderRadius: '12px', boxShadow: '0 4px 16px rgba(0,0,0,0.1)',
        padding: '16px', zIndex: 1
      }, [
        createComponent('image', { src: 'https://picsum.photos/260/200?random=20', alt: '商品1' }, {
          position: 'relative', width: '100%', height: '200px', borderRadius: '8px'
        }),
        createComponent('text', { content: '¥99 <span style="text-decoration: line-through; color: #999; font-size: 14px;">¥199</span>', tag: 'div' }, {
          position: 'relative', width: '100%', height: '40px',
          fontSize: '24px', color: '#ff4d4f', fontWeight: 'bold', marginTop: '12px'
        }),
        createComponent('button', { text: '立即抢购' }, {
          position: 'relative', width: '100%', height: '44px',
          backgroundColor: '#ff4d4f', color: '#fff', borderRadius: '22px',
          fontSize: '16px', textAlign: 'center', lineHeight: '44px', marginTop: '8px'
        })
      ]),
      createComponent('card', { title: '爆款商品2', showTitle: true }, {
        position: 'absolute', left: '450px', top: '660px', width: '300px', height: '350px',
        backgroundColor: '#fff', borderRadius: '12px', boxShadow: '0 4px 16px rgba(0,0,0,0.1)',
        padding: '16px', zIndex: 1
      }, [
        createComponent('image', { src: 'https://picsum.photos/260/200?random=21', alt: '商品2' }, {
          position: 'relative', width: '100%', height: '200px', borderRadius: '8px'
        }),
        createComponent('text', { content: '¥199 <span style="text-decoration: line-through; color: #999; font-size: 14px;">¥399</span>', tag: 'div' }, {
          position: 'relative', width: '100%', height: '40px',
          fontSize: '24px', color: '#ff4d4f', fontWeight: 'bold', marginTop: '12px'
        }),
        createComponent('button', { text: '立即抢购' }, {
          position: 'relative', width: '100%', height: '44px',
          backgroundColor: '#ff4d4f', color: '#fff', borderRadius: '22px',
          fontSize: '16px', textAlign: 'center', lineHeight: '44px', marginTop: '8px'
        })
      ]),
      createComponent('card', { title: '爆款商品3', showTitle: true }, {
        position: 'absolute', left: '800px', top: '660px', width: '300px', height: '350px',
        backgroundColor: '#fff', borderRadius: '12px', boxShadow: '0 4px 16px rgba(0,0,0,0.1)',
        padding: '16px', zIndex: 1
      }, [
        createComponent('image', { src: 'https://picsum.photos/260/200?random=22', alt: '商品3' }, {
          position: 'relative', width: '100%', height: '200px', borderRadius: '8px'
        }),
        createComponent('text', { content: '¥299 <span style="text-decoration: line-through; color: #999; font-size: 14px;">¥599</span>', tag: 'div' }, {
          position: 'relative', width: '100%', height: '40px',
          fontSize: '24px', color: '#ff4d4f', fontWeight: 'bold', marginTop: '12px'
        }),
        createComponent('button', { text: '立即抢购' }, {
          position: 'relative', width: '100%', height: '44px',
          backgroundColor: '#ff4d4f', color: '#fff', borderRadius: '22px',
          fontSize: '16px', textAlign: 'center', lineHeight: '44px', marginTop: '8px'
        })
      ])
    ]
  },

  {
    id: 'template_3',
    name: '个人简历页面',
    thumbnail: '👤',
    description: '简洁大气的个人简历/作品集展示页面',
    components: [
      createComponent('card', { title: '', showTitle: false }, {
        position: 'absolute', left: '100px', top: '50px', width: '1000px', height: '200px',
        backgroundColor: '#fff', borderRadius: '12px', boxShadow: '0 4px 16px rgba(0,0,0,0.1)',
        padding: '24px', zIndex: 1
      }, [
        createComponent('image', { src: 'https://picsum.photos/120/120?random=30', alt: '头像', fit: 'cover' }, {
          position: 'absolute', left: '30px', top: '40px', width: '120px', height: '120px',
          borderRadius: '50%', objectFit: 'cover'
        }),
        createComponent('text', { content: '张三', tag: 'h1' }, {
          position: 'absolute', left: '180px', top: '40px', width: '300px', height: '40px',
          fontSize: '32px', fontWeight: 'bold', color: '#333'
        }),
        createComponent('text', { content: '高级前端工程师', tag: 'div' }, {
          position: 'absolute', left: '180px', top: '85px', width: '300px', height: '30px',
          fontSize: '18px', color: '#1890ff'
        }),
        createComponent('text', { content: '📧 zhangsan@example.com &nbsp; 📱 138-xxxx-xxxx &nbsp; 🌐 www.example.com', tag: 'div' }, {
          position: 'absolute', left: '180px', top: '120px', width: '500px', height: '30px',
          fontSize: '14px', color: '#666'
        })
      ]),
      createComponent('card', { title: '工作经历', showTitle: true }, {
        position: 'absolute', left: '100px', top: '280px', width: '480px', height: '300px',
        backgroundColor: '#fff', borderRadius: '12px', boxShadow: '0 4px 16px rgba(0,0,0,0.1)',
        padding: '20px', zIndex: 1
      }, [
        createComponent('text', { content: '<b>2020-至今</b> 高级前端工程师 - 某科技公司<br><br><b>2018-2020</b> 前端工程师 - 某互联网公司<br><br><b>2016-2018</b> 初级前端工程师 - 某创业公司', tag: 'div' }, {
          position: 'relative', width: '100%', height: 'auto',
          fontSize: '14px', color: '#333', lineHeight: '1.8'
        })
      ]),
      createComponent('card', { title: '专业技能', showTitle: true }, {
        position: 'absolute', left: '620px', top: '280px', width: '480px', height: '300px',
        backgroundColor: '#fff', borderRadius: '12px', boxShadow: '0 4px 16px rgba(0,0,0,0.1)',
        padding: '20px', zIndex: 1
      }, [
        createComponent('text', { content: 'Vue.js / React / TypeScript / Node.js<br><br>HTML5 / CSS3 / Less / Sass<br><br>Webpack / Vite / Git / CI/CD<br><br>性能优化 / 工程化 / 微前端', tag: 'div' }, {
          position: 'relative', width: '100%', height: 'auto',
          fontSize: '14px', color: '#333', lineHeight: '2'
        })
      ]),
      createComponent('card', { title: '项目作品', showTitle: true }, {
        position: 'absolute', left: '100px', top: '610px', width: '1000px', height: '250px',
        backgroundColor: '#fff', borderRadius: '12px', boxShadow: '0 4px 16px rgba(0,0,0,0.1)',
        padding: '20px', zIndex: 1
      }, [
        createComponent('text', { content: '项目一：企业级管理系统（2023） - 负责前端架构设计，带领5人团队完成开发<br><br>项目二：电商小程序（2022） - 独立完成前端开发，用户量超10万<br><br>项目三：可视化大屏系统（2021） - 负责核心组件开发，支持实时数据展示', tag: 'div' }, {
          position: 'relative', width: '100%', height: 'auto',
          fontSize: '14px', color: '#333', lineHeight: '2'
        })
      ])
    ]
  },

  {
    id: 'template_4',
    name: '产品展示页面',
    thumbnail: '📱',
    description: '适合APP/软件产品介绍和推广',
    components: [
      createComponent('text', { content: '产品名称', tag: 'h1' }, baseStyles({
        left: '50%', top: '50px', width: '400px', height: '60px',
        transform: 'translateX(-50%)', fontSize: '48px', fontWeight: 'bold',
        color: '#333', textAlign: 'center'
      })),
      createComponent('text', { content: '一句话介绍产品的核心价值和定位', tag: 'div' }, baseStyles({
        left: '50%', top: '130px', width: '600px', height: '30px',
        transform: 'translateX(-50%)', fontSize: '18px', color: '#666',
        textAlign: 'center'
      })),
      createComponent('button', { text: '立即下载' }, baseStyles({
        left: 'calc(50% - 130px)', top: '190px', width: '120px', height: '44px',
        backgroundColor: '#1890ff', color: '#fff', borderRadius: '22px',
        fontSize: '16px', textAlign: 'center', lineHeight: '44px'
      })),
      createComponent('button', { text: '了解更多' }, baseStyles({
        left: 'calc(50% + 10px)', top: '190px', width: '120px', height: '44px',
        backgroundColor: '#fff', color: '#1890ff', borderRadius: '22px',
        fontSize: '16px', textAlign: 'center', lineHeight: '44px',
        borderWidth: '1px', borderStyle: 'solid', borderColor: '#1890ff'
      })),
      createComponent('image', { src: 'https://picsum.photos/800/500?random=40', alt: '产品展示' }, baseStyles({
        left: '50%', top: '260px', width: '800px', height: '500px',
        transform: 'translateX(-50%)', borderRadius: '12px',
        boxShadow: '0 8px 32px rgba(0,0,0,0.15)'
      })),
      createComponent('grid', { columns: 3, gap: '24px' }, {
        position: 'absolute', left: '100px', top: '800px', width: '1000px', height: '250px',
        backgroundColor: 'transparent', padding: '0', borderWidth: '0', zIndex: 1
      }, [
        createComponent('card', { title: '特性一', showTitle: true }, {
          position: 'relative', width: '100%', height: '100%',
          backgroundColor: '#fff', borderRadius: '8px', padding: '20px',
          boxShadow: '0 2px 8px rgba(0,0,0,0.08)'
        }, [
          createComponent('text', { content: '📈', tag: 'div' }, {
            position: 'relative', width: '100%', height: '50px',
            fontSize: '40px', textAlign: 'center'
          }),
          createComponent('text', { content: '高效便捷', tag: 'h3' }, {
            position: 'relative', width: '100%', height: '30px',
            fontSize: '18px', fontWeight: 'bold', textAlign: 'center'
          }),
          createComponent('text', { content: '简单易用的操作界面，快速上手', tag: 'div' }, {
            position: 'relative', width: '100%', height: 'auto',
            fontSize: '14px', color: '#666', textAlign: 'center', marginTop: '10px'
          })
        ]),
        createComponent('card', { title: '特性二', showTitle: true }, {
          position: 'relative', width: '100%', height: '100%',
          backgroundColor: '#fff', borderRadius: '8px', padding: '20px',
          boxShadow: '0 2px 8px rgba(0,0,0,0.08)'
        }, [
          createComponent('text', { content: '🔒', tag: 'div' }, {
            position: 'relative', width: '100%', height: '50px',
            fontSize: '40px', textAlign: 'center'
          }),
          createComponent('text', { content: '安全可靠', tag: 'h3' }, {
            position: 'relative', width: '100%', height: '30px',
            fontSize: '18px', fontWeight: 'bold', textAlign: 'center'
          }),
          createComponent('text', { content: '企业级安全保障，数据加密存储', tag: 'div' }, {
            position: 'relative', width: '100%', height: 'auto',
            fontSize: '14px', color: '#666', textAlign: 'center', marginTop: '10px'
          })
        ]),
        createComponent('card', { title: '特性三', showTitle: true }, {
          position: 'relative', width: '100%', height: '100%',
          backgroundColor: '#fff', borderRadius: '8px', padding: '20px',
          boxShadow: '0 2px 8px rgba(0,0,0,0.08)'
        }, [
          createComponent('text', { content: '⚡', tag: 'div' }, {
            position: 'relative', width: '100%', height: '50px',
            fontSize: '40px', textAlign: 'center'
          }),
          createComponent('text', { content: '极速体验', tag: 'h3' }, {
            position: 'relative', width: '100%', height: '30px',
            fontSize: '18px', fontWeight: 'bold', textAlign: 'center'
          }),
          createComponent('text', { content: '毫秒级响应，流畅的用户体验', tag: 'div' }, {
            position: 'relative', width: '100%', height: 'auto',
            fontSize: '14px', color: '#666', textAlign: 'center', marginTop: '10px'
          })
        ])
      ])
    ]
  },

  {
    id: 'template_5',
    name: '登录注册页面',
    thumbnail: '🔐',
    description: '标准的用户登录/注册表单页面',
    components: [
      createComponent('card', { title: '', showTitle: false }, {
        position: 'absolute', left: '50%', top: '50%', width: '400px', height: '500px',
        transform: 'translate(-50%, -50%)', backgroundColor: '#fff',
        borderRadius: '12px', boxShadow: '0 8px 32px rgba(0,0,0,0.1)',
        padding: '40px', zIndex: 2
      }, [
        createComponent('text', { content: '欢迎登录', tag: 'h1' }, {
          position: 'relative', width: '100%', height: '40px',
          fontSize: '28px', fontWeight: 'bold', color: '#333',
          textAlign: 'center', marginBottom: '10px'
        }),
        createComponent('text', { content: '请输入您的账号信息', tag: 'div' }, {
          position: 'relative', width: '100%', height: '24px',
          fontSize: '14px', color: '#999', textAlign: 'center', marginBottom: '30px'
        }),
        createComponent('input', { placeholder: '请输入手机号/邮箱', type: 'text' }, {
          position: 'relative', width: '100%', height: '44px',
          marginBottom: '16px', fontSize: '14px',
          borderWidth: '1px', borderStyle: 'solid', borderColor: '#d9d9d9',
          borderRadius: '6px', padding: '0 12px'
        }),
        createComponent('input', { placeholder: '请输入密码', type: 'password' }, {
          position: 'relative', width: '100%', height: '44px',
          marginBottom: '16px', fontSize: '14px',
          borderWidth: '1px', borderStyle: 'solid', borderColor: '#d9d9d9',
          borderRadius: '6px', padding: '0 12px'
        }),
        createComponent('button', { text: '登录' }, {
          position: 'relative', width: '100%', height: '44px',
          backgroundColor: '#1890ff', color: '#fff', borderRadius: '6px',
          fontSize: '16px', textAlign: 'center', lineHeight: '44px',
          marginTop: '10px', marginBottom: '16px'
        }),
        createComponent('text', { content: '忘记密码？ &nbsp; | &nbsp; 注册新账号', tag: 'div' }, {
          position: 'relative', width: '100%', height: '24px',
          fontSize: '14px', color: '#1890ff', textAlign: 'center'
        })
      ]),
      createComponent('grid', { columns: 2, gap: '0' }, {
        position: 'absolute', left: '0', top: '0', width: '100%', height: '100%',
        backgroundColor: 'transparent', borderWidth: '0', padding: '0', zIndex: 1
      }, [
        createComponent('image', { src: 'https://picsum.photos/600/800?random=50', alt: '背景' }, {
          position: 'absolute', left: '0', top: '0', width: '50%', height: '100%',
          objectFit: 'cover'
        }),
        createComponent('text', { content: '', tag: 'div' }, {
          position: 'absolute', right: '0', top: '0', width: '50%', height: '100%',
          backgroundColor: '#f5f7fa'
        })
      ])
    ]
  },

  {
    id: 'template_6',
    name: '数据统计面板',
    thumbnail: '📊',
    description: '后台管理系统数据统计仪表板',
    components: [
      createComponent('text', { content: '数据统计面板', tag: 'h2' }, baseStyles({
        left: '30px', top: '20px', width: '300px', height: '40px',
        fontSize: '24px', fontWeight: 'bold', color: '#333'
      })),
      createComponent('grid', { columns: 4, gap: '16px' }, {
        position: 'absolute', left: '30px', top: '80px', width: 'calc(100% - 60px)', height: '120px',
        backgroundColor: 'transparent', borderWidth: '0', padding: '0', zIndex: 1
      }, [
        createComponent('card', { title: '', showTitle: false }, {
          position: 'relative', width: '100%', height: '100%',
          backgroundColor: '#fff', borderRadius: '8px', padding: '20px',
          boxShadow: '0 2px 8px rgba(0,0,0,0.08)'
        }, [
          createComponent('text', { content: '总用户数', tag: 'div' }, {
            position: 'relative', width: '100%', height: '24px',
            fontSize: '14px', color: '#666', marginBottom: '8px'
          }),
          createComponent('text', { content: '12,847', tag: 'div' }, {
            position: 'relative', width: '100%', height: '40px',
            fontSize: '32px', fontWeight: 'bold', color: '#1890ff'
          })
        ]),
        createComponent('card', { title: '', showTitle: false }, {
          position: 'relative', width: '100%', height: '100%',
          backgroundColor: '#fff', borderRadius: '8px', padding: '20px',
          boxShadow: '0 2px 8px rgba(0,0,0,0.08)'
        }, [
          createComponent('text', { content: '今日订单', tag: 'div' }, {
            position: 'relative', width: '100%', height: '24px',
            fontSize: '14px', color: '#666', marginBottom: '8px'
          }),
          createComponent('text', { content: '1,234', tag: 'div' }, {
            position: 'relative', width: '100%', height: '40px',
            fontSize: '32px', fontWeight: 'bold', color: '#52c41a'
          })
        ]),
        createComponent('card', { title: '', showTitle: false }, {
          position: 'relative', width: '100%', height: '100%',
          backgroundColor: '#fff', borderRadius: '8px', padding: '20px',
          boxShadow: '0 2px 8px rgba(0,0,0,0.08)'
        }, [
          createComponent('text', { content: '今日收入', tag: 'div' }, {
            position: 'relative', width: '100%', height: '24px',
            fontSize: '14px', color: '#666', marginBottom: '8px'
          }),
          createComponent('text', { content: '¥89,432', tag: 'div' }, {
            position: 'relative', width: '100%', height: '40px',
            fontSize: '32px', fontWeight: 'bold', color: '#faad14'
          })
        ]),
        createComponent('card', { title: '', showTitle: false }, {
          position: 'relative', width: '100%', height: '100%',
          backgroundColor: '#fff', borderRadius: '8px', padding: '20px',
          boxShadow: '0 2px 8px rgba(0,0,0,0.08)'
        }, [
          createComponent('text', { content: '转化率', tag: 'div' }, {
            position: 'relative', width: '100%', height: '24px',
            fontSize: '14px', color: '#666', marginBottom: '8px'
          }),
          createComponent('text', { content: '78.5%', tag: 'div' }, {
            position: 'relative', width: '100%', height: '40px',
            fontSize: '32px', fontWeight: 'bold', color: '#eb2f96'
          })
        ])
      ]),
      createComponent('card', { title: '最近订单', showTitle: true }, {
        position: 'absolute', left: '30px', top: '230px', width: 'calc(100% - 60px)', height: 'auto',
        backgroundColor: '#fff', borderRadius: '8px', padding: '20px',
        boxShadow: '0 2px 8px rgba(0,0,0,0.08)', zIndex: 1
      }, [
        createComponent('table', {}, {
          position: 'relative', width: '100%', height: 'auto',
          fontSize: '14px'
        })
      ])
    ]
  },

  {
    id: 'template_7',
    name: '新闻资讯页面',
    thumbnail: '📰',
    description: '新闻资讯/博客文章列表页面',
    components: [
      createComponent('text', { content: '新闻资讯', tag: 'h1' }, baseStyles({
        left: '50px', top: '30px', width: '200px', height: '50px',
        fontSize: '32px', fontWeight: 'bold', color: '#333'
      })),
      createComponent('notice', { content: '【重要通知】系统将于本周末进行维护升级，请提前做好数据备份。', showIcon: true }, baseStyles({
        left: '50px', top: '100px', width: 'calc(100% - 100px)', height: '44px',
        backgroundColor: '#e6f7ff', color: '#1890ff', borderRadius: '4px',
        fontSize: '14px', lineHeight: '44px', padding: '0 16px'
      })),
      createComponent('card', { title: '', showTitle: false }, {
        position: 'absolute', left: '50px', top: '170px', width: 'calc(100% - 100px)', height: '200px',
        backgroundColor: '#fff', borderRadius: '8px', padding: '20px',
        boxShadow: '0 2px 8px rgba(0,0,0,0.08)', zIndex: 1
      }, [
        createComponent('image', { src: 'https://picsum.photos/200/160?random=70', alt: '新闻图片' }, {
          position: 'absolute', left: '20px', top: '20px', width: '200px', height: '160px',
          borderRadius: '4px', objectFit: 'cover'
        }),
        createComponent('text', { content: '重磅！2024年度技术发展趋势报告发布', tag: 'h2' }, {
          position: 'absolute', left: '240px', top: '20px', width: 'calc(100% - 260px)', height: '36px',
          fontSize: '22px', fontWeight: 'bold', color: '#333'
        }),
        createComponent('text', { content: '2024-01-15 &nbsp; · &nbsp; 阅读 12,345 &nbsp; · &nbsp; 作者：编辑部', tag: 'div' }, {
          position: 'absolute', left: '240px', top: '60px', width: 'calc(100% - 260px)', height: '24px',
          fontSize: '13px', color: '#999'
        }),
        createComponent('text', { content: '近日，行业权威机构发布了2024年度技术发展趋势报告，涵盖人工智能、云计算、大数据、物联网等多个领域的最新发展动态和未来趋势预测...', tag: 'div' }, {
          position: 'absolute', left: '240px', top: '90px', width: 'calc(100% - 260px)', height: '60px',
          fontSize: '14px', color: '#666', lineHeight: '1.6'
        })
      ]),
      createComponent('grid', { columns: 3, gap: '20px' }, {
        position: 'absolute', left: '50px', top: '400px', width: 'calc(100% - 100px)', height: '400px',
        backgroundColor: 'transparent', borderWidth: '0', padding: '0', zIndex: 1
      }, [
        createComponent('card', { title: '', showTitle: false }, {
          position: 'relative', width: '100%', height: '100%',
          backgroundColor: '#fff', borderRadius: '8px', padding: '16px',
          boxShadow: '0 2px 8px rgba(0,0,0,0.08)'
        }, [
          createComponent('image', { src: 'https://picsum.photos/300/180?random=71', alt: '新闻1' }, {
            position: 'relative', width: '100%', height: '180px', borderRadius: '4px'
          }),
          createComponent('text', { content: '人工智能赋能传统产业转型升级', tag: 'h3' }, {
            position: 'relative', width: '100%', height: '48px',
            fontSize: '16px', fontWeight: 'bold', color: '#333',
            margin: '12px 0 8px', lineHeight: '1.5'
          }),
          createComponent('text', { content: '2024-01-14', tag: 'div' }, {
            position: 'relative', width: '100%', height: '20px',
            fontSize: '12px', color: '#999'
          })
        ]),
        createComponent('card', { title: '', showTitle: false }, {
          position: 'relative', width: '100%', height: '100%',
          backgroundColor: '#fff', borderRadius: '8px', padding: '16px',
          boxShadow: '0 2px 8px rgba(0,0,0,0.08)'
        }, [
          createComponent('image', { src: 'https://picsum.photos/300/180?random=72', alt: '新闻2' }, {
            position: 'relative', width: '100%', height: '180px', borderRadius: '4px'
          }),
          createComponent('text', { content: '5G技术应用场景持续拓展创新', tag: 'h3' }, {
            position: 'relative', width: '100%', height: '48px',
            fontSize: '16px', fontWeight: 'bold', color: '#333',
            margin: '12px 0 8px', lineHeight: '1.5'
          }),
          createComponent('text', { content: '2024-01-13', tag: 'div' }, {
            position: 'relative', width: '100%', height: '20px',
            fontSize: '12px', color: '#999'
          })
        ]),
        createComponent('card', { title: '', showTitle: false }, {
          position: 'relative', width: '100%', height: '100%',
          backgroundColor: '#fff', borderRadius: '8px', padding: '16px',
          boxShadow: '0 2px 8px rgba(0,0,0,0.08)'
        }, [
          createComponent('image', { src: 'https://picsum.photos/300/180?random=73', alt: '新闻3' }, {
            position: 'relative', width: '100%', height: '180px', borderRadius: '4px'
          }),
          createComponent('text', { content: '区块链技术落地应用迎来新突破', tag: 'h3' }, {
            position: 'relative', width: '100%', height: '48px',
            fontSize: '16px', fontWeight: 'bold', color: '#333',
            margin: '12px 0 8px', lineHeight: '1.5'
          }),
          createComponent('text', { content: '2024-01-12', tag: 'div' }, {
            position: 'relative', width: '100%', height: '20px',
            fontSize: '12px', color: '#999'
          })
        ])
      ])
    ]
  },

  {
    id: 'template_8',
    name: '联系我们页面',
    thumbnail: '📞',
    description: '企业联系方式和在线留言页面',
    components: [
      createComponent('text', { content: '联系我们', tag: 'h1' }, baseStyles({
        left: '50%', top: '40px', width: '300px', height: '50px',
        transform: 'translateX(-50%)', fontSize: '36px', fontWeight: 'bold',
        color: '#333', textAlign: 'center'
      })),
      createComponent('text', { content: '我们随时欢迎您的咨询与合作', tag: 'div' }, baseStyles({
        left: '50%', top: '100px', width: '400px', height: '24px',
        transform: 'translateX(-50%)', fontSize: '16px', color: '#666',
        textAlign: 'center'
      })),
      createComponent('grid', { columns: 4, gap: '20px' }, {
        position: 'absolute', left: '100px', top: '150px', width: 'calc(100% - 200px)', height: '150px',
        backgroundColor: 'transparent', borderWidth: '0', padding: '0', zIndex: 1
      }, [
        createComponent('card', { title: '', showTitle: false }, {
          position: 'relative', width: '100%', height: '100%',
          backgroundColor: '#fff', borderRadius: '8px', padding: '20px',
          boxShadow: '0 2px 8px rgba(0,0,0,0.08)', textAlign: 'center'
        }, [
          createComponent('text', { content: '📍', tag: 'div' }, {
            position: 'relative', width: '100%', height: '40px',
            fontSize: '32px', textAlign: 'center'
          }),
          createComponent('text', { content: '公司地址', tag: 'div' }, {
            position: 'relative', width: '100%', height: '24px',
            fontSize: '14px', color: '#666', marginTop: '8px'
          }),
          createComponent('text', { content: '北京市朝阳区xxx路xxx号', tag: 'div' }, {
            position: 'relative', width: '100%', height: '24px',
            fontSize: '14px', color: '#333', fontWeight: 'bold'
          })
        ]),
        createComponent('card', { title: '', showTitle: false }, {
          position: 'relative', width: '100%', height: '100%',
          backgroundColor: '#fff', borderRadius: '8px', padding: '20px',
          boxShadow: '0 2px 8px rgba(0,0,0,0.08)', textAlign: 'center'
        }, [
          createComponent('text', { content: '📞', tag: 'div' }, {
            position: 'relative', width: '100%', height: '40px',
            fontSize: '32px', textAlign: 'center'
          }),
          createComponent('text', { content: '联系电话', tag: 'div' }, {
            position: 'relative', width: '100%', height: '24px',
            fontSize: '14px', color: '#666', marginTop: '8px'
          }),
          createComponent('text', { content: '400-xxx-xxxx', tag: 'div' }, {
            position: 'relative', width: '100%', height: '24px',
            fontSize: '14px', color: '#333', fontWeight: 'bold'
          })
        ]),
        createComponent('card', { title: '', showTitle: false }, {
          position: 'relative', width: '100%', height: '100%',
          backgroundColor: '#fff', borderRadius: '8px', padding: '20px',
          boxShadow: '0 2px 8px rgba(0,0,0,0.08)', textAlign: 'center'
        }, [
          createComponent('text', { content: '📧', tag: 'div' }, {
            position: 'relative', width: '100%', height: '40px',
            fontSize: '32px', textAlign: 'center'
          }),
          createComponent('text', { content: '电子邮箱', tag: 'div' }, {
            position: 'relative', width: '100%', height: '24px',
            fontSize: '14px', color: '#666', marginTop: '8px'
          }),
          createComponent('text', { content: 'contact@example.com', tag: 'div' }, {
            position: 'relative', width: '100%', height: '24px',
            fontSize: '14px', color: '#333', fontWeight: 'bold'
          })
        ]),
        createComponent('card', { title: '', showTitle: false }, {
          position: 'relative', width: '100%', height: '100%',
          backgroundColor: '#fff', borderRadius: '8px', padding: '20px',
          boxShadow: '0 2px 8px rgba(0,0,0,0.08)', textAlign: 'center'
        }, [
          createComponent('text', { content: '⏰', tag: 'div' }, {
            position: 'relative', width: '100%', height: '40px',
            fontSize: '32px', textAlign: 'center'
          }),
          createComponent('text', { content: '工作时间', tag: 'div' }, {
            position: 'relative', width: '100%', height: '24px',
            fontSize: '14px', color: '#666', marginTop: '8px'
          }),
          createComponent('text', { content: '周一至周五 9:00-18:00', tag: 'div' }, {
            position: 'relative', width: '100%', height: '24px',
            fontSize: '14px', color: '#333', fontWeight: 'bold'
          })
        ])
      ]),
      createComponent('card', { title: '在线留言', showTitle: true }, {
        position: 'absolute', left: '50%', top: '330px', width: '600px',
        transform: 'translateX(-50%)', backgroundColor: '#fff',
        borderRadius: '8px', padding: '24px', height: 'auto',
        boxShadow: '0 2px 8px rgba(0,0,0,0.08)', zIndex: 1
      }, [
        createComponent('grid', { columns: 2, gap: '16px' }, {
          position: 'relative', width: '100%', height: 'auto',
          backgroundColor: 'transparent', borderWidth: '0', padding: '0', marginBottom: '16px'
        }, [
          createComponent('input', { placeholder: '您的姓名' }, {
            position: 'relative', width: '100%', height: '40px',
            borderWidth: '1px', borderStyle: 'solid', borderColor: '#d9d9d9',
            borderRadius: '4px', padding: '0 12px', fontSize: '14px'
          }),
          createComponent('input', { placeholder: '联系电话', type: 'tel' }, {
            position: 'relative', width: '100%', height: '40px',
            borderWidth: '1px', borderStyle: 'solid', borderColor: '#d9d9d9',
            borderRadius: '4px', padding: '0 12px', fontSize: '14px'
          })
        ]),
        createComponent('input', { placeholder: '电子邮箱', type: 'email' }, {
          position: 'relative', width: '100%', height: '40px',
          borderWidth: '1px', borderStyle: 'solid', borderColor: '#d9d9d9',
          borderRadius: '4px', padding: '0 12px', fontSize: '14px', marginBottom: '16px'
        }),
        createComponent('input', { placeholder: '留言内容', type: 'text' }, {
          position: 'relative', width: '100%', height: '120px',
          borderWidth: '1px', borderStyle: 'solid', borderColor: '#d9d9d9',
          borderRadius: '4px', padding: '12px', fontSize: '14px', marginBottom: '16px'
        }),
        createComponent('button', { text: '提交留言' }, {
          position: 'relative', width: '120px', height: '40px',
          backgroundColor: '#1890ff', color: '#fff', borderRadius: '4px',
          fontSize: '14px', textAlign: 'center', lineHeight: '40px'
        })
      ])
    ]
  },

  {
    id: 'template_9',
    name: '404错误页面',
    thumbnail: '❓',
    description: '网站404页面找不到提示页面',
    components: [
      createComponent('text', { content: '404', tag: 'h1' }, baseStyles({
        left: '50%', top: '150px', width: '400px', height: '200px',
        transform: 'translateX(-50%)', fontSize: '180px', fontWeight: 'bold',
        color: '#1890ff', textAlign: 'center', lineHeight: '200px',
        textShadow: '4px 4px 0 rgba(24,144,255,0.1)'
      })),
      createComponent('text', { content: '页面未找到', tag: 'h2' }, baseStyles({
        left: '50%', top: '360px', width: '300px', height: '50px',
        transform: 'translateX(-50%)', fontSize: '32px', fontWeight: 'bold',
        color: '#333', textAlign: 'center'
      })),
      createComponent('text', { content: '抱歉，您访问的页面不存在或已被移除。', tag: 'div' }, baseStyles({
        left: '50%', top: '420px', width: '400px', height: '30px',
        transform: 'translateX(-50%)', fontSize: '16px', color: '#666',
        textAlign: 'center'
      })),
      createComponent('grid', { columns: 2, gap: '16px' }, {
        position: 'absolute', left: '50%', top: '480px', width: '280px',
        transform: 'translateX(-50%)', height: 'auto',
        backgroundColor: 'transparent', borderWidth: '0', padding: '0', zIndex: 1
      }, [
        createComponent('button', { text: '返回首页' }, {
          position: 'relative', width: '100%', height: '44px',
          backgroundColor: '#1890ff', color: '#fff', borderRadius: '22px',
          fontSize: '15px', textAlign: 'center', lineHeight: '44px'
        }),
        createComponent('button', { text: '联系客服', type: 'default' }, {
          position: 'relative', width: '100%', height: '44px',
          backgroundColor: '#fff', color: '#1890ff', borderRadius: '22px',
          fontSize: '15px', textAlign: 'center', lineHeight: '44px',
          borderWidth: '1px', borderStyle: 'solid', borderColor: '#1890ff'
        })
      ]),
      createComponent('text', { content: '热门搜索：首页 | 产品中心 | 关于我们 | 帮助中心', tag: 'div' }, baseStyles({
        left: '50%', top: '560px', width: '500px', height: '24px',
        transform: 'translateX(-50%)', fontSize: '14px', color: '#999',
        textAlign: 'center'
      }))
    ]
  },

  {
    id: 'template_10',
    name: '空白页面',
    thumbnail: '📄',
    description: '从零开始创建你的页面',
    components: []
  },

  {
    id: 'template_11',
    name: '着陆页',
    thumbnail: '🎯',
    description: '营销推广着陆页，高转化率页面模板',
    components: [
      createComponent('text', { content: '开启你的数字化之旅', tag: 'h1' }, baseStyles({
        left: '50%', top: '80px', width: '700px', height: '80px',
        transform: 'translateX(-50%)', fontSize: '56px', fontWeight: 'bold',
        color: '#333', textAlign: 'center', lineHeight: '1.2'
      })),
      createComponent('text', { content: '一站式解决方案，助力企业快速实现数字化转型，提升运营效率', tag: 'div' }, baseStyles({
        left: '50%', top: '180px', width: '600px', height: '30px',
        transform: 'translateX(-50%)', fontSize: '18px', color: '#666',
        textAlign: 'center'
      })),
      createComponent('form', { title: '', submitText: '免费试用' }, {
        position: 'absolute', left: '50%', top: '240px', width: '500px', height: 'auto',
        transform: 'translateX(-50%)', backgroundColor: 'transparent',
        borderWidth: '0', padding: '0', zIndex: 1
      }, [
        createComponent('grid', { columns: 3, gap: '0' }, {
          position: 'relative', width: '100%', height: '52px',
          backgroundColor: 'transparent', borderWidth: '0', padding: '0'
        }, [
          createComponent('input', { placeholder: '请输入手机号', type: 'tel' }, {
            position: 'absolute', left: '0', top: '0', width: '65%', height: '52px',
            borderWidth: '1px', borderStyle: 'solid', borderColor: '#d9d9d9',
            borderRadius: '26px 0 0 26px', padding: '0 24px', fontSize: '16px'
          }),
          createComponent('button', { text: '免费试用' }, {
            position: 'absolute', right: '0', top: '0', width: '35%', height: '52px',
            backgroundColor: '#ff4d4f', color: '#fff', borderRadius: '0 26px 26px 0',
            fontSize: '16px', textAlign: 'center', lineHeight: '52px', fontWeight: 'bold'
          })
        ])
      ]),
      createComponent('text', { content: '🔒 您的信息将被严格保密，我们承诺不发送垃圾邮件', tag: 'div' }, baseStyles({
        left: '50%', top: '310px', width: '400px', height: '24px',
        transform: 'translateX(-50%)', fontSize: '13px', color: '#999',
        textAlign: 'center'
      })),
      createComponent('grid', { columns: 4, gap: '40px' }, {
        position: 'absolute', left: '50%', top: '370px', width: '900px', height: '100px',
        transform: 'translateX(-50%)', backgroundColor: 'transparent',
        borderWidth: '0', padding: '0', zIndex: 1
      }, [
        createComponent('card', { title: '', showTitle: false }, {
          position: 'relative', width: '100%', height: '100%',
          backgroundColor: 'transparent', borderWidth: '0', padding: '0',
          textAlign: 'center'
        }, [
          createComponent('text', { content: '10万+', tag: 'div' }, {
            position: 'relative', width: '100%', height: '40px',
            fontSize: '36px', fontWeight: 'bold', color: '#1890ff'
          }),
          createComponent('text', { content: '企业用户', tag: 'div' }, {
            position: 'relative', width: '100%', height: '24px',
            fontSize: '14px', color: '#666'
          })
        ]),
        createComponent('card', { title: '', showTitle: false }, {
          position: 'relative', width: '100%', height: '100%',
          backgroundColor: 'transparent', borderWidth: '0', padding: '0',
          textAlign: 'center'
        }, [
          createComponent('text', { content: '99.9%', tag: 'div' }, {
            position: 'relative', width: '100%', height: '40px',
            fontSize: '36px', fontWeight: 'bold', color: '#52c41a'
          }),
          createComponent('text', { content: '系统稳定性', tag: 'div' }, {
            position: 'relative', width: '100%', height: '24px',
            fontSize: '14px', color: '#666'
          })
        ]),
        createComponent('card', { title: '', showTitle: false }, {
          position: 'relative', width: '100%', height: '100%',
          backgroundColor: 'transparent', borderWidth: '0', padding: '0',
          textAlign: 'center'
        }, [
          createComponent('text', { content: '7x24', tag: 'div' }, {
            position: 'relative', width: '100%', height: '40px',
            fontSize: '36px', fontWeight: 'bold', color: '#faad14'
          }),
          createComponent('text', { content: '技术支持', tag: 'div' }, {
            position: 'relative', width: '100%', height: '24px',
            fontSize: '14px', color: '#666'
          })
        ]),
        createComponent('card', { title: '', showTitle: false }, {
          position: 'relative', width: '100%', height: '100%',
          backgroundColor: 'transparent', borderWidth: '0', padding: '0',
          textAlign: 'center'
        }, [
          createComponent('text', { content: '30天', tag: 'div' }, {
            position: 'relative', width: '100%', height: '40px',
            fontSize: '36px', fontWeight: 'bold', color: '#eb2f96'
          }),
          createComponent('text', { content: '免费试用', tag: 'div' }, {
            position: 'relative', width: '100%', height: '24px',
            fontSize: '14px', color: '#666'
          })
        ])
      ])
    ]
  }
]
