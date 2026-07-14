import React, { useEffect, useRef, useState, useMemo } from 'react';
import { Sparkles, TrendingUp, Award, Zap } from 'lucide-react';
import { motion } from 'framer-motion';
import echarts from '../utils/echarts-setup';
import { useMeals } from '../context/MealContext.jsx';
import { computeNutritionRadar, computePersonality, computeStats, computeFunFacts, computeAchievements } from '../utils/analytics';

export default function PersonalityPage() {
  const chartRef = useRef(null);
  const [chartReady, setChartReady] = useState(false);
  const { meals } = useMeals();

  const { radar } = useMemo(() => computeNutritionRadar(meals), [meals]);
  const personality = useMemo(() => computePersonality(meals), [meals]);
  const stats = useMemo(() => computeStats(meals), [meals]);
  const funFacts = useMemo(() => computeFunFacts(meals), [meals]);
  const achievements = useMemo(() => computeAchievements(meals), [meals]);

  const chartInstance = useRef(null);

  useEffect(() => {
    if (!chartRef.current) return;
    // Delay init to ensure container has size after tab switch
    const timer = setTimeout(() => {
      if (!chartRef.current) return;
      if (!chartInstance.current) {
        chartInstance.current = echarts.init(chartRef.current);
      }
      const chart = chartInstance.current;
      const option = {
        radar: {
          indicator: radar.map((item) => ({
            name: item.name,
            max: 100,
          })),
          radius: '65%',
          center: ['50%', '50%'],
          splitNumber: 4,
          axisName: {
            color: '#8a7568',
            fontSize: 11,
            fontWeight: 500,
          },
          splitLine: {
            lineStyle: { color: '#e8ddd2' },
          },
          splitArea: {
            areaStyle: {
              color: ['rgba(232,93,38,0.02)', 'rgba(232,93,38,0.04)', 'rgba(232,93,38,0.06)', 'rgba(232,93,38,0.08)'],
            },
          },
          axisLine: {
            lineStyle: { color: '#e8ddd2' },
          },
        },
        series: [
          {
            type: 'radar',
            data: [
              {
                value: radar.map((item) => item.value),
                name: '本周',
                areaStyle: {
                  color: 'rgba(232,93,38,0.2)',
                },
                lineStyle: {
                  color: '#e85d26',
                  width: 2,
                },
                itemStyle: {
                  color: '#e85d26',
                },
              },
            ],
          },
        ],
      };
      chart.setOption(option);
      chart.resize();
      setChartReady(true);
    }, 100);

    const resize = () => chartInstance.current?.resize();
    window.addEventListener('resize', resize);
    return () => {
      clearTimeout(timer);
      window.removeEventListener('resize', resize);
      chartInstance.current?.dispose();
      chartInstance.current = null;
    };
  }, [radar]);

  return (
    <div className="h-full flex flex-col bg-brand-bg">
      <div className="shrink-0 bg-white px-5 pt-6 pb-3">
        <h1 className="text-xl font-bold text-brand-ink">饮食人格</h1>
        <p className="text-xs text-brand-muted mt-0.5">本周你的饮食画像</p>
      </div>

      <div className="flex-1 overflow-y-auto">
        {/* Title Card */}
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="mx-4 mt-4 bg-white rounded-2xl p-5 text-center"
        >
          <div className="inline-flex items-center gap-1 bg-brand-accent/10 text-brand-accent px-3 py-1 rounded-full text-xs font-semibold mb-3">
            <Sparkles size={12} /> 本周人格
          </div>
          <h2 className="text-2xl font-bold text-brand-ink mb-1">{personality.title}</h2>
          <p className="text-sm text-brand-muted">{personality.subtitle}</p>
          <div className="flex flex-wrap justify-center gap-2 mt-3">
            {personality.tags.map((tag, i) => (
              <span key={i} className="text-xs bg-brand-bg3 text-brand-ink px-2.5 py-1 rounded-full font-medium">{tag}</span>
            ))}
          </div>
        </motion.div>

        {/* Radar Chart */}
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="mx-4 mt-3 bg-white rounded-2xl p-4"
        >
          <h3 className="text-sm font-semibold text-brand-ink mb-2">营养均衡雷达</h3>
          {!chartReady && <div className="w-full h-56 bg-brand-bg2 rounded-lg animate-pulse" />}
          <div ref={chartRef} className={`w-full h-56 ${chartReady ? '' : 'hidden'}`} />
        </motion.div>

        {/* Stats */}
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="mx-4 mt-3 bg-white rounded-2xl p-4"
        >
          <h3 className="text-sm font-semibold text-brand-ink mb-3">本周数据</h3>
          <div className="grid grid-cols-2 gap-3">
            <StatCard icon={<TrendingUp size={14} />} label="总餐数" value={stats.totalMeals} unit="餐" color="text-brand-accent" />
            <StatCard icon={<Zap size={14} />} label="总热量" value={stats.totalCalories.toLocaleString()} unit="kcal" color="text-brand-accent3" />
            <StatCard icon={<TrendingUp size={14} />} label="日均摄入" value={stats.avgDaily} unit="kcal" color="text-brand-accent2" />
            <StatCard icon={<Award size={14} />} label="连续打卡" value={stats.streakDays} unit="天" color="text-brand-accent" />
          </div>
        </motion.div>

        {/* Fun Facts */}
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          className="mx-4 mt-3 bg-white rounded-2xl p-4"
        >
          <h3 className="text-sm font-semibold text-brand-ink mb-3">趣味发现</h3>
          <div className="space-y-2">
            {funFacts.map((fact, i) => (
              <div key={i} className="flex items-start gap-2 text-xs text-brand-muted">
                <span className="text-brand-accent shrink-0">•</span>
                <span>{fact}</span>
              </div>
            ))}
          </div>
        </motion.div>

        {/* Achievements */}
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
          className="mx-4 mt-3 mb-4 bg-white rounded-2xl p-4"
        >
          <h3 className="text-sm font-semibold text-brand-ink mb-3">本周成就</h3>
          <div className="grid grid-cols-2 gap-3">
            {achievements.map((ach, i) => (
              <div key={i} className="bg-brand-bg2 rounded-xl p-3 text-center">
                <div className="text-2xl mb-1">{ach.icon}</div>
                <p className="text-xs font-semibold text-brand-ink">{ach.name}</p>
                <p className="text-[10px] text-brand-muted mt-0.5">{ach.desc}</p>
              </div>
            ))}
          </div>
        </motion.div>
      </div>
    </div>
  );
}

function StatCard({ icon, label, value, unit, color }) {
  return (
    <div className="bg-brand-bg rounded-xl p-3 flex items-center gap-3">
      <div className={`w-8 h-8 rounded-lg bg-white flex items-center justify-center ${color}`}>{icon}</div>
      <div>
        <p className={`text-base font-bold ${color}`}>{value} <span className="text-[10px] font-normal text-brand-muted">{unit}</span></p>
        <p className="text-[10px] text-brand-muted">{label}</p>
      </div>
    </div>
  );
}
