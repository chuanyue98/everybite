import React, { useEffect, useRef, useState, useMemo } from 'react';
import { Map as MapIcon, Globe, Palette, TrendingUp } from 'lucide-react';
import { motion } from 'framer-motion';
import echarts from '../utils/echarts-setup';
import { useMeals } from '../context/MealContext.jsx';
import { computeFoodMap } from '../utils/analytics';

const NUTRIENTS = [
  { key: 'protein', label: '蛋白质', color: '#1aab8a' },
  { key: 'carbs', label: '碳水', color: '#f5a623' },
  { key: 'fat', label: '脂肪', color: '#e85d26' },
];

function TrendPill({ label, value, color }) {
  const isUp = value > 0;
  const isDown = value < 0;
  const arrow = isUp ? '↑' : isDown ? '↓' : '→';
  const text = value === 0 ? '稳定' : `${Math.abs(value)}%`;
  return (
    <div
      className="flex items-center gap-1 px-2 py-1 rounded-full text-[10px] font-medium"
      style={{ background: `${color}12`, color }}
    >
      <span>{label}</span>
      <span>{arrow}{text}</span>
    </div>
  );
}

export default function MapPage() {
  const trendRef = useRef(null);
  const [chartReady, setChartReady] = useState(false);
  const { meals } = useMeals();

  const { cuisines, colors, nutritionTrend } = useMemo(() => computeFoodMap(meals), [meals]);
  const hasWeekData = nutritionTrend.some((d) => d.protein > 0 || d.carbs > 0 || d.fat > 0);

  // Highlight state: 'all' | 'protein' | 'carbs' | 'fat'
  const [highlighted, setHighlighted] = useState('all');

  const chartInstance = useRef(null);

  // Compute week-over-week trend summary (this Mon~today vs last Mon~same weekday)
  const trendSummary = useMemo(() => {
    const now = new Date();
    const dayOfWeek = now.getDay() === 0 ? 6 : now.getDay() - 1; // 0=Mon
    const thisMonday = new Date(now);
    thisMonday.setDate(now.getDate() - dayOfWeek);
    const lastMonday = new Date(thisMonday);
    lastMonday.setDate(thisMonday.getDate() - 7);
    const lastSameDay = new Date(thisMonday);
    lastSameDay.setDate(thisMonday.getDate() - 1); // day before this Monday

    const fmt = (d) => d.toISOString().split('T')[0];
    const mealDate = (m) => {
      const d = new Date(m.createdAt || m.date);
      return d.toISOString().split('T')[0];
    };

    const thisMondayStr = fmt(thisMonday);
    const lastMondayStr = fmt(lastMonday);
    const lastSameDayStr = fmt(lastSameDay);

    const thisWeek = meals.filter((m) => mealDate(m) >= thisMondayStr);
    const lastWeek = meals.filter((m) => {
      const d = mealDate(m);
      return d >= lastMondayStr && d <= lastSameDayStr;
    });

    const getAvg = (ms, key) => {
      if (ms.length === 0) return 0;
      return ms.reduce((s, m) => s + m.foods.reduce((a, f) => a + (f[key] || 0), 0), 0) / ms.length;
    };

    const calcChange = (curr, prev) => {
      if (prev === 0) return curr > 0 ? 100 : 0;
      return Math.round(((curr - prev) / prev) * 100);
    };

    return {
      protein: calcChange(getAvg(thisWeek, 'protein'), getAvg(lastWeek, 'protein')),
      carbs: calcChange(getAvg(thisWeek, 'carbs'), getAvg(lastWeek, 'carbs')),
      fat: calcChange(getAvg(thisWeek, 'fat'), getAvg(lastWeek, 'fat')),
    };
  }, [meals]);

  const toggleHighlight = (key) => {
    setHighlighted((prev) => (prev === key ? 'all' : key));
  };

  useEffect(() => {
    if (!trendRef.current) return;
    const timer = setTimeout(() => {
      if (!trendRef.current) return;
      if (!chartInstance.current) {
        chartInstance.current = echarts.init(trendRef.current);
      }
      const chart = chartInstance.current;

      const isDimmed = (key) => highlighted !== 'all' && highlighted !== key;
      const lineWidth = (key) => isDimmed(key) ? 1 : 3;
      const lineOpacity = (key) => isDimmed(key) ? 0.12 : 1;

      const option = {
        animation: true,
        animationDuration: 600,
        grid: { top: 16, right: 16, bottom: 20, left: 8 },
        xAxis: {
          type: 'category',
          boundaryGap: false,
          data: nutritionTrend.map((d) => d.day),
          axisLine: { show: false },
          axisTick: { show: false },
          axisLabel: {
            color: '#b5a89e',
            fontSize: 10,
            interval: nutritionTrend.length > 5 ? 1 : 0,
          },
          splitLine: { show: false },
        },
        yAxis: {
          type: 'value',
          scale: true,
          axisLine: { show: false },
          axisTick: { show: false },
          axisLabel: { show: false },
          splitLine: {
            show: true,
            lineStyle: { color: '#f5f0eb', width: 0.5 },
          },
        },
        tooltip: {
          trigger: 'axis',
          backgroundColor: 'rgba(255,255,255,0.96)',
          borderColor: '#e8ddd2',
          borderWidth: 1,
          textStyle: { color: '#2d1f14', fontSize: 12 },
          padding: [8, 12],
          formatter: (params) => {
            const rows = params.map((p) =>
              `<div style="display:flex;align-items:center;gap:6px;margin:3px 0">
                <span style="width:6px;height:6px;border-radius:50%;background:${p.color}"></span>
                <span style="flex:1">${p.seriesName}</span>
                <span style="font-weight:600">${p.value}g</span>
              </div>`
            ).join('');
            return `<div style="font-weight:600;margin-bottom:4px;font-size:11px;color:#8a7568">${params[0].axisValue}</div>${rows}`;
          },
        },
        series: [
          {
            name: '蛋白质',
            type: 'line',
            smooth: 0.4,
            data: nutritionTrend.map((d) => d.protein),
            lineStyle: { color: '#1aab8a', width: lineWidth('protein'), opacity: lineOpacity('protein') },
            itemStyle: { color: '#1aab8a', opacity: lineOpacity('protein') },
            symbol: 'circle',
            symbolSize: 5,
            showSymbol: false,
            emphasis: {
              lineStyle: { width: 3, opacity: 1 },
              itemStyle: { opacity: 1 },
            },
          },
          {
            name: '碳水',
            type: 'line',
            smooth: 0.4,
            data: nutritionTrend.map((d) => d.carbs),
            lineStyle: { color: '#f5a623', width: lineWidth('carbs'), opacity: lineOpacity('carbs') },
            itemStyle: { color: '#f5a623', opacity: lineOpacity('carbs') },
            symbol: 'circle',
            symbolSize: 5,
            showSymbol: false,
            emphasis: {
              lineStyle: { width: 3, opacity: 1 },
              itemStyle: { opacity: 1 },
            },
          },
          {
            name: '脂肪',
            type: 'line',
            smooth: 0.4,
            data: nutritionTrend.map((d) => d.fat),
            lineStyle: { color: '#e85d26', width: lineWidth('fat'), opacity: lineOpacity('fat') },
            itemStyle: { color: '#e85d26', opacity: lineOpacity('fat') },
            symbol: 'circle',
            symbolSize: 5,
            showSymbol: false,
            emphasis: {
              lineStyle: { width: 3, opacity: 1 },
              itemStyle: { opacity: 1 },
            },
          },
        ],
      };
      chart.setOption(option, true);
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
  }, [nutritionTrend, highlighted]);

  const total = cuisines.reduce((s, c) => s + c.count, 0);

  return (
    <div className="h-full flex flex-col bg-brand-bg">
      <div className="shrink-0 bg-white px-5 pt-6 pb-3">
        <h1 className="text-xl font-bold text-brand-ink">饮食地图</h1>
        <p className="text-xs text-brand-muted mt-0.5">可视化你的美食旅程</p>
      </div>

      <div className="flex-1 overflow-y-auto">
        {/* Cuisine distribution */}
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="mx-4 mt-4 bg-white rounded-2xl p-4"
        >
          <div className="flex items-center gap-2 mb-3">
            <Globe size={16} className="text-brand-accent" />
            <h3 className="text-sm font-semibold text-brand-ink">菜系分布</h3>
          </div>
          <div className="space-y-2.5">
            {cuisines.map((c) => (
              <div key={c.name}>
                <div className="flex items-center justify-between mb-1">
                  <span className="text-xs text-brand-ink">{c.name}</span>
                  <span className="text-[10px] text-brand-muted">{c.count} 餐 · {Math.round((c.count / total) * 100)}%</span>
                </div>
                <div className="h-2 bg-brand-bg2 rounded-full overflow-hidden">
                  <motion.div
                    initial={{ width: 0 }}
                    animate={{ width: `${(c.count / total) * 100}%` }}
                    transition={{ duration: 0.8, ease: 'easeOut' }}
                    className="h-full rounded-full"
                    style={{ background: c.color }}
                  />
                </div>
              </div>
            ))}
          </div>
        </motion.div>

        {/* Color distribution */}
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="mx-4 mt-3 bg-white rounded-2xl p-4"
        >
          <div className="flex items-center gap-2 mb-3">
            <Palette size={16} className="text-brand-accent3" />
            <h3 className="text-sm font-semibold text-brand-ink">食物颜色彩虹</h3>
          </div>
          <div className="flex items-center gap-1 h-6 rounded-full overflow-hidden">
            {colors.map((c, i) => {
              const pct = c.count / colors.reduce((s, x) => s + x.count, 0);
              return (
                <motion.div
                  key={c.name}
                  initial={{ flex: 0 }}
                  animate={{ flex: pct }}
                  transition={{ duration: 0.8, delay: i * 0.1 }}
                  className="h-full"
                  style={{ background: c.color }}
                  title={`${c.name}: ${c.count}`}
                />
              );
            })}
          </div>
          <div className="flex flex-wrap gap-2 mt-3">
            {colors.map((c) => (
              <div key={c.name} className="flex items-center gap-1">
                <div className="w-2 h-2 rounded-full" style={{ background: c.color }} />
                <span className="text-[10px] text-brand-muted">{c.name}</span>
              </div>
            ))}
          </div>
        </motion.div>

        {/* Nutrition trend - redesigned */}
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="mx-4 mt-3 mb-4 bg-white rounded-2xl overflow-hidden"
        >
          {/* Header */}
          <div className="px-4 pt-4 pb-2">
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center gap-2">
                <TrendingUp size={16} className="text-brand-accent2" />
                <h3 className="text-sm font-semibold text-brand-ink">营养趋势</h3>
              </div>
              {hasWeekData && (
                <div className="flex flex-wrap gap-1.5 justify-end">
                  <TrendPill label="蛋白质" value={trendSummary.protein} color="#1aab8a" />
                  <TrendPill label="碳水" value={trendSummary.carbs} color="#f5a623" />
                  <TrendPill label="脂肪" value={trendSummary.fat} color="#e85d26" />
                </div>
              )}
            </div>

            {/* Custom legend */}
            {hasWeekData && (
              <div className="flex gap-4 mb-1">
                {NUTRIENTS.map((n) => {
                  const active = highlighted === 'all' || highlighted === n.key;
                  return (
                    <button
                      key={n.key}
                      onClick={() => toggleHighlight(n.key)}
                      className="flex items-center gap-1.5 transition-opacity"
                      style={{ opacity: active ? 1 : 0.35 }}
                    >
                      <span
                        className="w-2 h-2 rounded-full"
                        style={{ background: n.color }}
                      />
                      <span className="text-[11px] font-medium" style={{ color: n.color }}>
                        {n.label}
                      </span>
                    </button>
                  );
                })}
              </div>
            )}
          </div>

          {/* Chart area */}
          <div className="relative px-1">
            {!chartReady && <div className="w-full h-[220px] bg-brand-bg2 animate-pulse" />}
            <div ref={trendRef} className={`w-full h-[220px] ${chartReady ? '' : 'hidden'}`} />
            {chartReady && !hasWeekData && (
              <div className="absolute inset-0 flex flex-col items-center justify-center text-brand-muted">
                <p className="text-xs">本周暂无饮食数据</p>
                <p className="text-[10px] mt-0.5">去「记录」页添加几餐吧</p>
              </div>
            )}
          </div>
        </motion.div>
      </div>
    </div>
  );
}
