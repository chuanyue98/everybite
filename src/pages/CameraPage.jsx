import React, { useState, useRef, useMemo } from 'react';
import { Camera, ImagePlus, Loader2, Utensils, Settings, Flame, Beef, Wheat, Droplets } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { SAMPLE_IMAGES, RANDOM_FOODS } from '../data/mockData';
import { getApiConfig, recognizeFood } from '../utils/ai';
import { useMeals } from '../context/MealContext.jsx';

const DAILY_GOAL = 2000; // kcal

export default function CameraPage({ onScanComplete, onOpenSettings }) {
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [selectedImage, setSelectedImage] = useState(null);
  const [analyzeError, setAnalyzeError] = useState('');
  const [useAi, setUseAi] = useState(false);
  const fileInputRef = useRef(null);
  const { meals } = useMeals();

  const today = new Date().toISOString().split('T')[0];

  const todayStats = useMemo(() => {
    const todayMeals = meals.filter((m) => m.date === today);
    return {
      calories: todayMeals.reduce((s, m) => s + m.totalCalories, 0),
      count: todayMeals.length,
      protein: todayMeals.reduce((s, m) => s + (m.foods?.reduce((sf, f) => sf + (f.protein || 0), 0) || 0), 0),
      carbs: todayMeals.reduce((s, m) => s + (m.foods?.reduce((sf, f) => sf + (f.carbs || 0), 0) || 0), 0),
      fat: todayMeals.reduce((s, m) => s + (m.foods?.reduce((sf, f) => sf + (f.fat || 0), 0) || 0), 0),
    };
  }, [meals, today]);

  const streakDays = useMemo(() => {
    const uniqueDates = [...new Set(meals.map((m) => m.date))].sort().reverse();
    if (uniqueDates.length === 0) return 0;
    let streak = 1;
    for (let i = 1; i < uniqueDates.length; i++) {
      const diff = (new Date(uniqueDates[i - 1]) - new Date(uniqueDates[i])) / (1000 * 60 * 60 * 24);
      if (Math.abs(diff - 1) < 0.5) streak++;
      else break;
    }
    return streak;
  }, [meals]);

  React.useEffect(() => {
    const config = getApiConfig();
    setUseAi(!!config?.apiKey);
  }, []);

  const handleFileSelect = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => {
      setSelectedImage(ev.target.result);
      startAnalysis(ev.target.result, null);
    };
    reader.readAsDataURL(file);
  };

  const handleSampleClick = (item) => {
    setSelectedImage(item.src);
    startAnalysis(item.src, item.result);
  };

  const startAnalysis = async (image, foodResult) => {
    setAnalyzeError('');
    setIsAnalyzing(true);

    const config = getApiConfig();
    const shouldUseAi = config?.apiKey && !foodResult;

    if (shouldUseAi) {
      try {
        let imageData = image;
        if (!image.startsWith('data:')) {
          const resp = await fetch(image);
          const blob = await resp.blob();
          imageData = await new Promise((resolve) => {
            const reader = new FileReader();
            reader.onloadend = () => resolve(reader.result);
            reader.readAsDataURL(blob);
          });
        }
        const aiResult = await recognizeFood(imageData, config);
        setIsAnalyzing(false);
        setSelectedImage(null);
        onScanComplete({
          ...aiResult,
          image,
          date: today,
          time: new Date().toLocaleTimeString('zh-CN', { hour: '2-digit', minute: '2-digit' }),
          mealType: getMealType(),
          mood: '',
        });
      } catch (err) {
        setIsAnalyzing(false);
        setSelectedImage(null);
        setAnalyzeError(`AI 识别失败: ${err.message}`);
      }
    } else {
      // Demo mode: no API key configured
      const isDemoMode = !foodResult;
      setTimeout(() => {
        const result = foodResult || RANDOM_FOODS[Math.floor(Math.random() * RANDOM_FOODS.length)];
        setIsAnalyzing(false);
        setSelectedImage(null);
        onScanComplete({
          ...result,
          image,
          date: today,
          time: new Date().toLocaleTimeString('zh-CN', { hour: '2-digit', minute: '2-digit' }),
          mealType: getMealType(),
          mood: '',
          isDemoMode,
        });
      }, 2500);
    }
  };

  const getMealType = () => {
    const hour = new Date().getHours();
    if (hour < 10) return '早餐';
    if (hour < 14) return '午餐';
    if (hour < 17) return '下午茶';
    return '晚餐';
  };

  return (
    <div className="h-full flex flex-col bg-brand-bg">
      <div className="shrink-0 bg-white px-5 pt-6 pb-3">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-xl font-bold text-brand-ink">每食每刻</h1>
            <p className="text-xs text-brand-muted mt-0.5">{new Date().toLocaleDateString('zh-CN', { month: 'long', day: 'numeric', weekday: 'long' })}</p>
          </div>
          <div className="w-10 h-10 rounded-full bg-brand-bg3 flex items-center justify-center">
            <Utensils size={18} className="text-brand-accent" />
          </div>
        </div>
        <div className="flex items-center gap-2 mt-2">
          <button
            onClick={onOpenSettings}
            className="flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[10px] font-medium transition-colors"
            style={{
              background: useAi ? 'rgba(26,171,138,0.1)' : 'rgba(138,117,104,0.1)',
              color: useAi ? '#1aab8a' : '#8a7568',
            }}
          >
            <Settings size={10} />
            {useAi ? 'AI 已启用' : 'AI 未配置'}
          </button>
          {useAi && <span className="text-[10px] text-brand-accent2">拍照可真实识别</span>}
        </div>
      </div>

      <AnimatePresence mode="wait">
        {isAnalyzing ? (
          <motion.div key="analyzing" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="flex-1 flex flex-col items-center justify-center px-6">
            <div className="relative w-64 h-64 rounded-2xl overflow-hidden mb-6">
              <img src={selectedImage} alt="analyzing" className="w-full h-full object-cover" />
              <div className="absolute inset-0 bg-brand-ink/40" />
              <div className="absolute inset-x-0 h-0.5 bg-brand-accent shadow-[0_0_10px_rgba(232,93,38,0.8)] scan-line" />
              <div className="absolute inset-0 flex items-center justify-center">
                <div className="bg-white/90 backdrop-blur rounded-xl px-4 py-2 flex items-center gap-2">
                  <Loader2 size={16} className="text-brand-accent animate-spin" />
                  <span className="text-sm font-medium text-brand-ink">AI 识别中...</span>
                </div>
              </div>
            </div>
            <p className="text-sm text-brand-muted text-center">正在分析食物种类、估算分量与营养...</p>
          </motion.div>
        ) : (
          <motion.div key="camera" initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="flex-1 flex flex-col px-5 py-4 overflow-y-auto">
            <div onClick={() => fileInputRef.current?.click()} className="bg-white rounded-2xl border-2 border-dashed border-brand-rule p-8 flex flex-col items-center justify-center gap-3 cursor-pointer hover:border-brand-accent transition-colors active:scale-[0.98]">
              <div className="w-16 h-16 rounded-full bg-brand-bg3 flex items-center justify-center">
                <Camera size={28} className="text-brand-accent" />
              </div>
              <div className="text-center">
                <p className="text-base font-semibold text-brand-ink">拍一张饭菜照片</p>
                <p className="text-xs text-brand-muted mt-1">AI 自动识别食物与营养</p>
              </div>
            </div>
            <button onClick={() => fileInputRef.current?.click()} className="mt-3 flex items-center justify-center gap-2 py-3 rounded-xl bg-brand-accent/10 text-brand-accent text-sm font-medium hover:bg-brand-accent/20 transition-colors">
              <ImagePlus size={16} />
              从相册选择
            </button>
            <input ref={fileInputRef} type="file" accept="image/*" onChange={handleFileSelect} className="hidden" />
            <div className="mt-4">
              <h3 className="text-sm font-semibold text-brand-ink mb-2">快速体验</h3>
              <div className="grid grid-cols-4 gap-2">
                {SAMPLE_IMAGES.map((img, i) => (
                  <button key={i} onClick={() => handleSampleClick(img)} className="relative rounded-xl overflow-hidden aspect-square bg-white active:scale-95 transition-transform">
                    <img src={img.src} alt={img.label} className="w-full h-full object-cover" loading="lazy"
                      onError={(e) => { e.target.style.display = 'none'; e.target.nextSibling.style.display = 'flex'; }}
                    />
                    <div className="absolute inset-0 items-center justify-center bg-brand-bg2 text-brand-muted text-[10px] hidden">{img.label}</div>
                    <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/60 to-transparent px-1 py-0.5">
                      <span className="text-[9px] text-white font-medium leading-tight block truncate">{img.label}</span>
                    </div>
                  </button>
                ))}
              </div>
            </div>
            <div className="mt-6">
              <h3 className="text-sm font-semibold text-brand-ink mb-3">今日概览</h3>
              {/* Calorie progress card */}
              <div className="bg-white rounded-2xl p-4 mb-3">
                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center gap-1.5">
                    <Flame size={14} className="text-brand-accent" />
                    <span className="text-sm font-semibold text-brand-ink">今日热量</span>
                  </div>
                  <span className="text-xs text-brand-muted">{Math.min(todayStats.calories, DAILY_GOAL)} / {DAILY_GOAL} kcal</span>
                </div>
                <div className="w-full h-3 bg-brand-bg2 rounded-full overflow-hidden">
                  <motion.div
                    initial={{ width: 0 }}
                    animate={{ width: `${Math.min(100, (todayStats.calories / DAILY_GOAL) * 100)}%` }}
                    transition={{ duration: 0.8, ease: 'easeOut' }}
                    className={`h-full rounded-full ${todayStats.calories > DAILY_GOAL ? 'bg-gradient-to-r from-brand-accent to-red-400' : 'bg-gradient-to-r from-brand-accent3 to-brand-accent'}`}
                  />
                </div>
                <p className="text-[10px] text-brand-muted mt-1.5">
                  {todayStats.calories > DAILY_GOAL ? '今日热量已超标，注意控制哦~' : todayStats.calories > 0 ? `还差 ${DAILY_GOAL - todayStats.calories} kcal 达到目标` : '快拍一张今天的饭菜开始记录吧~'}
                </p>
              </div>
              {/* Nutrient mini cards */}
              <div className="grid grid-cols-3 gap-2 mb-3">
                <div className="bg-white rounded-xl p-2.5 text-center">
                  <Beef size={14} className="mx-auto text-brand-accent2 mb-1" />
                  <p className="text-sm font-bold text-brand-ink">{Math.round(todayStats.protein)}<span className="text-[9px] font-normal text-brand-muted">g</span></p>
                  <p className="text-[9px] text-brand-muted">蛋白质</p>
                </div>
                <div className="bg-white rounded-xl p-2.5 text-center">
                  <Wheat size={14} className="mx-auto text-brand-accent3 mb-1" />
                  <p className="text-sm font-bold text-brand-ink">{Math.round(todayStats.carbs)}<span className="text-[9px] font-normal text-brand-muted">g</span></p>
                  <p className="text-[9px] text-brand-muted">碳水</p>
                </div>
                <div className="bg-white rounded-xl p-2.5 text-center">
                  <Droplets size={14} className="mx-auto text-brand-accent mb-1" />
                  <p className="text-sm font-bold text-brand-ink">{Math.round(todayStats.fat)}<span className="text-[9px] font-normal text-brand-muted">g</span></p>
                  <p className="text-[9px] text-brand-muted">脂肪</p>
                </div>
              </div>
              {/* Streak badge */}
              <div className="flex items-center gap-2 bg-white rounded-xl px-3 py-2">
                <span className="text-lg">🔥</span>
                <span className="text-xs text-brand-ink">已连续打卡 <span className="font-bold text-brand-accent">{streakDays}</span> 天，已记录 <span className="font-bold text-brand-ink">{todayStats.count}</span> 餐</span>
              </div>
            </div>
            {analyzeError && (
              <div className="mt-3 bg-red-50 border border-red-200 rounded-xl p-3 text-xs text-red-600">{analyzeError}</div>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
