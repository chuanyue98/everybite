import React, { useMemo, useState } from 'react';
import { Clock, Flame, Heart, Trash2, X } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { useMeals } from '../context/MealContext.jsx';

export default function TimelinePage({ onMealClick }) {
  const { meals, removeMeal } = useMeals();
  const [confirmDelete, setConfirmDelete] = useState(null);

  const grouped = useMemo(() => {
    return meals.reduce((acc, meal) => {
      const date = meal.date || new Date(meal.createdAt).toISOString().split('T')[0];
      if (!acc[date]) acc[date] = [];
      acc[date].push(meal);
      return acc;
    }, {});
  }, [meals]);

  const dates = useMemo(() => {
    return Object.keys(grouped).sort((a, b) => new Date(b) - new Date(a));
  }, [grouped]);

  const handleDelete = (id) => {
    removeMeal(id);
    setConfirmDelete(null);
  };

  return (
    <div className="h-full flex flex-col bg-brand-bg">
      <div className="shrink-0 bg-white px-5 pt-6 pb-3">
        <h1 className="text-xl font-bold text-brand-ink">饮食时间线</h1>
        <p className="text-xs text-brand-muted mt-0.5">回顾你的每一餐</p>
      </div>

      <div className="flex-1 overflow-y-auto px-4 py-3">
        {dates.length === 0 && (
          <div className="flex flex-col items-center justify-center py-20 text-brand-muted">
            <p className="text-sm">还没有饮食记录</p>
            <p className="text-xs mt-1">去「记录」页拍一张美食照片吧</p>
          </div>
        )}
        {dates.map((date) => (
          <div key={date} className="mb-4">
            <div className="flex items-center gap-2 mb-2">
              <div className="w-1 h-4 bg-brand-accent rounded-full" />
              <span className="text-xs font-semibold text-brand-muted">
                {new Date(date).toLocaleDateString('zh-CN', { month: 'long', day: 'numeric', weekday: 'short' })}
              </span>
              <span className="text-[10px] text-brand-muted bg-brand-bg2 px-2 py-0.5 rounded-full">
                {grouped[date].length} 餐 · {grouped[date].reduce((s, m) => s + m.totalCalories, 0)} kcal
              </span>
            </div>
            <div className="space-y-3">
              {grouped[date].map((meal) => (
                <div key={meal.id} className="bg-white rounded-2xl overflow-hidden shadow-sm active:scale-[0.98] transition-transform cursor-pointer" onClick={() => onMealClick?.(meal.id)}>
                  <div className="flex">
                    <div className="relative w-28 h-28 shrink-0">
                      <img
                        src={meal.image}
                        alt={meal.mealType}
                        className="w-full h-full object-cover"
                        onError={(e) => {
                          e.target.style.display = 'none';
                          e.target.nextSibling.style.display = 'flex';
                        }}
                      />
                      <div className="absolute inset-0 items-center justify-center bg-brand-bg2 text-brand-muted text-2xl hidden">🍽️</div>
                    </div>
                    <div className="flex-1 p-3 min-w-0">
                      <div className="flex items-center justify-between mb-1">
                        <span className="text-xs font-semibold text-brand-accent">{meal.mealType}</span>
                        <div className="flex items-center gap-1.5">
                          <span className="text-[10px] text-brand-muted flex items-center gap-0.5">
                            <Clock size={10} /> {meal.time}
                          </span>
                          <button
                            onClick={(e) => { e.stopPropagation(); setConfirmDelete(meal.id); }}
                            className="p-0.5 rounded-md text-brand-muted/40 hover:text-red-400 hover:bg-red-50 transition-colors"
                          >
                            {confirmDelete === meal.id ? (
                              <X size={12} />
                            ) : (
                              <Trash2 size={12} />
                            )}
                          </button>
                        </div>
                      </div>
                      <div className="flex flex-wrap gap-1 mb-1.5">
                        {meal.foods.map((f, i) => (
                          <span key={i} className="text-[10px] bg-brand-bg2 text-brand-ink px-1.5 py-0.5 rounded-md">{f.name}</span>
                        ))}
                      </div>
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-bold text-brand-ink flex items-center gap-1">
                          <Flame size={12} className="text-brand-accent" /> {meal.totalCalories} kcal
                        </span>
                        <span className="text-lg">{meal.petReaction === 'happy' ? '😄' : meal.petReaction === 'excited' ? '🤩' : '🙂'}</span>
                      </div>
                      {meal.mood && (
                        <p className="text-[10px] text-brand-muted mt-1 flex items-center gap-0.5 truncate">
                          <Heart size={10} /> {meal.mood}
                        </p>
                      )}
                    </div>
                  </div>
                  {/* Delete confirmation */}
                  <AnimatePresence>
                    {confirmDelete === meal.id && (
                      <motion.div
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: 'auto', opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        className="overflow-hidden"
                      >
                        <div className="flex items-center justify-between px-4 py-2 bg-red-50 border-t border-red-100" onClick={(e) => e.stopPropagation()}>
                          <span className="text-xs text-red-600">确定删除这条记录？</span>
                          <div className="flex gap-2">
                            <button
                              onClick={(e) => { e.stopPropagation(); setConfirmDelete(null); }}
                              className="text-xs px-2.5 py-1 rounded-lg border border-brand-rule text-brand-muted"
                            >
                              取消
                            </button>
                            <button
                              onClick={(e) => { e.stopPropagation(); handleDelete(meal.id); }}
                              className="text-xs px-2.5 py-1 rounded-lg bg-red-500 text-white"
                            >
                              删除
                            </button>
                          </div>
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
