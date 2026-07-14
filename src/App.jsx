import React, { useState } from 'react';
import { Camera, Clock, User, Map as MapIcon, Sparkles, Settings } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import CameraPage from './pages/CameraPage';
import ResultPage from './pages/ResultPage';
import TimelinePage from './pages/TimelinePage';
import PersonalityPage from './pages/PersonalityPage';
import MapPage from './pages/MapPage';
import ProfilePage from './pages/ProfilePage';
import SettingsModal from './components/SettingsModal';
import Onboarding from './components/Onboarding';
import FloatingPet from './components/FloatingPet';
import { useMeals } from './context/MealContext.jsx';

const TABS = [
  { id: 'camera', label: '记录', icon: Camera },
  { id: 'timeline', label: '时间线', icon: Clock },
  { id: 'personality', label: '人格', icon: Sparkles },
  { id: 'map', label: '地图', icon: MapIcon },
  { id: 'profile', label: '我的', icon: User },
];

export default function App() {
  const [activeTab, setActiveTab] = useState('camera');
  const [showResultId, setShowResultId] = useState(null);
  const [showSettings, setShowSettings] = useState(false);
  const [onboarded, setOnboarded] = useState(() => !!localStorage.getItem('everybite_onboarded'));
  const { meals, addMeal } = useMeals();

  const handleScanComplete = (result) => {
    const newMeal = addMeal(result);
    setShowResultId(newMeal.id);
  };

  const handleBack = () => {
    setShowResultId(null);
  };

  const currentResult = showResultId ? meals.find((m) => m.id === showResultId) : null;

  const pageKey = showResultId ? 'result' : activeTab;

  const renderPage = () => {
    if (showResultId && currentResult) {
      return <ResultPage result={currentResult} onBack={handleBack} />;
    }
    switch (activeTab) {
      case 'camera': return <CameraPage onScanComplete={handleScanComplete} onOpenSettings={() => setShowSettings(true)} />;
      case 'timeline': return <TimelinePage onMealClick={(id) => setShowResultId(id)} />;
      case 'personality': return <PersonalityPage />;
      case 'map': return <MapPage />;
      case 'profile': return <ProfilePage onOpenSettings={() => setShowSettings(true)} />;
      default: return <CameraPage onScanComplete={handleScanComplete} onOpenSettings={() => setShowSettings(true)} />;
    }
  };

  return (
    <div className="mobile-container">
      {!onboarded && <Onboarding onComplete={() => setOnboarded(true)} />}
      <div className="page-content">
        <AnimatePresence mode="wait">
          <motion.div
            key={pageKey}
            initial={{ opacity: 0, x: 8 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -8 }}
            transition={{ duration: 0.18, ease: 'easeOut' }}
            className="h-full"
          >
            {renderPage()}
          </motion.div>
        </AnimatePresence>
      </div>
      {!showResultId && (
        <FloatingPet level={12} mood="happy" mealCount={meals.filter(m => m.date === new Date().toISOString().split('T')[0]).length} />
      )}
      {!showResultId && (
        <nav className="shrink-0 bg-white border-t border-brand-rule flex justify-around items-center py-2 pb-safe">
          {TABS.map((tab) => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`flex flex-col items-center gap-0.5 px-3 py-1 transition-colors ${
                  isActive ? 'text-brand-accent' : 'text-brand-muted'
                }`}
              >
                <Icon size={22} strokeWidth={isActive ? 2.5 : 2} />
                <span className={`text-[10px] font-medium ${isActive ? 'font-semibold' : ''}`}>{tab.label}</span>
              </button>
            );
          })}
        </nav>
      )}
      <SettingsModal isOpen={showSettings} onClose={() => setShowSettings(false)} />
    </div>
  );
}
