export const categories = [
  { id: 'all', name: '全部', icon: '📚' },
  { id: 'literature', name: '文学', icon: '📖' },
  { id: 'tech', name: '科技', icon: '💻' },
  { id: 'history', name: '历史', icon: '🏛️' },
  { id: 'art', name: '艺术', icon: '🎨' },
  { id: 'science', name: '科学', icon: '🔬' },
  { id: 'economy', name: '经济', icon: '💰' },
  { id: 'children', name: '童书', icon: '🧒' }
]

export const mockBooks = [
  {
    id: 1,
    title: '三体',
    author: '刘慈欣',
    isbn: '9787536692930',
    category: 'literature',
    cover: 'https://picsum.photos/seed/book1/200/280',
    description: '文化大革命如火如荼进行的同时，军方探寻外星文明的绝秘计划"红岸工程"取得了突破性进展。在按下发射键的那一刻，历经劫难的叶文洁没有意识到，她彻底改变了人类的命运。',
    total: 5,
    borrowed: 3,
    publishDate: '2008-01',
    publisher: '重庆出版社',
    pages: 302,
    isNew: true,
    hot: 98
  },
  {
    id: 2,
    title: '活着',
    author: '余华',
    isbn: '9787506365437',
    category: 'literature',
    cover: 'https://picsum.photos/seed/book2/200/280',
    description: '讲述了农村人福贵悲惨的人生遭遇。福贵本是个阔少爷，可他嗜赌如命，终于赌光了家业一贫如洗。',
    total: 8,
    borrowed: 2,
    publishDate: '2012-08',
    publisher: '作家出版社',
    pages: 191,
    isNew: false,
    hot: 95
  },
  {
    id: 3,
    title: 'JavaScript高级程序设计',
    author: 'Nicholas C. Zakas',
    isbn: '9787115545602',
    category: 'tech',
    cover: 'https://picsum.photos/seed/book3/200/280',
    description: '本书是JavaScript超级畅销书的最新版。从变量、数据类型、流控制语句，到函数、对象、数组、正则表达式，再到DOM、BOM、事件、JSON、Ajax、跨域、Web Workers...',
    total: 10,
    borrowed: 10,
    publishDate: '2020-10',
    publisher: '人民邮电出版社',
    pages: 968,
    isNew: true,
    hot: 92
  },
  {
    id: 4,
    title: '人类简史',
    author: '尤瓦尔·赫拉利',
    isbn: '9787508647357',
    category: 'history',
    cover: 'https://picsum.photos/seed/book4/200/280',
    description: '从十万年前有生命迹象开始到21世纪资本、科技交织的人类发展史。十万年前，地球上至少有六个人种，为何今天却只剩下了我们自己？',
    total: 6,
    borrowed: 4,
    publishDate: '2014-11',
    publisher: '中信出版社',
    pages: 440,
    isNew: false,
    hot: 88
  },
  {
    id: 5,
    title: '设计心理学',
    author: '唐纳德·A·诺曼',
    isbn: '9787508648330',
    category: 'art',
    cover: 'https://picsum.photos/seed/book5/200/280',
    description: '设计心理学是设计专业一门理论课，是设计师必须掌握的学科。它建立在心理学基础上，是把人们心理状态，尤其是人们对于需求的心理，通过意识作用于设计的一门学问。',
    total: 4,
    borrowed: 1,
    publishDate: '2015-10',
    publisher: '中信出版社',
    pages: 248,
    isNew: false,
    hot: 75
  },
  {
    id: 6,
    title: '时间简史',
    author: '史蒂芬·霍金',
    isbn: '9787535732309',
    category: 'science',
    cover: 'https://picsum.photos/seed/book6/200/280',
    description: '本书是霍金的科普著作。作者在书中想象了时间和空间的本性、上帝在创世中的角色等亘古难题，探讨了宇宙的起源和命运。',
    total: 7,
    borrowed: 2,
    publishDate: '2011-04',
    publisher: '湖南科学技术出版社',
    pages: 256,
    isNew: false,
    hot: 85
  },
  {
    id: 7,
    title: '国富论',
    author: '亚当·斯密',
    isbn: '9787100023085',
    category: 'economy',
    cover: 'https://picsum.photos/seed/book7/200/280',
    description: '《国富论》全称为《国民财富的性质和原因的研究》，是英国古典经济学家亚当·斯密创作的经济学著作，奠定了资本主义自由经济的理论基础。',
    total: 3,
    borrowed: 2,
    publishDate: '2015-12',
    publisher: '商务印书馆',
    pages: 875,
    isNew: false,
    hot: 70
  },
  {
    id: 8,
    title: '小王子',
    author: '安托万·德·圣-埃克苏佩里',
    isbn: '9787544733083',
    category: 'children',
    cover: 'https://picsum.photos/seed/book8/200/280',
    description: '以一位飞行员作为故事叙述者，讲述了小王子从自己星球出发前往地球的过程中，所经历的各种历险。',
    total: 12,
    borrowed: 5,
    publishDate: '2012-06',
    publisher: '译林出版社',
    pages: 97,
    isNew: true,
    hot: 90
  },
  {
    id: 9,
    title: 'Vue.js设计与实现',
    author: '霍春阳',
    isbn: '9787115583154',
    category: 'tech',
    cover: 'https://picsum.photos/seed/book9/200/280',
    description: '本书基于Vue.js 3，从底层实现出发，层层解析Vue.js核心功能的设计与实现，全面展示Vue.js框架设计思路与核心技术实现原理。',
    total: 5,
    borrowed: 5,
    publishDate: '2022-04',
    publisher: '人民邮电出版社',
    pages: 496,
    isNew: true,
    hot: 89
  },
  {
    id: 10,
    title: '明朝那些事儿',
    author: '当年明月',
    isbn: '9787213048753',
    category: 'history',
    cover: 'https://picsum.photos/seed/book10/200/280',
    description: '以史料为基础，以年代和具体人物为主线，并加入了小说的笔法，对明朝十七帝和其他王公权贵和小人物的命运进行全景展示。',
    total: 9,
    borrowed: 3,
    publishDate: '2011-05',
    publisher: '浙江人民出版社',
    pages: 2160,
    isNew: false,
    hot: 93
  },
  {
    id: 11,
    title: '百年孤独',
    author: '加西亚·马尔克斯',
    isbn: '9787544253994',
    category: 'literature',
    cover: 'https://picsum.photos/seed/book11/200/280',
    description: '魔幻现实主义文学的代表作，描写了布恩迪亚家族七代人的传奇故事，以及加勒比海沿岸小镇马孔多的百年兴衰。',
    total: 6,
    borrowed: 4,
    publishDate: '2011-06',
    publisher: '南海出版公司',
    pages: 360,
    isNew: false,
    hot: 87
  },
  {
    id: 12,
    title: '艺术的故事',
    author: '贡布里希',
    isbn: '9787807463726',
    category: 'art',
    cover: 'https://picsum.photos/seed/book12/200/280',
    description: '概括地叙述了从最早的洞窟绘画到当今的实验艺术的发展历程，以阐明艺术史是"各种传统不断迂回、不断改变的历史"。',
    total: 4,
    borrowed: 1,
    publishDate: '2008-04',
    publisher: '广西美术出版社',
    pages: 688,
    isNew: false,
    hot: 76
  },
  {
    id: 13,
    title: '物种起源',
    author: '查尔斯·达尔文',
    isbn: '9787100023047',
    category: 'science',
    cover: 'https://picsum.photos/seed/book13/200/280',
    description: '阐述了自然选择和适者生存的进化理论，奠定了进化论的科学基础，对人类思想史有着深远影响。',
    total: 5,
    borrowed: 2,
    publishDate: '2014-02',
    publisher: '商务印书馆',
    pages: 560,
    isNew: false,
    hot: 72
  },
  {
    id: 14,
    title: '经济学原理',
    author: '曼昆',
    isbn: '9787301150894',
    category: 'economy',
    cover: 'https://picsum.photos/seed/book14/200/280',
    description: '被称为"三大柱石"的现代经济学入门教材，为经济学奠定了基础，具有里程碑意义。',
    total: 8,
    borrowed: 3,
    publishDate: '2015-06',
    publisher: '北京大学出版社',
    pages: 528,
    isNew: false,
    hot: 80
  },
  {
    id: 15,
    title: '夏洛的网',
    author: 'E·B·怀特',
    isbn: '9787532767382',
    category: 'children',
    cover: 'https://picsum.photos/seed/book15/200/280',
    description: '在朱克曼家的谷仓里，快乐地生活着一群动物。小猪威尔伯和蜘蛛夏洛建立了真挚的友谊。',
    total: 10,
    borrowed: 4,
    publishDate: '2014-08',
    publisher: '上海译文出版社',
    pages: 176,
    isNew: true,
    hot: 82
  },
  {
    id: 16,
    title: '深入理解计算机系统',
    author: 'Randal E. Bryant',
    isbn: '9787111544937',
    category: 'tech',
    cover: 'https://picsum.photos/seed/book16/200/280',
    description: '从程序员的视角详细阐述计算机系统的本质概念，涵盖计算机底层知识、系统架构、编译、链接、运行等内容。',
    total: 6,
    borrowed: 6,
    publishDate: '2016-11',
    publisher: '机械工业出版社',
    pages: 737,
    isNew: false,
    hot: 86
  }
]

export function getBookById(id) {
  return mockBooks.find(book => book.id === Number(id))
}

export function getBooksByCategory(categoryId) {
  if (categoryId === 'all') return mockBooks
  return mockBooks.filter(book => book.category === categoryId)
}

export function searchBooks(keyword) {
  if (!keyword.trim()) return []
  const kw = keyword.toLowerCase().trim()
  return mockBooks.filter(book => 
    book.title.toLowerCase().includes(kw) ||
    book.author.toLowerCase().includes(kw) ||
    book.isbn.includes(kw)
  )
}

export function getNewBooks(count = 8) {
  return mockBooks.filter(book => book.isNew).slice(0, count)
}

export function getHotBooks(count = 8) {
  return [...mockBooks].sort((a, b) => b.hot - a.hot).slice(0, count)
}
