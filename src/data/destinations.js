/** 虚构目的地数据，用于演示 */
export const categories = [
  { id: 'all', label: '全部' },
  { id: 'island', label: '海岛度假' },
  { id: 'culture', label: '人文古城' },
  { id: 'nature', label: '自然秘境' },
  { id: 'city', label: '都市漫游' },
]

export const destinations = [
  {
    id: '1',
    slug: 'qingdao',
    name: '青岛',
    country: '中国',
    category: 'city',
    tagline: '红瓦绿树，碧海蓝天',
    priceFrom: 1899,
    nights: 4,
    rating: 4.8,
    lat: 36.0671,
    lng: 120.3826,
    image:
      'https://images.unsplash.com/photo-1599708153386-62bf3f7b1d8e?w=800&q=80',
    highlights: ['栈桥日落', '啤酒博物馆', '崂山徒步'],
    description:
      '山海之间的浪漫之城，德式建筑与海岸线交织，适合慢节奏城市漫步与海鲜美食之旅。',
  },
  {
    id: '2',
    slug: 'lijiang',
    name: '丽江',
    country: '中国',
    category: 'culture',
    tagline: '古城灯火与雪山同框',
    priceFrom: 2299,
    nights: 5,
    rating: 4.9,
    lat: 26.8721,
    lng: 100.2299,
    image:
      'https://images.unsplash.com/photo-1528183429752-a97d0bf91b42?w=800&q=80',
    highlights: ['丽江古城', '玉龙雪山', '纳西文化'],
    description:
      '高原上的柔软时光，石板路与小桥流水，夜晚民谣与清晨薄雾，是治愈系旅行的经典之选。',
  },
  {
    id: '3',
    slug: 'sanya',
    name: '三亚',
    country: '中国',
    category: 'island',
    tagline: '椰林沙滩与热带季风',
    priceFrom: 2699,
    nights: 5,
    rating: 4.7,
    lat: 18.2528,
    lng: 109.5120,
    image:
      'https://images.unsplash.com/photo-1540202404-a2f29016b523?w=800&q=80',
    highlights: ['亚龙湾', '潜水体验', '雨林温泉'],
    description:
      '国内海岛度假天花板之一，亲子与蜜月皆宜，水上运动与度假酒店一站式满足。',
  },
  {
    id: '4',
    slug: 'zhangjiajie',
    name: '张家界',
    country: '中国',
    category: 'nature',
    tagline: '奇峰林立，云雾仙境',
    priceFrom: 1999,
    nights: 4,
    rating: 4.85,
    lat: 29.1270,
    lng: 110.4805,
    image:
      'https://images.unsplash.com/photo-1508804185872-d7badad00f7d?w=800&q=80',
    highlights: ['天门山索道', '玻璃栈道', '森林公园'],
    description:
      '世界自然遗产，喀斯特峰林与深谷溪涧构成震撼地貌，适合喜欢徒步与摄影的旅行者。',
  },
  {
    id: '5',
    slug: 'chengdu',
    name: '成都',
    country: '中国',
    category: 'city',
    tagline: '巴适得板，烟火人间',
    priceFrom: 1599,
    nights: 4,
    rating: 4.75,
    lat: 30.5728,
    lng: 104.0668,
    image:
      'https://images.unsplash.com/photo-1565527193789-97dcca42c94d?w=800&q=80',
    highlights: ['大熊猫基地', '宽窄巷子', '川味火锅'],
    description:
      '慢生活与麻辣鲜香并存，茶馆、夜市与文创街区让每一晚都有新故事。',
  },
  {
    id: '6',
    slug: 'guilin',
    name: '桂林',
    country: '中国',
    category: 'nature',
    tagline: '舟行碧波上，人在画中游',
    priceFrom: 1799,
    nights: 4,
    rating: 4.8,
    lat: 25.2741,
    lng: 110.2883,
    image:
      'https://images.unsplash.com/photo-1528184039930-bd03976bd934?w=800&q=80',
    highlights: ['漓江竹筏', '阳朔骑行', '印象刘三姐'],
    description:
      '喀斯特山水甲天下，骑行与竹筏是打开桂林的正确方式，适合文艺与自然爱好者。',
  },
]

export function getDestinationBySlug(slug) {
  return destinations.find((d) => d.slug === slug) ?? null
}

export function getDestinationById(id) {
  return destinations.find((d) => d.id === id) ?? null
}
