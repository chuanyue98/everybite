// Dynamic analytics engine — computes all dashboard data from real meals
import { personalityData as mockPersonality, foodMapData as mockMapData, petData as mockPetData } from '../data/mockData';

// --- Nutrition analysis ---

export function computeNutritionRadar(meals) {
  const weekAgo = new Date();
  weekAgo.setDate(weekAgo.getDate() - 7);
  const weekMeals = meals.filter((m) => new Date(m.createdAt || m.date) >= weekAgo);

  const totalProtein = weekMeals.reduce((s, m) => s + m.foods.reduce((a, f) => a + (f.protein || 0), 0), 0);
  const totalCarbs = weekMeals.reduce((s, m) => s + m.foods.reduce((a, f) => a + (f.carbs || 0), 0), 0);
  const totalFat = weekMeals.reduce((s, m) => s + m.foods.reduce((a, f) => a + (f.fat || 0), 0), 0);
  const totalFiber = weekMeals.reduce((s, m) => s + m.foods.reduce((a, f) => a + (f.fiber || 3), 0), 0);
  const totalVitamin = weekMeals.reduce((s, m) => s + m.foods.reduce((a, f) => a + (f.vitamin || 2), 0), 0);

  // Normalize to 0-100 scale based on recommended daily intake (Chinese standards)
  const days = Math.max(weekMeals.length / 2, 1); // ~2 meals per day average
  const proteinScore = Math.min(100, (totalProtein / days) / 65 * 50); // RDI 65g
  const carbsScore = Math.min(100, (totalCarbs / days) / 300 * 50);    // RDI 300g
  const fatScore = Math.min(100, (totalFat / days) / 60 * 50);          // RDI 60g
  const fiberScore = Math.min(100, (totalFiber / days) / 25 * 50);    // RDI 25g
  const vitaminScore = Math.min(100, (totalVitamin / days) / 10 * 50); // rough estimate

  // Diversity: unique foods / ideal variety
  const uniqueFoods = new Set(weekMeals.flatMap((m) => m.foods.map((f) => f.name)));
  const diversityScore = Math.min(100, (uniqueFoods.size / 15) * 100);

  return {
    radar: [
      { name: '蛋白质', value: Math.round(proteinScore) },
      { name: '碳水', value: Math.round(carbsScore) },
      { name: '脂肪', value: Math.round(fatScore) },
      { name: '纤维', value: Math.round(fiberScore) },
      { name: '维生素', value: Math.round(vitaminScore) },
      { name: '多样性', value: Math.round(diversityScore) },
    ],
  };
}

// --- Personality title generator ---

const PERSONALITY_TITLES = [
  { title: '深夜碳水冒险家', subtitle: '你是那个总在深夜寻找灵魂食物的人', tags: ['碳水爱好者', '夜宵达人', '米饭杀手', '碳水自由'] },
  { title: '蛋白质猎人', subtitle: '你精准追求蛋白质，每一口都在增肌', tags: ['增肌达人', '鸡胸肉战士', '蛋白优先', '力量饮食'] },
  { title: '彩虹食客', subtitle: '你的餐盘五颜六色，营养均衡的标杆', tags: ['彩虹饮食', '蔬果达人', '均衡饮食', '多样派'] },
  { title: '简约清淡派', subtitle: '少油少盐，你追求食物本味', tags: ['清淡饮食', '少油少盐', '原味主义', '健康先锋'] },
  { title: '火辣探险家', subtitle: '无辣不欢，你的味蕾永远在冒险', tags: ['辣味爱好者', '火锅达人', '麻辣派', '重口味'] },
  { title: '甜蜜治愈系', subtitle: '甜食是你最好的情绪安慰剂', tags: ['甜食党', '甜品猎人', '奶茶续命', '糖分治愈'] },
  { title: '均衡生活家', subtitle: '什么都吃一点，生活贵在平衡', tags: ['均衡派', '杂食达人', '佛系饮食', '什么都吃'] },
  { title: '海鲜控', subtitle: '来自海洋的鲜味是你餐桌的主角', tags: ['海鲜爱好者', '三文鱼控', '日料常客', '鱼虾达人'] },
];

