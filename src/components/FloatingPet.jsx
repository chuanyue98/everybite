import React, { useState, useCallback, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

const PET_MESSAGES = [
  '汪！今天也要好好吃饭哦~',
  '本汪闻到你今天吃了好吃的！',
  '记得多吃蔬菜，不要挑食呀~',
  '你今天的蛋白质摄入很棒！',
  '饭团想吃的和你一样诶~',
  '今天的你也很棒！连续打卡中！',
  '不要太晚吃饭哦，对胃不好~',
  '本汪给你今天的饮食打 95 分！',
  '碳水虽好，可不要贪多哦~',
  '你是我见过最会吃的人类！',
  '饿了...你什么时候拍下一餐呀？',
  '今天的营养均衡度不错嘛！',
];

const PET_EMOJIS = {
  happy: '🐶',
  excited: '🤩',
  neutral: '😐',
  sad: '🥺',
};

export default function FloatingPet({ level = 12, mood = 'happy', mealCount = 0 }) {
  const [showBubble, setShowBubble] = useState(false);
  const [message, setMessage] = useState('');
  const [bouncing, setBouncing] = useState(false);
  const [collapsed, setCollapsed] = useState(false);

  // Show greeting on first mount
  useEffect(() => {
    const timer = setTimeout(() => {
      setMessage(mealCount > 0 ? `今天已记录 ${mealCount} 餐，继续加油！` : '汪！我是饭团，快拍一张今天的饭吧~');
      setShowBubble(true);
      setBouncing(true);
      setTimeout(() => setBouncing(false), 600);
      setTimeout(() => setShowBubble(false), 4000);
    }, 1200);
    return () => clearTimeout(timer);
  }, []);

  const handleClick = useCallback(() => {
    const msg = PET_MESSAGES[Math.floor(Math.random() * PET_MESSAGES.length)];
    setMessage(msg);
    setShowBubble(true);
    setBouncing(true);
    setTimeout(() => setBouncing(false), 600);
    // Auto hide after 4 seconds
    clearTimeout(window.__petBubbleTimer);
    window.__petBubbleTimer = setTimeout(() => setShowBubble(false), 4000);
  }, []);

  if (collapsed) {
    return (
      <button
        onClick={() => setCollapsed(false)}
        className="fixed right-3 bottom-20 z-50 w-10 h-10 rounded-full bg-brand-accent/90 shadow-lg flex items-center justify-center text-lg active:scale-90 transition-transform"
        style={{ zIndex: 50 }}
      >
        🐶
      </button>
    );
  }

  return (
    <div className="fixed right-3 bottom-20 z-50 pointer-events-none" style={{ zIndex: 50 }}>
      {/* Speech bubble */}
      <AnimatePresence>
        {showBubble && (
          <motion.div
            initial={{ opacity: 0, y: 10, scale: 0.8 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, scale: 0.8 }}
            transition={{ type: 'spring', stiffness: 400, damping: 25 }}
            className="absolute bottom-16 right-0 bg-white rounded-2xl shadow-lg px-3 py-2 max-w-[180px] pointer-events-auto"
          >
            <p className="text-[11px] text-brand-ink leading-relaxed">{message}</p>
            {/* Tail */}
            <div className="absolute -bottom-1.5 right-4 w-3 h-3 bg-white rotate-45" />
            {/* Close button */}
            <button
              onClick={() => setShowBubble(false)}
              className="absolute -top-1.5 -right-1.5 w-4 h-4 rounded-full bg-brand-bg2 flex items-center justify-center text-[8px] text-brand-muted"
            >
              ✕
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Pet avatar */}
      <motion.div
        className="pointer-events-auto cursor-pointer"
        onClick={handleClick}
        whileTap={{ scale: 0.85 }}
      >
        <div className="relative">
          {/* Glow ring */}
          <div className="absolute inset-0 rounded-full bg-brand-accent/20 animate-ping" style={{ animationDuration: '3s' }} />

          {/* Main pet circle */}
          <div
            className={`relative w-12 h-12 rounded-full bg-gradient-to-br from-brand-accent/20 to-brand-accent3/20 border-2 border-brand-accent/30 flex items-center justify-center shadow-md ${bouncing ? 'pet-bounce' : ''}`}
          >
            <span className="text-2xl">{PET_EMOJIS[mood] || '🐶'}</span>

            {/* Level badge */}
            <div className="absolute -top-1 -right-1 bg-brand-accent text-white text-[8px] font-bold w-4 h-4 rounded-full flex items-center justify-center shadow-sm">
              {level}
            </div>
          </div>

          {/* "Tap me" hint — shows briefly on mount */}
          <AnimatePresence>
            {!showBubble && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="absolute -bottom-4 left-1/2 -translate-x-1/2 whitespace-nowrap"
              >
                <span className="text-[8px] text-brand-muted bg-brand-bg/80 px-1.5 py-0.5 rounded-full">点我</span>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </motion.div>
    </div>
  );
}
