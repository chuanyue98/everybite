import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Camera, Sparkles, Share2, ChevronRight } from 'lucide-react';

const ONBOARDING_KEY = 'everybite_onboarded';

const STEPS = [
  {
    icon: Camera,
    color: 'text-brand-accent',
    bg: 'bg-brand-accent/10',
    title: '拍一拍，识别食物',
    desc: '对准饭菜拍一张照片，AI 自动识别食物种类、估算热量与营养素',
  },
  {
    icon: Sparkles,
    color: 'text-brand-accent2',
    bg: 'bg-brand-accent2/10',
    title: '看看你的饮食人格',
    desc: '记录越多，你的饮食画像越清晰。雷达图、趣味发现、成就徽章等你解锁',
  },
  {
    icon: Share2,
    color: 'text-brand-accent3',
    bg: 'bg-brand-accent3/10',
    title: '生成海报分享',
    desc: '每周自动生成精美饮食海报，一键分享到朋友圈，记录你的美食生活',
  },
];

export default function Onboarding({ onComplete }) {
  const [step, setStep] = useState(0);
  const [visible, setVisible] = useState(true);

  // Check if already onboarded
  useEffect(() => {
    if (localStorage.getItem(ONBOARDING_KEY)) {
      setVisible(false);
      onComplete();
    }
  }, []);

  const handleNext = () => {
    if (step < STEPS.length - 1) {
      setStep(step + 1);
    } else {
      handleSkip();
    }
  };

  const handleSkip = () => {
    localStorage.setItem(ONBOARDING_KEY, '1');
    setVisible(false);
    setTimeout(onComplete, 300);
  };

  if (!visible) return null;

  const current = STEPS[step];
  const Icon = current.icon;

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 z-[60] flex items-center justify-center bg-brand-bg px-8"
      >
        {/* Background decoration */}
        <div className="absolute inset-0 overflow-hidden pointer-events-none">
          <div className="absolute -top-20 -right-20 w-64 h-64 rounded-full bg-brand-accent/5" />
          <div className="absolute -bottom-20 -left-20 w-64 h-64 rounded-full bg-brand-accent2/5" />
        </div>

        <motion.div
          key={step}
          initial={{ opacity: 0, x: 30 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: -30 }}
          transition={{ duration: 0.25 }}
          className="relative flex flex-col items-center text-center max-w-xs"
        >
          {/* Step icon */}
          <motion.div
            initial={{ scale: 0.8 }}
            animate={{ scale: 1 }}
            transition={{ type: 'spring', damping: 15, stiffness: 200 }}
            className={`w-20 h-20 rounded-3xl ${current.bg} flex items-center justify-center mb-6`}
          >
            <Icon size={36} className={current.color} />
          </motion.div>

          {/* Step content */}
          <h2 className="text-xl font-bold text-brand-ink mb-2">{current.title}</h2>
          <p className="text-sm text-brand-muted leading-relaxed mb-8">{current.desc}</p>

          {/* Dots */}
          <div className="flex gap-2 mb-8">
            {STEPS.map((_, i) => (
              <div
                key={i}
                className={`h-1.5 rounded-full transition-all duration-300 ${
                  i === step ? 'w-6 bg-brand-accent' : i < step ? 'w-1.5 bg-brand-accent/40' : 'w-1.5 bg-brand-rule'
                }`}
              />
            ))}
          </div>

          {/* Actions */}
          <div className="w-full flex gap-3">
            <button
              onClick={handleSkip}
              className="flex-1 py-3 rounded-xl border border-brand-rule text-sm font-medium text-brand-muted hover:bg-white transition-colors"
            >
              跳过
            </button>
            <button
              onClick={handleNext}
              className="flex-1 py-3 rounded-xl bg-brand-accent text-white text-sm font-semibold hover:bg-brand-accent/90 transition-colors flex items-center justify-center gap-1"
            >
              {step === STEPS.length - 1 ? '开始使用' : '下一步'}
              {step < STEPS.length - 1 && <ChevronRight size={16} />}
            </button>
          </div>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
}
