// AI food recognition using OpenAI-compatible API (GPT-4o / Claude / DeepSeek etc.)

export function getApiConfig() {
  const config = localStorage.getItem('everybite_api_config');
  if (config) {
    try { return JSON.parse(config); } catch { return null; }
  }
  return null;
}

export function saveApiConfig(config) {
  localStorage.setItem('everybite_api_config', JSON.stringify(config));
}

const RECOGNITION_PROMPT = `分析这张食物照片，识别所有可见的食物，并以JSON格式返回结果。

请严格按照以下JSON格式返回，不要添加任何其他文字：
{
  "foods": [
    { "name": "食物名称", "calories": 数字(千卡), "protein": 数字(克), "carbs": 数字(克), "fat": 数字(克), "color": "#颜色hex" }
  ],
  "totalCalories": 总热量(千卡),
  "petReaction": "happy/excited/neutral/concerned 中的一个",
  "petComment": "用可爱小狗的语气对这顿饭做点评，20-40字，带评分"
}

规则：
1. calories/protein/carbs/fat 必须是合理的数值
2. color 用食物对应的颜色hex
3. petComment 要有趣、可爱、像宠物在说话
4. 只返回JSON，不要markdown代码块标记`;

export async function recognizeFood(imageDataUrl, config) {
  const { apiKey, baseUrl, model } = config;

  const url = `${baseUrl.replace(/\/+$/, '')}/v1/chat/completions`;

  const response = await fetch(url, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${apiKey}`,
    },
    body: JSON.stringify({
      model: model,
      messages: [
        {
          role: 'user',
          content: [
            { type: 'text', text: RECOGNITION_PROMPT },
            {
              type: 'image_url',
              image_url: {
                url: imageDataUrl,
                detail: 'low',
              },
            },
          ],
        },
      ],
      max_tokens: 800,
      temperature: 0.7,
    }),
  });

  if (!response.ok) {
    const errorText = await response.text();
    throw new Error(`API 请求失败 (${response.status}): ${errorText}`);
  }

  const data = await response.json();
  const content = data.choices[0]?.message?.content || '';

  const jsonMatch = content.match(/\{[\s\S]*\}/);
  if (!jsonMatch) {
    throw new Error('AI 返回的数据格式不正确');
  }

  const result = JSON.parse(jsonMatch[0]);

  if (!result.foods || !Array.isArray(result.foods)) {
    throw new Error('AI 返回的数据缺少 foods 字段');
  }

  result.foods = result.foods.map((f) => ({
    name: f.name || '未知食物',
    calories: Number(f.calories) || 0,
    protein: Number(f.protein) || 0,
    carbs: Number(f.carbs) || 0,
    fat: Number(f.fat) || 0,
    color: f.color || '#e85d26',
  }));

  result.totalCalories = result.totalCalories || result.foods.reduce((s, f) => s + f.calories, 0);
  result.petReaction = ['happy', 'excited', 'neutral', 'concerned'].includes(result.petReaction) ? result.petReaction : 'happy';
  result.petComment = result.petComment || '看起来不错的一餐！本汪给 85 分！';

  return result;
}

const RECIPE_PROMPT = `根据以下食材，推荐2道适合的家常菜谱。以JSON格式返回：
{
  "recipes": [
    {
      "name": "菜名",
      "description": "一句话描述",
      "ingredients": ["食材1", "食材2"],
      "steps": ["步骤1", "步骤2", "步骤3"],
      "time": "15分钟",
      "difficulty": "简单"
    }
  ]
}
只返回JSON，不要markdown代码块。`;

export async function recommendRecipes(foodNames, config) {
  const { apiKey, baseUrl, model } = config;
  const url = `${baseUrl.replace(/\/+$/, '')}/v1/chat/completions`;

  const response = await fetch(url, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${apiKey}`,
    },
    body: JSON.stringify({
      model: model,
      messages: [
        { role: 'system', content: RECIPE_PROMPT },
        { role: 'user', content: `食材：${foodNames.join('、')}` },
      ],
      max_tokens: 800,
      temperature: 0.8,
    }),
  });

  if (!response.ok) {
    const errorText = await response.text();
    throw new Error(`API 请求失败 (${response.status}): ${errorText}`);
  }

  const data = await response.json();
  const content = data.choices[0]?.message?.content || '';
  const jsonMatch = content.match(/\{[\s\S]*\}/);
  if (!jsonMatch) {
    throw new Error('AI 返回的数据格式不正确');
  }

  const result = JSON.parse(jsonMatch[0]);
  return result.recipes || [];
}

// Fallback mock recipes when AI is not configured
export const MOCK_RECIPES = [
  {
    name: '番茄炒蛋',
    description: '国民家常菜，酸甜开胃，5分钟上桌',
    ingredients: ['番茄', '鸡蛋', '葱花', '盐', '糖'],
    steps: ['番茄切块，鸡蛋打散', '热锅凉油，先炒鸡蛋盛出', '再炒番茄出汁', '倒入鸡蛋混合，调味出锅'],
    time: '5分钟',
    difficulty: '简单',
  },
  {
    name: '蒜蓉西兰花',
    description: '清爽健康，减脂期的完美搭档',
    ingredients: ['西兰花', '大蒜', '生抽', '蚝油'],
    steps: ['西兰花切小朵焯水', '蒜切末爆香', '下西兰花快炒', '加生抽蚝油调味'],
    time: '8分钟',
    difficulty: '简单',
  },
  {
    name: '红烧鸡翅',
    description: '色泽红亮，软糯脱骨，米饭杀手',
    ingredients: ['鸡翅中', '姜片', '八角', '生抽', '老抽', '冰糖'],
    steps: ['鸡翅两面划刀，冷水下锅焯水', '锅中少油炒糖色', '下鸡翅翻炒上色', '加调料和热水焖煮20分钟', '大火收汁'],
    time: '30分钟',
    difficulty: '中等',
  },
  {
    name: '清蒸鲈鱼',
    description: '鲜嫩无比，最大程度保留鱼肉原味',
    ingredients: ['鲈鱼', '姜丝', '葱丝', '蒸鱼豉油', '热油'],
    steps: ['鲈鱼处理干净，两面划刀', '盘底铺姜片，鱼身放姜丝', '水开蒸8-10分钟', '倒掉蒸鱼水，撒葱丝', '淋蒸鱼豉油，浇热油'],
    time: '15分钟',
    difficulty: '中等',
  },
  {
    name: '蛋炒饭',
    description: '剩米饭的最佳归宿，粒粒分明',
    ingredients: ['米饭', '鸡蛋', '葱花', '盐', '胡椒粉'],
    steps: ['鸡蛋打散，热锅快炒成碎蛋花', '下米饭中火炒散', '加入蛋花翻炒均匀', '撒葱花调味出锅'],
    time: '5分钟',
    difficulty: '简单',
  },
  {
    name: '麻婆豆腐',
    description: '麻辣鲜香，豆腐嫩滑，下饭神器',
    ingredients: ['嫩豆腐', '肉末', '豆瓣酱', '花椒粉', '葱花'],
    steps: ['豆腐切小块，盐水焯水', '炒香肉末和豆瓣酱', '加清水煮开，下豆腐', '勾芡撒花椒粉', '撒葱花出锅'],
    time: '15分钟',
    difficulty: '中等',
  },
];