export function computePersonality(meals) {
  const { radar } = computeNutritionRadar(meals);

  // Pick personality based on dominant nutrient
  const maxDim = radar.reduce((a, b) => (a.value > b.value ? a : b));
  let titleIdx;
  switch (maxDim.name) {
    case '蛋白质': titleIdx = 1; break;
    case '碳水': titleIdx = 0; break;
    case '脂肪': titleIdx = 4; break;
    case '纤维': case '维生素': titleIdx = 2; break;
    case '多样性': titleIdx = 6; break;
    default: titleIdx = 0;
  }

  return PERSONALITY_TITLES[titleIdx];
}

// --- Stats ---

export function computeStats(meals) {
  const totalMeals = meals.length;
  const totalCalories = meals.reduce((s, m) => s + m.totalCalories, 0);

  // Unique dates
  const uniqueDates = [...new Set(meals.map((m) => m.date || new Date(m.createdAt).toISOString().split('T')[0]))];
  const activeDays = uniqueDates.length;

  const avgDaily = activeDays > 0 ? Math.round(totalCalories / activeDays) : 0;

  // Streak
  const streakDays = computeStreak(uniqueDates);

  // Unique foods
  const uniqueFoods = new Set(meals.flatMap((m) => m.foods.map((f) => f.name)));

  // Most common meal type
  const typeCount = {};
  meals.forEach((m) => { typeCount[m.mealType] = (typeCount[m.mealType] || 0) + 1; });
  const favoriteType = Object.entries(typeCount).sort((a, b) => b[1] - a[1])[0]?.[0] || '未记录';

  return {
    totalMeals,
    totalCalories,
    avgDaily,
    favoriteType,
    streakDays,
    newFoods: uniqueFoods.size,
  };
}

function computeStreak(dates) {
  if (dates.length === 0) return 0;
  const sorted = [...dates].sort().reverse();
  const today = new Date().toISOString().split('T')[0];
  // If today has no record, check if yesterday does
  const latest = sorted[0];
  const yesterday = new Date();
  yesterday.setDate(yesterday.getDate() - 1);
  const yesterdayStr = yesterday.toISOString().split('T')[0];

  if (latest !== today && latest !== yesterdayStr) return 0;

  let streak = 1;
  for (let i = 1; i < sorted.length; i++) {
    const prev = new Date(sorted[i - 1]);
    const curr = new Date(sorted[i]);
    const diff = (prev - curr) / (1000 * 60 * 60 * 24);
    if (Math.abs(diff - 1) < 0.5) streak++;
    else break;
  }
  return streak;
}

// --- Fun Facts ---

export function computeFunFacts(meals) {
  const facts = [];
  const weekAgo = new Date();
  weekAgo.setDate(weekAgo.getDate() - 7);
  const weekMeals = meals.filter((m) => new Date(m.createdAt || m.date) >= weekAgo);

  if (weekMeals.length === 0) {
    return ['本周还没有饮食记录，快去记录第一餐吧！', '记录越多，分析越准确哦~'];
  }

  // Total calories this week
  const weekCal = weekMeals.reduce((s, m) => s + m.totalCalories, 0);
  facts.push(`你本周摄入了 ${weekCal.toLocaleString()} kcal 热量`);

  // Most eaten food
  const foodCount = {};
  weekMeals.forEach((m) => m.foods.forEach((f) => { foodCount[f.name] = (foodCount[f.name] || 0) + 1; }));
  const topFood = Object.entries(foodCount).sort((a, b) => b[1] - a[1])[0];
  if (topFood) facts.push(`你最常吃的是「${topFood[0]}」，本周吃了 ${topFood[1]} 次`);

  // Protein insight
  const avgProtein = weekMeals.reduce((s, m) => s + m.foods.reduce((a, f) => a + (f.protein || 0), 0), 0) / Math.max(weekMeals.length, 1);
  if (avgProtein > 25) facts.push('你的蛋白质摄入很充足，健身人群都羡慕');
  else facts.push('蛋白质摄入偏低，可以多加鸡胸肉、鸡蛋、豆制品');

  // Variety
  const uniqueFoods = new Set(weekMeals.flatMap((m) => m.foods.map((f) => f.name)));
  facts.push(`本周尝试了 ${uniqueFoods.size} 种不同的食物`);

  // Meal distribution
  const dinnerCount = weekMeals.filter((m) => m.mealType === '晚餐').length;
  const lunchCount = weekMeals.filter((m) => m.mealType === '午餐').length;
  if (dinnerCount > lunchCount) facts.push('晚餐是你记录最多的正餐，注意不要太晚吃哦');

  // Streak
  const stats = computeStats(meals);
  if (stats.streakDays >= 3) facts.push(`连续 ${stats.streakDays} 天记录饮食，坚持就是胜利！`);

  return facts.slice(0, 4);
}

