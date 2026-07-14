import React, { useRef, useState, useMemo, useCallback } from 'react';
import { User, Share2, Download, Award, Flame, Star, Gift, Edit2, Check, Settings, Database, Trash2, Heart } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import html2canvas from 'html2canvas';
import { useMeals } from '../context/MealContext.jsx';
import { computeStats, computePetData, computePersonality, computeFunFacts, computeAchievements, getWeekRange } from '../utils/analytics';
import { getStoredMeals } from '../utils/storage';

const NICKNAME_KEY = 'everybite_nickname';

const PET_MESSAGES = [
  '汪！今天也要好好吃饭哦~',
  '本汪闻到你今天吃了好吃的！',
  '记得多吃蔬菜，不要挑食呀',
  '你今天的蛋白质摄入很棒！',
  '饭团想吃的和你一样诶~',
  '今天的你也很棒！连续打卡中！',
  '不要太晚吃饭哦，对胃不好~',
  '本汪给你今天的饮食打 95 分！',
  '碳水虽好，可不要贪多哦~',
  '你是我见过最会吃的人类！',
];

export default function ProfilePage({ onOpenSettings }) {
  const { meals, removeMeal } = useMeals();
  const posterRef = useRef(null);
  const [nickname, setNickname] = useState(() => localStorage.getItem(NICKNAME_KEY) || '美食探险家');
  const [editingNickname, setEditingNickname] = useState(false);
  const [tempNickname, setTempNickname] = useState('');
  const [showPoster, setShowPoster] = useState(false);
  const [downloading, setDownloading] = useState(false);
  const [petMessage, setPetMessage] = useState('');
  const [petAnimating, setPetAnimating] = useState(false);
  const [showDataMenu, setShowDataMenu] = useState(false);

  const stats = useMemo(() => computeStats(meals), [meals]);
  const pet = useMemo(() => computePetData(meals), [meals]);
  const personality = useMemo(() => computePersonality(meals), [meals]);
  const funFacts = useMemo(() => computeFunFacts(meals), [meals]);
  const achievements = useMemo(() => computeAchievements(meals), [meals]);

  const handlePetClick = useCallback(() => {
    const msg = PET_MESSAGES[Math.floor(Math.random() * PET_MESSAGES.length)];
    setPetMessage(msg);
    setPetAnimating(true);
    setTimeout(() => setPetAnimating(false), 600);
    setTimeout(() => setPetMessage(''), 3000);
  }, []);

  const handleExportData = useCallback(() => {
    const data = {
      exportDate: new Date().toISOString(),
      nickname,
      meals: getStoredMeals(),
    };
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `everybite-data-${new Date().toISOString().split('T')[0]}.json`;
    link.click();
    URL.revokeObjectURL(url);
    setShowDataMenu(false);
  }, [nickname]);

  const handleClearData = useCallback(() => {
    if (confirm('确定要清除所有饮食记录吗？此操作不可撤销。')) {
      localStorage.removeItem('everybite_meals');
      window.location.reload();
    }
  }, []);

  const handleGeneratePoster = () => {
    setShowPoster(true);
  };

  const handleDownload = async () => {
    if (!posterRef.current) return;
    setDownloading(true);
    try {
      const canvas = await html2canvas(posterRef.current, {
        scale: 2,
        backgroundColor: null,
        useCORS: true,
      });
      const link = document.createElement('a');
      link.download = 'everybite-weekly-report.png';
      link.href = canvas.toDataURL('image/png');
      link.click();
    } catch (e) {
      console.error(e);
    }
    setDownloading(false);
  };

  const handleShare = async () => {
    if (!posterRef.current) return;
    try {
      const canvas = await html2canvas(posterRef.current, {
        scale: 2,
        backgroundColor: null,
        useCORS: true,
      });
      canvas.toBlob(async (blob) => {
        if (navigator.share && blob) {
          const file = new File([blob], 'everybite-report.png', { type: 'image/png' });
          await navigator.share({ files: [file], title: '我的本周饮食报告' });
        } else {
          handleDownload();
        }
      });
    } catch (e) {
      handleDownload();
    }
  };

  return (
    <div className="h-full flex flex-col bg-brand-bg">
      <AnimatePresence>
        {showPoster ? (
          <motion.div
            key="poster"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="h-full flex flex-col bg-brand-bg"
          >
            <div className="shrink-0 bg-white px-4 py-3 flex items-center justify-between border-b border-brand-rule">
              <button onClick={() => setShowPoster(false)} className="text-sm text-brand-muted">返回</button>
              <h2 className="text-base font-bold text-brand-ink">饮食海报</h2>
              <div className="flex items-center gap-2">
                <button
                  onClick={handleDownload}
                  disabled={downloading}
                  className="p-2 bg-brand-accent/10 rounded-lg text-brand-accent"
                >
                  <Download size={16} />
                </button>
                <button
                  onClick={handleShare}
                  className="p-2 bg-brand-accent/10 rounded-lg text-brand-accent"
                >
                  <Share2 size={16} />
                </button>
              </div>
            </div>

            <div className="flex-1 overflow-y-auto p-4 flex items-center justify-center">
              <div ref={posterRef} className="w-[340px] rounded-3xl overflow-hidden shadow-lg" style={{ background: 'linear-gradient(135deg, #1a1a2e 0%, #16213e 50%, #0f3460 100%)' }}>
                {/* Poster header */}
                <div className="p-6 text-center relative overflow-hidden">
                  <div className="absolute inset-0 opacity-10" style={{ backgroundImage: 'radial-gradient(circle at 20% 50%, #e85d26 0%, transparent 50%), radial-gradient(circle at 80% 50%, #1aab8a 0%, transparent 50%)' }} />
                  <div className="relative">
                    <p className="text-[10px] text-white/40 uppercase tracking-widest mb-1">EveryBite Weekly</p>
                    <h2 className="text-2xl font-bold text-white">{nickname} 的饮食周报</h2>
                    <p className="text-xs text-white/50 mt-1">{getWeekRange()}</p>
                    <div className="flex justify-center gap-1 mt-2">
                      {meals.slice(0, 5).map((m, i) => (
                        <div key={i} className="w-8 h-8 rounded-lg overflow-hidden bg-white/10 flex items-center justify-center text-sm">
                          {m.foods?.[0]?.name?.[0] || '🍽'}
                        </div>
                      ))}
                    </div>
                  </div>
                </div>

                {/* Poster body */}
                <div className="bg-white p-5">
                  {/* Personality */}
                  <div className="text-center mb-5">
                    <div className="inline-block bg-brand-accent/10 text-brand-accent text-xs font-semibold px-3 py-1 rounded-full mb-2">
                      本周人格
                    </div>
                    <h3 className="text-xl font-bold text-brand-ink">{personality.title}</h3>
                    <p className="text-xs text-brand-muted mt-1">{personality.subtitle}</p>
                    <div className="flex flex-wrap justify-center gap-1.5 mt-2">
                      {personality.tags.slice(0, 3).map((tag, i) => (
                        <span key={i} className="text-[10px] bg-brand-bg3 text-brand-ink px-2 py-0.5 rounded-full">{tag}</span>
                      ))}
                    </div>
                  </div>

                  {/* Stats grid */}
                  <div className="grid grid-cols-2 gap-3 mb-5">
                    <div className="bg-brand-bg rounded-xl p-3 text-center">
                      <p className="text-xl font-bold text-brand-accent">{stats.totalMeals}</p>
                      <p className="text-[10px] text-brand-muted">记录餐数</p>
                    </div>
                    <div className="bg-brand-bg rounded-xl p-3 text-center">
                      <p className="text-xl font-bold text-brand-accent3">{stats.totalCalories.toLocaleString()}</p>
                      <p className="text-[10px] text-brand-muted">总热量 (kcal)</p>
                    </div>
                    <div className="bg-brand-bg rounded-xl p-3 text-center">
                      <p className="text-xl font-bold text-brand-accent2">{stats.avgDaily}</p>
                      <p className="text-[10px] text-brand-muted">日均</p>
                    </div>
                    <div className="bg-brand-bg rounded-xl p-3 text-center">
                      <p className="text-xl font-bold text-brand-accent">{stats.streakDays}</p>
                      <p className="text-[10px] text-brand-muted">连续打卡</p>
                    </div>
                  </div>

                  {/* Achievements */}
                  <div className="mb-4">
                    <h4 className="text-xs font-semibold text-brand-ink mb-2">本周成就</h4>
                    <div className="flex flex-wrap gap-2">
                      {achievements.map((ach, i) => (
                        <div key={i} className="bg-brand-bg2 rounded-lg px-3 py-1.5 flex items-center gap-1">
                          <span className="text-sm">{ach.icon}</span>
                          <span className="text-[10px] text-brand-ink font-medium">{ach.name}</span>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Fun fact */}
                  <div className="bg-brand-bg3 rounded-xl p-3 mb-4">
                    <p className="text-xs text-brand-ink italic">"{funFacts[0]}"</p>
                  </div>

                  {/* Footer */}
                  <div className="border-t border-brand-rule pt-3 flex items-center justify-between">
                    <div className="flex items-center gap-1.5">
                      <span className="text-lg">🐶</span>
                      <span className="text-xs text-brand-muted">饭团评分: <span className="font-bold text-brand-accent">{pet.level * 10}</span></span>
                    </div>
                    <p className="text-[10px] text-brand-muted">每食每刻 EveryBite</p>
                  </div>
                </div>
              </div>
            </div>
          </motion.div>
        ) : (
          <motion.div
            key="main"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="h-full flex flex-col bg-brand-bg"
          >
            <div className="shrink-0 bg-white px-5 pt-6 pb-3 flex items-center justify-between">
              <div>
                <h1 className="text-xl font-bold text-brand-ink">我的</h1>
                <p className="text-xs text-brand-muted mt-0.5">个人中心与成就</p>
              </div>
              <button
                onClick={onOpenSettings}
                className="w-9 h-9 rounded-full bg-brand-bg2 flex items-center justify-center text-brand-muted hover:text-brand-accent transition-colors"
              >
                <Settings size={18} />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto">
              {/* Profile card */}
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className="mx-4 mt-4 bg-white rounded-2xl p-5"
              >
                <div className="flex items-center gap-4">
                  <div className="w-16 h-16 rounded-full bg-brand-accent/10 flex items-center justify-center text-3xl">
                    👤
                  </div>
                  <div className="flex-1 min-w-0">
                    {editingNickname ? (
                      <div className="flex items-center gap-2">
                        <input
                          type="text"
                          value={tempNickname}
                          onChange={(e) => setTempNickname(e.target.value)}
                          placeholder="输入昵称"
                          maxLength={12}
                          autoFocus
                          className="text-lg font-bold text-brand-ink bg-brand-bg rounded-lg px-2 py-1 outline-none focus:ring-1 focus:ring-brand-accent/30 w-full"
                          onKeyDown={(e) => {
                            if (e.key === 'Enter') {
                              const val = tempNickname.trim() || '美食探险家';
                              setNickname(val);
                              localStorage.setItem(NICKNAME_KEY, val);
                              setEditingNickname(false);
                            }
                          }}
                        />
                        <button
                          onClick={() => {
                            const val = tempNickname.trim() || '美食探险家';
                            setNickname(val);
                            localStorage.setItem(NICKNAME_KEY, val);
                            setEditingNickname(false);
                          }}
                          className="p-1.5 rounded-lg bg-brand-accent/10 text-brand-accent"
                        >
                          <Check size={14} />
                        </button>
                      </div>
                    ) : (
                      <div className="flex items-center gap-1.5">
                        <h2 className="text-lg font-bold text-brand-ink">{nickname}</h2>
                        <button
                          onClick={() => { setTempNickname(nickname); setEditingNickname(true); }}
                          className="p-1 rounded-md text-brand-muted/40 hover:text-brand-accent hover:bg-brand-accent/10 transition-colors"
                        >
                          <Edit2 size={12} />
                        </button>
                      </div>
                    )}
                    <p className="text-xs text-brand-muted">加入每食每刻第 {stats.streakDays} 天</p>
                  </div>
                </div>
                <div className="grid grid-cols-3 gap-3 mt-4">
                  <div className="text-center">
                    <p className="text-lg font-bold text-brand-accent">{stats.totalMeals}</p>
                    <p className="text-[10px] text-brand-muted">记录餐数</p>
                  </div>
                  <div className="text-center">
                    <p className="text-lg font-bold text-brand-accent2">{stats.streakDays}</p>
                    <p className="text-[10px] text-brand-muted">连续打卡</p>
                  </div>
                  <div className="text-center">
                    <p className="text-lg font-bold text-brand-accent3">{pet.level}</p>
                    <p className="text-[10px] text-brand-muted">宠物等级</p>
                  </div>
                </div>
              </motion.div>

              {/* Pet card — interactive */}
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.1 }}
                className="mx-4 mt-3 bg-white rounded-2xl p-4"
              >
                <div className="flex items-center gap-3">
                  <button
                    onClick={handlePetClick}
                    className={`w-14 h-14 rounded-full bg-brand-bg3 flex items-center justify-center text-3xl shrink-0 transition-transform active:scale-90 ${petAnimating ? 'pet-bounce' : 'hover:scale-105'}`}
                  >
                    🐶
                  </button>
                  <div className="flex-1 relative">
                    <div className="flex items-center gap-2">
                      <h3 className="text-base font-bold text-brand-ink">{pet.name}</h3>
                      <span className="text-[10px] bg-brand-accent/10 text-brand-accent px-1.5 py-0.5 rounded-full">Lv.{pet.level}</span>
                    </div>
                    <div className="w-full h-2 bg-brand-bg2 rounded-full mt-2 overflow-hidden">
                      <div className="h-full bg-brand-accent rounded-full" style={{ width: `${pet.exp}%` }} />
                    </div>
                    <p className="text-[10px] text-brand-muted mt-0.5">经验值 {pet.exp}/100</p>
                    {/* Pet speech bubble */}
                    <AnimatePresence>
                      {petMessage && (
                        <motion.div
                          initial={{ opacity: 0, y: 5, scale: 0.9 }}
                          animate={{ opacity: 1, y: 0, scale: 1 }}
                          exit={{ opacity: 0, scale: 0.9 }}
                          className="absolute -top-8 left-0 bg-brand-ink text-white text-[10px] px-3 py-1.5 rounded-xl whitespace-nowrap z-10"
                        >
                          {petMessage}
                          <div className="absolute -bottom-1 left-4 w-2 h-2 bg-brand-ink rotate-45" />
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-2 mt-3">
                  <div className="bg-brand-bg2 rounded-lg p-2 text-center">
                    <p className="text-xs text-brand-muted">总点评</p>
                    <p className="text-sm font-bold text-brand-ink">{pet.totalComments}</p>
                  </div>
                  <div className="bg-brand-bg2 rounded-lg p-2 text-center">
                    <p className="text-xs text-brand-muted">最爱食物</p>
                    <p className="text-sm font-bold text-brand-ink">{pet.favoriteFood}</p>
                  </div>
                </div>
                <p className="text-[10px] text-brand-muted/50 text-center mt-2">点击宠物和它互动~</p>
              </motion.div>

              {/* Weekly poster CTA */}
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.2 }}
                className="mx-4 mt-3 bg-white rounded-2xl p-4"
              >
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 rounded-xl bg-brand-accent/10 flex items-center justify-center">
                    <Share2 size={20} className="text-brand-accent" />
                  </div>
                  <div className="flex-1">
                    <h3 className="text-sm font-semibold text-brand-ink">生成本周饮食海报</h3>
                    <p className="text-[10px] text-brand-muted">生成精美海报，分享你的饮食故事</p>
                  </div>
                  <button
                    onClick={handleGeneratePoster}
                    className="bg-brand-accent text-white text-xs font-semibold px-4 py-2 rounded-xl hover:bg-brand-accent/90 transition-colors"
                  >
                    生成
                  </button>
                </div>
              </motion.div>

              {/* Data management */}
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.25 }}
                className="mx-4 mt-3 bg-white rounded-2xl p-4"
              >
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 rounded-xl bg-brand-accent2/10 flex items-center justify-center">
                    <Database size={20} className="text-brand-accent2" />
                  </div>
                  <div className="flex-1">
                    <h3 className="text-sm font-semibold text-brand-ink">数据管理</h3>
                    <p className="text-[10px] text-brand-muted">导出或清除饮食记录</p>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      onClick={handleExportData}
                      className="flex items-center gap-1 text-[10px] text-brand-accent2 bg-brand-accent2/10 px-2.5 py-1.5 rounded-xl hover:bg-brand-accent2/20 transition-colors"
                    >
                      <Download size={10} /> 导出
                    </button>
                    <button
                      onClick={handleClearData}
                      className="flex items-center gap-1 text-[10px] text-red-400 bg-red-50 px-2.5 py-1.5 rounded-xl hover:bg-red-100 transition-colors"
                    >
                      <Trash2 size={10} /> 清除
                    </button>
                  </div>
                </div>
              </motion.div>

              {/* Achievements list */}
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.3 }}
                className="mx-4 mt-3 mb-4 bg-white rounded-2xl p-4"
              >
                <h3 className="text-sm font-semibold text-brand-ink mb-3">我的成就</h3>
                <div className="space-y-3">
                  {achievements.map((ach, i) => (
                    <div key={i} className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-xl bg-brand-bg2 flex items-center justify-center text-lg shrink-0">
                        {ach.icon}
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-semibold text-brand-ink">{ach.name}</p>
                        <p className="text-[10px] text-brand-muted">{ach.desc}</p>
                      </div>
                      <Award size={16} className="text-brand-accent3 shrink-0" />
                    </div>
                  ))}
                </div>
              </motion.div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
