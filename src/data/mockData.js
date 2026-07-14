// === Dynamic date helper ===
function dateOffset(days) {
  const d = new Date();
  d.setHours(12, 0, 0, 0);
  d.setDate(d.getDate() - days);
  return d.toISOString().split('T')[0];
}

// === Reliable SVG image generator (no external dependency) ===
function svgImg(emoji, color1, color2) {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="400" height="300"><defs><linearGradient id="g" x1="0%" y1="0%" x2="100%" y2="100%"><stop offset="0%" stop-color="${color1}"/><stop offset="100%" stop-color="${color2}"/></linearGradient></defs><rect width="400" height="300" fill="url(#g)"/><text x="200" y="195" font-size="90" text-anchor="middle" font-family="Apple Color Emoji,Segoe UI Emoji,Noto Color Emoji">${emoji}</text></svg>`;
  return `data:image/svg+xml,${encodeURIComponent(svg)}`;
}

// === Demo meals (dynamic dates relative to today) ===
export function getDemoMeals() {
  return [
    // --- Today ---
    {
      id: 101,
      date: dateOffset(0),
      time: '08:15',
      mealType: '早餐',
      image: svgImg('🥯', '#f5a623', '#e85d26'),
      foods: [
        { name: '豆浆', calories: 80, protein: 5, carbs: 6, fat: 3, color: '#f5a623' },
        { name: '油条', calories: 230, protein: 4, carbs: 26, fat: 12, color: '#e85d26' },
        { name: '茶叶蛋', calories: 78, protein: 6, carbs: 1, fat: 5, color: '#8a7568' },
      ],
      totalCalories: 388,
      mood: '早起的第一口幸福感',
      petReaction: 'neutral',
      petComment: '油条有点油哦，不过蛋白质补充到位了，下次试试蒸的？',
    },
    // --- Yesterday ---
    {
      id: 102,
      date: dateOffset(1),
      time: '12:30',
      mealType: '午餐',
      image: svgImg('🍗', '#e85d26', '#8a7568'),
      foods: [
        { name: '宫保鸡丁', calories: 320, protein: 28, carbs: 18, fat: 14, color: '#e85d26' },
        { name: '米饭', calories: 210, protein: 4, carbs: 46, fat: 0.5, color: '#f5a623' },
        { name: '凉拌黄瓜', calories: 45, protein: 1, carbs: 8, fat: 1, color: '#1aab8a' },
      ],
      totalCalories: 575,
      mood: '今天工作超累，这顿饭拯救了我',
      petReaction: 'happy',
      petComment: '哇！有蛋白质有蔬菜，今天是很棒的一餐呢！本汪给你打 92 分！',
    },
    {
      id: 103,
      date: dateOffset(1),
      time: '19:00',
      mealType: '晚餐',
      image: svgImg('🐟', '#e85d26', '#1aab8a'),
      foods: [
        { name: '烤三文鱼', calories: 310, protein: 34, carbs: 0, fat: 18, color: '#e85d26' },
        { name: '藜麦沙拉', calories: 180, protein: 6, carbs: 30, fat: 4, color: '#1aab8a' },
        { name: '牛油果', calories: 160, protein: 2, carbs: 9, fat: 15, color: '#8a7568' },
      ],
      totalCalories: 650,
      mood: '健康又美味',
      petReaction: 'excited',
      petComment: '三文鱼！优质脂肪！藜麦！超级食物！这才是本汪期待的晚餐嘛！100分！',
    },
    // --- 2 days ago ---
    {
      id: 104,
      date: dateOffset(2),
      time: '12:00',
      mealType: '午餐',
      image: svgImg('🥞', '#f5a623', '#7c5cfc'),
      foods: [
        { name: '松饼', calories: 350, protein: 6, carbs: 52, fat: 12, color: '#f5a623' },
        { name: '蓝莓', calories: 57, protein: 0.7, carbs: 14, fat: 0.3, color: '#7c5cfc' },
        { name: '枫糖浆', calories: 52, protein: 0, carbs: 13, fat: 0, color: '#e85d26' },
      ],
      totalCalories: 459,
      mood: '甜食让人快乐',
      petReaction: 'happy',
      petComment: '松饼配蓝莓，颜值和味道都在线！就是糖分有点多，记得多喝水~',
    },
    {
      id: 105,
      date: dateOffset(2),
      time: '19:00',
      mealType: '晚餐',
      image: svgImg('🍲', '#e85d26', '#f5a623'),
      foods: [
        { name: '麻辣火锅', calories: 680, protein: 35, carbs: 40, fat: 42, color: '#e85d26' },
        { name: '肥牛卷', calories: 280, protein: 22, carbs: 0, fat: 20, color: '#8a7568' },
        { name: '娃娃菜', calories: 35, protein: 2, carbs: 6, fat: 0, color: '#1aab8a' },
      ],
      totalCalories: 995,
      mood: '放纵一下，值得！',
      petReaction: 'excited',
      petComment: '火锅！火锅！本汪闻到香味了！但是...脂肪有点超标啦，明天要注意平衡哦~',
    },
    // --- 3 days ago ---
    {
      id: 106,
      date: dateOffset(3),
      time: '12:30',
      mealType: '午餐',
      image: svgImg('🍜', '#e85d26', '#f5a623'),
      foods: [
        { name: '红烧牛肉面', calories: 520, protein: 28, carbs: 62, fat: 16, color: '#e85d26' },
        { name: '卤蛋', calories: 78, protein: 6, carbs: 1, fat: 5, color: '#f5a623' },
        { name: '小青菜', calories: 25, protein: 1, carbs: 5, fat: 0, color: '#1aab8a' },
      ],
      totalCalories: 623,
      mood: '大碗宽面才过瘾',
      petReaction: 'excited',
      petComment: '大碗牛肉面！面条吸饱了汤汁，牛肉炖得软烂！碳水加蛋白质的完美组合！96分！',
    },
    // --- Last week (for trend comparison) ---
    {
      id: 201,
      date: dateOffset(7),
      time: '12:15',
      mealType: '午餐',
      image: svgImg('🍕', '#e85d26', '#f5a623'),
      foods: [
        { name: '披萨', calories: 420, protein: 18, carbs: 48, fat: 16, color: '#e85d26' },
        { name: '芝士', calories: 110, protein: 7, carbs: 1, fat: 9, color: '#f5a623' },
        { name: '番茄酱', calories: 30, protein: 1, carbs: 7, fat: 0, color: '#e85d26' },
      ],
      totalCalories: 560,
      mood: '中午犒劳自己',
      petReaction: 'neutral',
      petComment: '披萨...碳水炸弹啊。不过偶尔吃一次也OK啦，晚上记得吃点清淡的补偿一下~',
    },
    {
      id: 202,
      date: dateOffset(8),
      time: '18:30',
      mealType: '晚餐',
      image: svgImg('🍣', '#e85d26', '#f5a623'),
      foods: [
        { name: '三文鱼寿司', calories: 280, protein: 16, carbs: 38, fat: 6, color: '#e85d26' },
        { name: '金枪鱼寿司', calories: 140, protein: 8, carbs: 20, fat: 2, color: '#f5a623' },
        { name: '味噌汤', calories: 85, protein: 3, carbs: 9, fat: 3, color: '#8a7568' },
      ],
      totalCalories: 505,
      mood: '日料治愈系',
      petReaction: 'happy',
      petComment: '寿司！精致又健康的日料之选。优质蛋白，碳水也控制在合理范围！93分',
    },
    {
      id: 203,
      date: dateOffset(9),
      time: '12:00',
      mealType: '午餐',
      image: svgImg('🥗', '#1aab8a', '#f5a623'),
      foods: [
        { name: '鸡胸肉沙拉', calories: 280, protein: 35, carbs: 15, fat: 8, color: '#1aab8a' },
        { name: '全麦面包', calories: 120, protein: 4, carbs: 22, fat: 2, color: '#f5a623' },
      ],
      totalCalories: 400,
      mood: '健身餐走起',
      petReaction: 'happy',
      petComment: '高蛋白低脂！健身人士的标准搭配，本汪表示很满意！95分',
    },
    {
      id: 204,
      date: dateOffset(10),
      time: '08:00',
      mealType: '早餐',
      image: svgImg('🍞', '#f5a623', '#8a7568'),
      foods: [
        { name: '牛奶', calories: 150, protein: 8, carbs: 12, fat: 8, color: '#e8ddd2' },
        { name: '面包', calories: 180, protein: 3, carbs: 35, fat: 2, color: '#f5a623' },
        { name: '煎蛋', calories: 90, protein: 7, carbs: 0, fat: 7, color: '#e85d26' },
      ],
      totalCalories: 420,
      mood: '简单早餐开启一天',
      petReaction: 'neutral',
      petComment: '经典早餐搭配，蛋白质适中。建议加一份水果补充维生素哦~',
    },
  ];
}

// === Sample images for CameraPage quick experience (SVG, zero external deps) ===
export const SAMPLE_IMAGES = [
  {
    src: svgImg('🍗', '#e85d26', '#8a7568'), label: '宫保鸡丁',
    result: {
      foods: [
        { name: '宫保鸡丁', calories: 320, protein: 28, carbs: 18, fat: 14, color: '#e85d26' },
        { name: '米饭', calories: 210, protein: 4, carbs: 46, fat: 0.5, color: '#f5a623' },
        { name: '凉拌黄瓜', calories: 45, protein: 1, carbs: 8, fat: 1, color: '#1aab8a' },
      ],
      totalCalories: 575,
      petReaction: 'happy',
      petComment: '宫保鸡丁！花生米配上鸡丁，经典川菜！蛋白质到位，碳水适中，本汪给 90 分！',
    },
  },
  {
    src: svgImg('🍲', '#e85d26', '#f5a623'), label: '麻辣火锅',
    result: {
      foods: [
        { name: '麻辣火锅底料', calories: 280, protein: 12, carbs: 20, fat: 18, color: '#e85d26' },
        { name: '肥牛卷', calories: 280, protein: 22, carbs: 0, fat: 20, color: '#8a7568' },
        { name: '娃娃菜', calories: 35, protein: 2, carbs: 6, fat: 0, color: '#1aab8a' },
        { name: '豆腐', calories: 76, protein: 8, carbs: 3, fat: 4, color: '#f5a623' },
      ],
      totalCalories: 671,
      petReaction: 'excited',
      petComment: '火锅！火锅！本汪最爱！肥牛配娃娃菜，荤素搭配。就是辣度有点高，记得多喝牛奶解辣哦~ 88分！',
    },
  },
  {
    src: svgImg('🐟', '#e85d26', '#1aab8a'), label: '烤三文鱼',
    result: {
      foods: [
        { name: '烤三文鱼', calories: 310, protein: 34, carbs: 0, fat: 18, color: '#e85d26' },
        { name: '藜麦沙拉', calories: 180, protein: 6, carbs: 30, fat: 4, color: '#1aab8a' },
        { name: '牛油果', calories: 160, protein: 2, carbs: 9, fat: 15, color: '#8a7568' },
      ],
      totalCalories: 650,
      petReaction: 'excited',
      petComment: '三文鱼！Omega-3 优质脂肪！藜麦超级食物！这才是本汪心中完美的一餐！100分！',
    },
  },
  {
    src: svgImg('🍕', '#e85d26', '#f5a623'), label: '披萨',
    result: {
      foods: [
        { name: '玛格丽特披萨', calories: 420, protein: 18, carbs: 48, fat: 16, color: '#e85d26' },
        { name: '芝士', calories: 110, protein: 7, carbs: 1, fat: 9, color: '#f5a623' },
        { name: '番茄酱', calories: 30, protein: 1, carbs: 7, fat: 0, color: '#e85d26' },
      ],
      totalCalories: 560,
      petReaction: 'neutral',
      petComment: '披萨...碳水炸弹预警！不过偶尔犒劳自己也没问题。晚上吃点清淡的补偿一下~',
    },
  },
  {
    src: svgImg('🍣', '#e85d26', '#f5a623'), label: '寿司',
    result: {
      foods: [
        { name: '三文鱼寿司', calories: 280, protein: 16, carbs: 38, fat: 6, color: '#e85d26' },
        { name: '金枪鱼寿司', calories: 140, protein: 8, carbs: 20, fat: 2, color: '#f5a623' },
      ],
      totalCalories: 420,
      petReaction: 'happy',
      petComment: '寿司！精致又健康的日料之选。三文鱼和金枪鱼都是优质蛋白，碳水也控制在合理范围，很不错！93分',
    },
  },
  {
    src: svgImg('🍜', '#e85d26', '#f5a623'), label: '牛肉面',
    result: {
      foods: [
        { name: '红烧牛肉面', calories: 520, protein: 28, carbs: 62, fat: 16, color: '#e85d26' },
        { name: '卤蛋', calories: 78, protein: 6, carbs: 1, fat: 5, color: '#f5a623' },
        { name: '小青菜', calories: 25, protein: 1, carbs: 5, fat: 0, color: '#1aab8a' },
      ],
      totalCalories: 623,
      petReaction: 'excited',
      petComment: '大碗牛肉面！面条吸饱了汤汁，牛肉炖得软烂，卤蛋入味！碳水加蛋白质的完美组合！本汪给 96 分！',
    },
  },
  {
    src: svgImg('🥯', '#f5a623', '#e85d26'), label: '豆浆油条',
    result: {
      foods: [
        { name: '豆浆', calories: 80, protein: 5, carbs: 6, fat: 3, color: '#f5a623' },
        { name: '油条', calories: 230, protein: 4, carbs: 26, fat: 12, color: '#e85d26' },
        { name: '茶叶蛋', calories: 78, protein: 6, carbs: 1, fat: 5, color: '#8a7568' },
      ],
      totalCalories: 388,
      petReaction: 'neutral',
      petComment: '经典中式早餐！豆浆配油条是灵魂搭配~ 不过油条油脂偏高，如果能把油条换成蒸饺就更健康了哦',
    },
  },
  {
    src: svgImg('🥞', '#f5a623', '#7c5cfc'), label: '松饼蓝莓',
    result: {
      foods: [
        { name: '美式松饼', calories: 350, protein: 6, carbs: 52, fat: 12, color: '#f5a623' },
        { name: '新鲜蓝莓', calories: 57, protein: 0.7, carbs: 14, fat: 0.3, color: '#7c5cfc' },
        { name: '枫糖浆', calories: 52, protein: 0, carbs: 13, fat: 0, color: '#e85d26' },
      ],
      totalCalories: 459,
      petReaction: 'happy',
      petComment: '松饼配蓝莓，颜值和味道都在线！蓝莓富含花青素抗氧化~ 就是糖分偏高，建议搭配一杯无糖咖啡平衡一下',
    },
  },
  // === New Chinese food samples ===
  {
    src: svgImg('🥘', '#e85d26', '#8a7568'), label: '麻婆豆腐',
    result: {
      foods: [
        { name: '麻婆豆腐', calories: 320, protein: 16, carbs: 12, fat: 22, color: '#e85d26' },
        { name: '米饭', calories: 210, protein: 4, carbs: 46, fat: 0.5, color: '#f5a623' },
        { name: '炒青菜', calories: 55, protein: 2, carbs: 8, fat: 2, color: '#1aab8a' },
      ],
      totalCalories: 585,
      petReaction: 'happy',
      petComment: '麻婆豆腐！麻辣鲜香，豆腐嫩滑，下饭神器！就是油脂偏高，建议配一碗清汤解腻~ 88分！',
    },
  },
  {
    src: svgImg('🥩', '#8a7568', '#e85d26'), label: '红烧肉',
    result: {
      foods: [
        { name: '红烧肉', calories: 380, protein: 22, carbs: 12, fat: 28, color: '#e85d26' },
        { name: '米饭', calories: 210, protein: 4, carbs: 46, fat: 0.5, color: '#f5a623' },
        { name: '炒青菜', calories: 55, protein: 2, carbs: 8, fat: 2, color: '#1aab8a' },
      ],
      totalCalories: 645,
      petReaction: 'happy',
      petComment: '红烧肉配青菜，经典家常菜！蛋白质不错，就是脂肪偏高~ 88分',
    },
  },
];

export const RANDOM_FOODS = [
  {
    foods: [
      { name: '红烧肉', calories: 380, protein: 22, carbs: 12, fat: 28, color: '#e85d26' },
      { name: '米饭', calories: 210, protein: 4, carbs: 46, fat: 0.5, color: '#f5a623' },
      { name: '炒青菜', calories: 55, protein: 2, carbs: 8, fat: 2, color: '#1aab8a' },
    ],
    totalCalories: 645,
    petReaction: 'happy',
    petComment: '红烧肉！经典中的经典！配上青菜解腻，这搭配本汪给 95 分！',
  },
  {
    foods: [
      { name: '鸡胸肉沙拉', calories: 280, protein: 35, carbs: 15, fat: 8, color: '#1aab8a' },
      { name: '全麦面包', calories: 120, protein: 4, carbs: 22, fat: 2, color: '#f5a623' },
    ],
    totalCalories: 400,
    petReaction: 'happy',
    petComment: '高蛋白低脂！健身人士的标准搭配，本汪表示很满意！不过偶尔也要吃点好的犒劳自己呀~',
  },
  {
    foods: [
      { name: '番茄炒蛋', calories: 280, protein: 12, carbs: 18, fat: 16, color: '#e85d26' },
      { name: '米饭', calories: 210, protein: 4, carbs: 46, fat: 0.5, color: '#f5a623' },
      { name: '紫菜蛋花汤', calories: 65, protein: 4, carbs: 8, fat: 2, color: '#1aab8a' },
    ],
    totalCalories: 555,
    petReaction: 'happy',
    petComment: '番茄炒蛋配米饭，国民家常菜！酸甜开胃，营养均衡~ 本汪给 90 分！',
  },
];

export const personalityData = {
  title: '深夜碳水冒险家',
  subtitle: '你是那个总在深夜寻找灵魂食物的人',
  tags: ['蛋白质猎人', '彩虹食客', '周末放纵派', '辣味爱好者'],
  radar: [
    { name: '蛋白质', value: 72 },
    { name: '碳水', value: 85 },
    { name: '脂肪', value: 68 },
    { name: '纤维', value: 55 },
    { name: '维生素', value: 48 },
    { name: '多样性', value: 63 },
  ],
  stats: {
    totalMeals: 18,
    totalCalories: 10850,
    avgDaily: 1550,
    favoriteType: '中餐',
    streakDays: 5,
    newFoods: 7,
  },
  funFacts: [
    '你这周吃了 3 次麻辣口味，舌头还好吗？',
    '你的蛋白质摄入量击败了 78% 的用户',
    '周末是你最爱"放纵"的时间',
    '你连续 5 天记录饮食，太棒了！',
  ],
  achievements: [
    { icon: '🔥', name: '连续打卡 5 天', desc: '风雨无阻记录每一餐' },
    { icon: '🌈', name: '彩虹食客', desc: '一周吃掉 12 种颜色的食物' },
    { icon: '🥩', name: '蛋白质猎人', desc: '蛋白质摄入超标的一天' },
    { icon: '🍜', name: '深夜食堂', desc: '晚上 9 点后还在干饭' },
  ],
};

export const petData = {
  name: '饭团',
  level: 12,
  exp: 68,
  mood: 'happy',
  outfit: 'default',
  totalComments: 156,
  favoriteFood: '三文鱼',
  streakDays: 5,
};

export const foodMapData = {
  cuisines: [
    { name: '中餐', count: 8, color: '#e85d26' },
    { name: '西餐', count: 4, color: '#f5a623' },
    { name: '日料', count: 3, color: '#1aab8a' },
    { name: '韩餐', count: 2, color: '#7c5cfc' },
    { name: '东南亚', count: 1, color: '#e85d26' },
  ],
  colors: [
    { name: '红色系', count: 12, color: '#e85d26' },
    { name: '绿色系', count: 8, color: '#1aab8a' },
    { name: '黄色系', count: 10, color: '#f5a623' },
    { name: '棕色系', count: 6, color: '#8a7568' },
    { name: '白色系', count: 4, color: '#e8ddd2' },
  ],
  nutritionTrend: [
    { day: '周一', protein: 65, carbs: 80, fat: 55 },
    { day: '周二', protein: 70, carbs: 75, fat: 60 },
    { day: '周三', protein: 55, carbs: 90, fat: 70 },
    { day: '周四', protein: 80, carbs: 60, fat: 50 },
    { day: '周五', protein: 60, carbs: 85, fat: 75 },
    { day: '周六', protein: 75, carbs: 70, fat: 65 },
    { day: '周日', protein: 72, carbs: 78, fat: 68 },
  ],
};