// --- Achievements ---

export function computeAchievements(meals) {
  const stats = computeStats(meals);
  const achievements = [];

  if (stats.streakDays >= 3) {
    achievements.push({ icon: '🔥', name: `连续打卡 ${stats.streakDays} 天`, desc: '风雨无阻记录每一餐' });
  }
  if (stats.newFoods >= 8) {
    achievements.push({ icon: '🌈', name: '彩虹食客', desc: `本周尝试 ${stats.newFoods} 种食物` });
  }
  if (meals.length >= 5) {
    achievements.push({ icon: '🍽️', name: '美食家', desc: `累计记录 ${meals.length} 餐` });
  }

  // Check for high protein day
  const highProtein = meals.some((m) => m.foods.reduce((s, f) => s + (f.protein || 0), 0) > 40);
  if (highProtein) {
    achievements.push({ icon: '💪', name: '蛋白质达人', desc: '单餐蛋白质摄入超过 40g' });
  }

  // Check for late night meal
  const lateNight = meals.some((m) => {
    const hour = parseInt(m.time?.split(':')[0] || '12', 10);
    return hour >= 21;
  });
  if (lateNight) {
    achievements.push({ icon: '🌙', name: '深夜食堂', desc: '晚上 9 点后还在干饭' });
  }

  // Fill with default if too few
  const defaults = [
    { icon: '⭐', name: '初次记录', desc: '迈出了第一步' },
    { icon: '🎯', name: '坚持打卡', desc: '每天都在进步' },
  ];
  while (achievements.length < 4) {
    achievements.push(defaults[achievements.length] || defaults[0]);
  }

  return achievements.slice(0, 4);
}

// --- Food Map (cuisine distribution, color rainbow, nutrition trend) ---

const CUISINE_KEYWORDS = {
  '中餐': ['鸡丁', '红烧', '炒', '凉拌', '火锅', '面', '米饭', '豆浆', '油条', '豆腐', '麻辣', '宫保', '茶叶蛋'],
  '西餐': ['披萨', '牛排', '面包', '松饼', '芝士', '沙拉', '意面', '汉堡'],
  '日料': ['寿司', '三文鱼', '刺身', '拉面', '味噌', '天妇罗', '抹茶'],
  '韩餐': ['泡菜', '韩式', '石锅', '烤肉', '拌饭', '炸鸡'],
  '东南亚': ['咖喱', '冬阴功', '越南', '泰国', '椰奶', '河粉'],
};

const FOOD_COLORS = {
  '红色系': ['红烧', '麻辣', '火锅', '番茄', '咖喱', '披萨'],
  '绿色系': ['青菜', '西兰花', '沙拉', '黄瓜', '生菜', '抹茶', '娃娃菜'],
  '黄色系': ['米饭', '面条', '面包', '松饼', '蛋', '玉米', '南瓜', '油条', '豆浆'],
  '棕色系': ['咖啡', '巧克力', '牛肉', '猪肉', '豆制品'],
  '白色系': ['豆腐', '牛奶', '虾', '鱼', '粥'],
};

