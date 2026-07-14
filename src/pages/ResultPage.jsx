import React, { useState, useEffect } from 'react';
import { ArrowLeft, Flame, Beef, Wheat, Droplets, MessageCircle, ChefHat, Clock, Sparkles, RefreshCw, Smile, Edit2, Check, X, Plus, Trash2, Info } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { getApiConfig, recommendRecipes, MOCK_RECIPES } from '../utils/ai';
import { useMeals } from '../context/MealContext.jsx';

const MOOD_OPTIONS = ['😋', '😊', '😐', '🤔', '😅', '😢', '🔥', '💪'];

export default function ResultPage({ result, onBack }) {
  const [showPet, setShowPet] = useState(false);
  const [petAnim, setPetAnim] = useState('');
  const [recipes, setRecipes] = useState([]);
  const [loadingRecipes, setLoadingRecipes] = useState(false);
  const [recipeError, setRecipeError] = useState('');
  const [expandedRecipe, setExpandedRecipe] = useState(null);
  const [selectedMood, setSelectedMood] = useState(result.mood || '');
  const [moodText, setMoodText] = useState('');
  const [showMoodPicker, setShowMoodPicker] = useState(!result.mood);
  const [editingFoods, setEditingFoods] = useState(false);
  const [foodList, setFoodList] = useState(result.foods);
  const { meals, editMeal } = useMeals();

  useEffect(() => {
    const t1 = setTimeout(() => setShowPet(true), 600);
    const t2 = setTimeout(() => {
      setPetAnim(result.petReaction === 'happy' || result.petReaction === 'excited' ? 'pet-bounce' : 'pet-shake');
    }, 800);
    return () => { clearTimeout(t1); clearTimeout(t2); };
  }, [result.petReaction]);

  useEffect(() => {
    fetchRecipes();
  }, []);

  const fetchRecipes = async () => {
    setLoadingRecipes(true);
    setRecipeError('');
    const config = getApiConfig();
    const foodNames = foodList.map((f) => f.name);

    if (config?.apiKey) {
      try {
        const aiRecipes = await recommendRecipes(foodNames, config);
        setRecipes(aiRecipes.length > 0 ? aiRecipes : getMockRecipes(foodNames));
      } catch (err) {
        setRecipeError('AI 推荐失败，已切换为默认推荐');
        setRecipes(getMockRecipes(foodNames));
      }
    } else {
      await new Promise((r) => setTimeout(r, 800));
      setRecipes(getMockRecipes(foodNames));
    }
    setLoadingRecipes(false);
  };

  const getMockRecipes = (foodNames) => {
    const related = MOCK_RECIPES.filter((r) =>
      foodNames.some((fn) => r.ingredients.some((ing) => ing.includes(fn) || fn.includes(ing)))
    );
    const shuffled = [...MOCK_RECIPES].sort(() => Math.random() - 0.5);
    const combined = [...related, ...shuffled];
    const seen = new Set();
    return combined.filter((r) => {
      if (seen.has(r.name)) return false;
      seen.add(r.name);
      return true;
    }).slice(0, 2);
  };

  const handleSaveFoods = () => {
    editMeal(result.id, { foods: foodList });
    setEditingFoods(false);
  };

  const handleFoodChange = (idx, field, value) => {
    const updated = [...foodList];
    updated[idx] = { ...updated[idx], [field]: field === 'name' ? value : Number(value) || 0 };
    setFoodList(updated);
  };

  const handleAddFood = () => {
    setFoodList([...foodList, { name: '新食物', calories: 0, protein: 0, carbs: 0, fat: 0, color: '#e85d26' }]);
  };

  const handleRemoveFood = (idx) => {
    setFoodList(foodList.filter((_, i) => i !== idx));
  };

  const handleSaveMood = () => {
    const moodValue = moodText.trim() || selectedMood;
    if (moodValue) {
      editMeal(result.id, { mood: moodValue });
    }
    setShowMoodPicker(false);
  };

  // Recalculate totals from foodList for display
  const displayCalories = foodList.reduce((s, f) => s + (f.calories || 0), 0);
  const displayProtein = foodList.reduce((s, f) => s + (f.protein || 0), 0);
  const displayCarbs = foodList.reduce((s, f) => s + (f.carbs || 0), 0);
  const displayFat = foodList.reduce((s, f) => s + (f.fat || 0), 0);

  return (
    <div className="h-full flex flex-col bg-brand-bg">
      {/* Header */}
      <div className="shrink-0 bg-white px-4 py-3 flex items-center gap-3 border-b border-brand-rule">
        <button onClick={onBack} className="p-1 -ml-1">
          <ArrowLeft size={22} className="text-brand-ink" />
        </button>
        <h2 className="text-base font-bold text-brand-ink">识别结果</h2>
        {result.isDemoMode && (
          <span className="ml-auto flex items-center gap-1 text-[10px] bg-amber-50 text-amber-600 px-2 py-0.5 rounded-full">
            <Info size={10} /> 演示数据
          </span>
        )}
      </div>

      <div className="flex-1 overflow-y-auto">
        {/* Food Image */}
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="mx-4 mt-4 rounded-2xl overflow-hidden shadow-sm"
        >
          <img src={result.image} alt="food" className="w-full h-48 object-cover" />
        </motion.div>

        {/* Demo mode notice */}
        {result.isDemoMode && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="mx-4 mt-3 bg-amber-50 border border-amber-200 rounded-xl p-3 flex items-start gap-2"
          >
            <Info size={14} className="text-amber-500 shrink-0 mt-0.5" />
            <div>
              <p className="text-xs text-amber-700 font-medium">当前为演示模式</p>
              <p className="text-[10px] text-amber-600 mt-0.5">未配置 AI API Key，识别结果为模拟数据。可在设置中配置 API Key 启用真实识别。</p>
            </div>
          </motion.div>
        )}

        {/* Food List */}
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="mx-4 mt-4 bg-white rounded-2xl p-4"
        >
          <div className="flex items-center justify-between mb-3">
            <h3 className="text-sm font-semibold text-brand-ink">识别到的食物</h3>
            <div className="flex items-center gap-2">
              <span className="text-xs bg-brand-bg3 text-brand-ink px-2 py-0.5 rounded-full">{result.mealType}</span>
              {!editingFoods ? (
                <button
                  onClick={() => setEditingFoods(true)}
                  className="flex items-center gap-1 text-[10px] text-brand-accent bg-brand-accent/10 px-2 py-1 rounded-full hover:bg-brand-accent/20 transition-colors"
                >
                  <Edit2 size={9} /> 编辑
                </button>
              ) : (
                <button
                  onClick={handleSaveFoods}
                  className="flex items-center gap-1 text-[10px] text-white bg-brand-accent px-2 py-1 rounded-full hover:bg-brand-accent/90 transition-colors"
                >
                  <Check size={9} /> 保存
                </button>
              )}
            </div>
          </div>
          <div className="space-y-2.5">
            {foodList.map((food, i) => (
              <div key={i} className="flex items-center justify-between">
                <div className="flex items-center gap-2 flex-1 min-w-0">
                  <div className="w-2.5 h-2.5 rounded-full shrink-0" style={{ background: food.color }} />
                  {editingFoods ? (
                    <input
                      type="text"
                      value={food.name}
                      onChange={(e) => handleFoodChange(i, 'name', e.target.value)}
                      className="text-sm text-brand-ink bg-brand-bg rounded-lg px-2 py-1 outline-none focus:ring-1 focus:ring-brand-accent/30 flex-1 min-w-0"
                    />
                  ) : (
                    <span className="text-sm text-brand-ink">{food.name}</span>
                  )}
                </div>
                <div className="flex items-center gap-2">
                  {editingFoods ? (
                    <>
                      <input
                        type="number"
                        value={food.calories}
                        onChange={(e) => handleFoodChange(i, 'calories', e.target.value)}
                        className="w-16 text-xs text-brand-muted bg-brand-bg rounded-lg px-2 py-1 outline-none focus:ring-1 focus:ring-brand-accent/30 text-right"
                      />
                      <span className="text-[10px] text-brand-muted">kcal</span>
                      <button
                        onClick={() => handleRemoveFood(i)}
                        className="p-1 text-brand-muted/40 hover:text-red-400 transition-colors"
                      >
                        <Trash2 size={12} />
                      </button>
                    </>
                  ) : (
                    <span className="text-xs text-brand-muted">{food.calories} kcal</span>
                  )}
                </div>
              </div>
            ))}
            {editingFoods && (
              <button
                onClick={handleAddFood}
                className="flex items-center gap-1 text-xs text-brand-accent bg-brand-accent/5 rounded-lg px-3 py-2 hover:bg-brand-accent/10 transition-colors"
              >
                <Plus size={12} /> 添加食物
              </button>
            )}
          </div>
          <div className="mt-3 pt-3 border-t border-brand-rule flex items-center justify-between">
            <span className="text-sm font-semibold text-brand-ink">总热量</span>
            <span className="text-lg font-bold text-brand-accent">{displayCalories} <span className="text-xs font-normal text-brand-muted">kcal</span></span>
          </div>
        </motion.div>

        {/* Nutrition breakdown */}
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="mx-4 mt-3 bg-white rounded-2xl p-4"
        >
          <h3 className="text-sm font-semibold text-brand-ink mb-3">三大营养素</h3>
          <div className="grid grid-cols-3 gap-3">
            <NutrientCard icon={<Beef size={16} />} label="蛋白质" value={displayProtein} unit="g" color="text-brand-accent2" bg="bg-brand-accent2/10" />
            <NutrientCard icon={<Wheat size={16} />} label="碳水" value={displayCarbs} unit="g" color="text-brand-accent3" bg="bg-brand-accent3/10" />
            <NutrientCard icon={<Droplets size={16} />} label="脂肪" value={displayFat} unit="g" color="text-brand-accent" bg="bg-brand-accent/10" />
          </div>
        </motion.div>

        {/* AI Recipe Recommendations */}
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          className="mx-4 mt-3 bg-white rounded-2xl p-4"
        >
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center gap-2">
              <Sparkles size={14} className="text-brand-accent" />
              <h3 className="text-sm font-semibold text-brand-ink">AI 智能推荐</h3>
            </div>
            <button
              onClick={fetchRecipes}
              disabled={loadingRecipes}
              className="flex items-center gap-1 text-[10px] text-brand-accent bg-brand-accent/10 px-2 py-1 rounded-full hover:bg-brand-accent/20 transition-colors disabled:opacity-50"
            >
              <RefreshCw size={10} className={loadingRecipes ? 'animate-spin' : ''} />
              换一换
            </button>
          </div>

          {loadingRecipes ? (
            <div className="space-y-3">
              <div className="h-20 bg-brand-bg2 rounded-xl animate-pulse" />
              <div className="h-20 bg-brand-bg2 rounded-xl animate-pulse" />
            </div>
          ) : (
            <div className="space-y-3">
              {recipeError && (
                <p className="text-[10px] text-brand-accent bg-brand-accent/5 rounded-lg px-2 py-1">{recipeError}</p>
              )}
              <AnimatePresence mode="wait">
                {recipes.map((recipe, idx) => (
                  <motion.div
                    key={recipe.name + idx}
                    initial={{ opacity: 0, y: 5 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0 }}
                    transition={{ delay: idx * 0.1 }}
                    className="bg-brand-bg rounded-xl p-3 cursor-pointer"
                    onClick={() => setExpandedRecipe(expandedRecipe === idx ? null : idx)}
                  >
                    <div className="flex items-start justify-between">
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2">
                          <ChefHat size={14} className="text-brand-accent shrink-0" />
                          <span className="text-sm font-semibold text-brand-ink">{recipe.name}</span>
                        </div>
                        <p className="text-[11px] text-brand-muted mt-0.5 truncate">{recipe.description}</p>
                        <div className="flex items-center gap-2 mt-1.5">
                          <span className="text-[10px] flex items-center gap-0.5 text-brand-muted">
                            <Clock size={9} /> {recipe.time}
                          </span>
                          <span className="text-[10px] px-1.5 py-0.5 rounded-full bg-white text-brand-muted">
                            {recipe.difficulty}
                          </span>
                        </div>
                      </div>
                      <span className="text-[10px] text-brand-accent mt-0.5">
                        {expandedRecipe === idx ? '收起' : '展开'}
                      </span>
                    </div>

                    <AnimatePresence>
                      {expandedRecipe === idx && (
                        <motion.div
                          initial={{ height: 0, opacity: 0 }}
                          animate={{ height: 'auto', opacity: 1 }}
                          exit={{ height: 0, opacity: 0 }}
                          transition={{ duration: 0.2 }}
                          className="overflow-hidden"
                        >
                          <div className="mt-2 pt-2 border-t border-brand-rule/50">
                            <p className="text-[10px] text-brand-muted mb-1">食材：{recipe.ingredients.join('、')}</p>
                            <div className="space-y-1">
                              {recipe.steps.map((step, si) => (
                                <p key={si} className="text-[10px] text-brand-ink flex items-start gap-1">
                                  <span className="text-brand-accent shrink-0">{si + 1}.</span>
                                  <span>{step}</span>
                                </p>
                              ))}
                            </div>
                          </div>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </motion.div>
                ))}
              </AnimatePresence>
            </div>
          )}
        </motion.div>

        {/* Mood input */}
        {showMoodPicker && (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.35 }}
            className="mx-4 mt-3 bg-white rounded-2xl p-4"
          >
            <div className="flex items-center gap-2 mb-3">
              <Smile size={14} className="text-brand-accent3" />
              <h3 className="text-sm font-semibold text-brand-ink">今天心情如何？</h3>
            </div>
            <div className="flex gap-2 mb-3">
              {MOOD_OPTIONS.map((emoji) => (
                <button
                  key={emoji}
                  onClick={() => setSelectedMood(emoji)}
                  className={`w-9 h-9 rounded-xl flex items-center justify-center text-lg transition-all active:scale-90 ${
                    selectedMood === emoji ? 'bg-brand-accent/20 scale-110' : 'bg-brand-bg hover:bg-brand-bg3'
                  }`}
                >
                  {emoji}
                </button>
              ))}
            </div>
            <div className="flex gap-2">
              <input
                type="text"
                value={moodText}
                onChange={(e) => setMoodText(e.target.value)}
                placeholder={selectedMood ? `选了 ${selectedMood}，再写点什么？` : '记录此刻的心情...'}
                className="flex-1 text-sm bg-brand-bg rounded-xl px-3 py-2 text-brand-ink placeholder:text-brand-muted/50 outline-none focus:ring-1 focus:ring-brand-accent/30"
                maxLength={50}
              />
              <button
                onClick={handleSaveMood}
                disabled={!selectedMood && !moodText.trim()}
                className="px-3 py-2 bg-brand-accent text-white rounded-xl text-sm font-medium disabled:opacity-40 disabled:cursor-not-allowed"
              >
                保存
              </button>
            </div>
          </motion.div>
        )}

        {/* Pet comment */}
        {showPet && (
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.1 }}
            className="mx-4 mt-3 bg-white rounded-2xl p-4"
          >
            <div className="flex items-start gap-3">
              <div className={`w-12 h-12 rounded-full bg-brand-bg3 flex items-center justify-center text-2xl shrink-0 ${petAnim}`}>
                🐶
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-1.5 mb-1">
                  <span className="text-sm font-semibold text-brand-ink">饭团</span>
                  <span className="text-[10px] bg-brand-accent/10 text-brand-accent px-1.5 py-0.5 rounded-full">饭友宠物</span>
                </div>
                <p className="text-xs text-brand-muted leading-relaxed">{result.petComment}</p>
              </div>
            </div>
          </motion.div>
        )}

        {/* CTA: back to home */}
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.5 }}
          className="mx-4 mt-3 mb-6"
        >
          <button
            onClick={onBack}
            className="w-full py-3 rounded-xl bg-brand-accent text-white text-sm font-semibold flex items-center justify-center gap-2 active:scale-[0.98] transition-transform"
          >
            <Sparkles size={14} /> 完成，回到首页
          </button>
          <p className="text-center text-[10px] text-brand-muted mt-2">饭团会在首页等你，随时点击它互动~</p>
        </motion.div>
      </div>
    </div>
  );
}

function NutrientCard({ icon, label, value, unit, color, bg }) {
  return (
    <div className={`${bg} rounded-xl p-3 text-center`}>
      <div className={`flex justify-center mb-1 ${color}`}>{icon}</div>
      <p className={`text-base font-bold ${color}`}>{value}</p>
      <p className="text-[10px] text-brand-muted">{label} ({unit})</p>
    </div>
  );
}