export function computeFoodMap(meals) {
  // Cuisine distribution
  const cuisineCount = {};
  Object.keys(CUISINE_KEYWORDS).forEach((c) => { cuisineCount[c] = 0; });
  cuisineCount['其他'] = 0;

  meals.forEach((m) => {
    let matched = false;
    m.foods.forEach((f) => {
      for (const [cuisine, keywords] of Object.entries(CUISINE_KEYWORDS)) {
        if (keywords.some((kw) => f.name.includes(kw))) {
          cuisineCount[cuisine]++;
          matched = true;
          break;
        }
      }
    });
    if (!matched) cuisineCount['其他']++;
  });

  const cuisines = Object.entries(cuisineCount)
    .filter(([, count]) => count > 0)
    .map(([name, count], i) => ({
      name,
      count,
      color: ['#e85d26', '#f5a623', '#1aab8a', '#7c5cfc', '#e85d26', '#8a7568'][i % 6],
    }))
    .sort((a, b) => b.count - a.count);

  // Color rainbow
  const colorCount = {};
  Object.keys(FOOD_COLORS).forEach((c) => { colorCount[c] = 0; });

  meals.forEach((m) => {
    m.foods.forEach((f) => {
      let matched = false;
      for (const [color, keywords] of Object.entries(FOOD_COLORS)) {
        if (keywords.some((kw) => f.name.includes(kw))) {
          colorCount[color]++;
          matched = true;
          break;
        }
      }
      if (!matched) colorCount['白色系'] = (colorCount['白色系'] || 0) + 1;
    });
  });

  const colors = Object.entries(colorCount)
    .filter(([, count]) => count > 0)
    .map(([name, count]) => ({
      name,
      count,
      color: name === '红色系' ? '#e85d26' : name === '绿色系' ? '#1aab8a' : name === '黄色系' ? '#f5a623' : name === '棕色系' ? '#8a7568' : '#e8ddd2',
    }));

  // Nutrition trend (this week, up to today only)
  const days = ['周一', '周二', '周三', '周四', '周五', '周六', '周日'];
  const today = new Date();
  const dayOfWeek = today.getDay() === 0 ? 6 : today.getDay() - 1; // 0=Mon

  const nutritionTrend = days.slice(0, dayOfWeek + 1).map((day, i) => {
    const d = new Date(today);
    d.setDate(d.getDate() - dayOfWeek + i);
    const dateStr = d.toISOString().split('T')[0];
    const dayMeals = meals.filter((m) => (m.date || new Date(m.createdAt).toISOString().split('T')[0]) === dateStr);

    return {
      day,
      protein: dayMeals.length > 0 ? Math.min(100, dayMeals.reduce((s, m) => s + m.foods.reduce((a, f) => a + (f.protein || 0), 0), 0) * 2) : 0,
      carbs: dayMeals.length > 0 ? Math.min(100, dayMeals.reduce((s, m) => s + m.foods.reduce((a, f) => a + (f.carbs || 0), 0), 0) * 0.8) : 0,
      fat: dayMeals.length > 0 ? Math.min(100, dayMeals.reduce((s, m) => s + m.foods.reduce((a, f) => a + (f.fat || 0), 0), 0) * 1.5) : 0,
    };
  });

  return { cuisines, colors, nutritionTrend };
}

// --- Pet data ---

export function computePetData(meals) {
  const stats = computeStats(meals);
  const level = Math.min(99, Math.floor(stats.totalMeals / 3) + 1);
  const exp = Math.min(99, ((stats.totalMeals % 3) / 3) * 100);
  const totalComments = stats.totalMeals;

  // Pet mood based on recent eating quality
  const recentMeals = meals.slice(-3);
  const avgCal = recentMeals.length > 0 ? recentMeals.reduce((s, m) => s + m.totalCalories, 0) / recentMeals.length : 0;
  let mood = 'happy';
  if (avgCal > 800) mood = 'excited';
  else if (avgCal < 200 && recentMeals.length > 0) mood = 'neutral';

  return {
    name: '饭团',
    level,
    exp: Math.round(exp),
    mood,
    outfit: 'default',
    totalComments,
    favoriteFood: '三文鱼',
    streakDays: stats.streakDays,
  };
}

// --- Week range helper ---

export function getWeekRange() {
  const now = new Date();
  const dayOfWeek = now.getDay() || 7;
  const monday = new Date(now);
  monday.setDate(now.getDate() - dayOfWeek + 1);
  const sunday = new Date(monday);
  sunday.setDate(monday.getDate() + 6);
  const fmt = (d) => `${d.getFullYear()}.${String(d.getMonth() + 1).padStart(2, '0')}.${String(d.getDate()).padStart(2, '0')}`;
  return `${fmt(monday)} - ${fmt(sunday)}`;
}
