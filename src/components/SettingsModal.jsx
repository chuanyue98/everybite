import React, { useState, useEffect, useRef } from 'react';
import { X, Key, Globe, Cpu, Check, AlertCircle, Trash2, Loader2, ChevronDown, RefreshCw } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { getApiConfig, saveApiConfig } from '../utils/ai';

const PRESETS = [
  { label: 'OpenAI', baseUrl: 'https://api.openai.com', model: 'gpt-4o' },
  { label: 'DeepSeek', baseUrl: 'https://api.deepseek.com', model: 'deepseek-chat' },
  { label: '智谱 GLM-4V', baseUrl: 'https://open.bigmodel.cn/api/paas', model: 'glm-4v-flash' },
  { label: '硅基流动', baseUrl: 'https://api.siliconflow.cn', model: 'Qwen/Qwen2.5-VL-7B-Instruct' },
];

// Filter models: keep only vision-capable ones (contains "vl", "vision", "4o", "gemini", "qwen-vl" etc.)
function filterVisionModels(models) {
  const visionKeywords = ['vision', 'vl', '4o', 'gpt-4-turbo', 'glm-4v', 'qwen2-vl', 'qwen-vl', 'gemini', 'claude-3', 'deepseek-chat'];
  return models.filter((m) =>
    visionKeywords.some((kw) => m.id.toLowerCase().includes(kw))
  );
}

export default function SettingsModal({ isOpen, onClose }) {
  const [apiKey, setApiKey] = useState('');
  const [baseUrl, setBaseUrl] = useState('');
  const [model, setModel] = useState('');
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState('');
  const [models, setModels] = useState([]);
  const [loadingModels, setLoadingModels] = useState(false);
  const [showModelDropdown, setShowModelDropdown] = useState(false);
  const [fetchError, setFetchError] = useState('');
  const dropdownRef = useRef(null);

  useEffect(() => {
    if (isOpen) {
      const config = getApiConfig();
      if (config) {
        setApiKey(config.apiKey);
        setBaseUrl(config.baseUrl);
        setModel(config.model);
      }
      setSaved(false);
      setError('');
      setModels([]);
      setFetchError('');
    }
  }, [isOpen]);

  // Close dropdown on outside click
  useEffect(() => {
    if (!showModelDropdown) return;
    const handler = (e) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
        setShowModelDropdown(false);
      }
    };
    document.addEventListener('touchstart', handler);
    document.addEventListener('mousedown', handler);
    return () => {
      document.removeEventListener('touchstart', handler);
      document.removeEventListener('mousedown', handler);
    };
  }, [showModelDropdown]);

  const fetchModels = async () => {
    if (!apiKey.trim() || !baseUrl.trim()) {
      setError('请先填写 API Key 和 Base URL');
      return;
    }

    setLoadingModels(true);
    setFetchError('');
    setModels([]);

    try {
      const url = `${baseUrl.replace(/\/+$/, '')}/v1/models`;
      const resp = await fetch(url, {
        headers: { Authorization: `Bearer ${apiKey.trim()}` },
      });

      if (!resp.ok) {
        throw new Error(`请求失败 (${resp.status})`);
      }

      const data = await resp.json();
      let modelList = data.data || data.models || [];

      // Try to filter vision-capable models, fallback to all if none found
      let filtered = filterVisionModels(modelList);
      if (filtered.length === 0) {
        filtered = modelList.slice(0, 50); // Show top 50 if no vision model detected
      }

      // Sort alphabetically
      filtered.sort((a, b) => a.id.localeCompare(b.id));

      setModels(filtered.map((m) => m.id));
      if (filtered.length === 0) {
        setFetchError('未找到可用模型');
      }
    } catch (err) {
      setFetchError(`获取模型列表失败: ${err.message}`);
    } finally {
      setLoadingModels(false);
    }
  };

  const handleSave = () => {
    if (!apiKey.trim()) {
      saveApiConfig({ apiKey: '', baseUrl: '', model: '' });
      setSaved(true);
      setTimeout(() => { setSaved(false); onClose(); }, 800);
      return;
    }

    if (!baseUrl.trim() || !model.trim()) {
      setError('请填写 Base URL 和 Model');
      return;
    }

    saveApiConfig({ apiKey: apiKey.trim(), baseUrl: baseUrl.trim(), model: model.trim() });
    setSaved(true);
    setError('');
    setTimeout(() => setSaved(false), 2000);
  };

  const handleClear = () => {
    setApiKey('');
    setBaseUrl('');
    setModel('');
    setModels([]);
    setFetchError('');
    saveApiConfig({ apiKey: '', baseUrl: '', model: '' });
    setSaved(true);
    setError('');
    setTimeout(() => setSaved(false), 2000);
  };

  const handlePreset = (preset) => {
    setBaseUrl(preset.baseUrl);
    setModel(preset.model);
    setModels([]);
    setFetchError('');
    setError('');
  };

  if (!isOpen) return null;

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 z-50 flex items-end justify-center bg-black/40"
        onClick={onClose}
      >
        <motion.div
          initial={{ y: '100%' }}
          animate={{ y: 0 }}
          exit={{ y: '100%' }}
          transition={{ type: 'spring', damping: 30, stiffness: 300 }}
          onClick={(e) => e.stopPropagation()}
          className="w-full max-w-[430px] bg-white rounded-t-3xl p-5 pb-8 max-h-[85vh] overflow-y-auto"
        >
          <div className="w-10 h-1 bg-brand-rule rounded-full mx-auto mb-4" />

          <div className="flex items-center justify-between mb-5">
            <h2 className="text-lg font-bold text-brand-ink">AI 设置</h2>
            <button onClick={onClose} className="p-1.5 rounded-full hover:bg-brand-bg2 transition-colors">
              <X size={18} className="text-brand-muted" />
            </button>
          </div>

          {/* API Key */}
          <div className="mb-4">
            <label className="flex items-center gap-1.5 text-sm font-semibold text-brand-ink mb-1.5">
              <Key size={14} className="text-brand-accent" />
              API Key
            </label>
            <input
              type="password"
              value={apiKey}
              onChange={(e) => { setApiKey(e.target.value); setModels([]); setFetchError(''); }}
              placeholder="sk-... 或你的 API Key"
              className="w-full px-3 py-2.5 rounded-xl bg-brand-bg border border-brand-rule text-sm text-brand-ink placeholder:text-brand-muted/60 focus:outline-none focus:border-brand-accent transition-colors"
            />
          </div>

          {/* Quick presets */}
          <div className="mb-4">
            <label className="text-sm font-semibold text-brand-ink mb-1.5 block">快速选择平台</label>
            <div className="flex flex-wrap gap-2">
              {PRESETS.map((preset) => (
                <button
                  key={preset.label}
                  onClick={() => handlePreset(preset)}
                  className={`px-3 py-1.5 rounded-lg border text-xs font-medium transition-colors ${
                    baseUrl === preset.baseUrl
                      ? 'border-brand-accent bg-brand-accent/10 text-brand-accent'
                      : 'border-brand-rule text-brand-ink hover:border-brand-accent hover:bg-brand-accent/5'
                  }`}
                >
                  {preset.label}
                </button>
              ))}
            </div>
          </div>

          {/* Base URL */}
          <div className="mb-4">
            <label className="flex items-center gap-1.5 text-sm font-semibold text-brand-ink mb-1.5">
              <Globe size={14} className="text-brand-accent2" />
              Base URL
            </label>
            <input
              type="text"
              value={baseUrl}
              onChange={(e) => { setBaseUrl(e.target.value); setModels([]); setFetchError(''); }}
              placeholder="https://api.openai.com"
              className="w-full px-3 py-2.5 rounded-xl bg-brand-bg border border-brand-rule text-sm text-brand-ink placeholder:text-brand-muted/60 focus:outline-none focus:border-brand-accent transition-colors"
            />
          </div>

          {/* Model selector */}
          <div className="mb-5">
            <div className="flex items-center justify-between mb-1.5">
              <label className="flex items-center gap-1.5 text-sm font-semibold text-brand-ink">
                <Cpu size={14} className="text-brand-accent3" />
                Model
              </label>
              {(apiKey.trim() && baseUrl.trim()) && (
                <button
                  onClick={fetchModels}
                  disabled={loadingModels}
                  className="flex items-center gap-1 text-[10px] text-brand-accent bg-brand-accent/10 px-2 py-1 rounded-full hover:bg-brand-accent/20 transition-colors disabled:opacity-50"
                >
                  <RefreshCw size={10} className={loadingModels ? 'animate-spin' : ''} />
                  获取模型列表
                </button>
              )}
            </div>

            {/* Model input + dropdown */}
            <div className="relative" ref={dropdownRef}>
              <input
                type="text"
                value={model}
                onChange={(e) => setModel(e.target.value)}
                onFocus={() => models.length > 0 && setShowModelDropdown(true)}
                placeholder="gpt-4o"
                className="w-full px-3 py-2.5 rounded-xl bg-brand-bg border border-brand-rule text-sm text-brand-ink placeholder:text-brand-muted/60 focus:outline-none focus:border-brand-accent transition-colors pr-8"
              />
              {models.length > 0 && (
                <button
                  onClick={() => setShowModelDropdown(!showModelDropdown)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-brand-muted"
                >
                  <ChevronDown size={14} />
                </button>
              )}

              {/* Dropdown */}
              <AnimatePresence>
                {showModelDropdown && models.length > 0 && (
                  <motion.div
                    initial={{ opacity: 0, y: -4 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -4 }}
                    className="absolute inset-x-0 top-full mt-1 bg-white border border-brand-rule rounded-xl shadow-lg z-10 max-h-40 overflow-y-auto"
                  >
                    {models.map((m) => (
                      <button
                        key={m}
                        onClick={() => { setModel(m); setShowModelDropdown(false); }}
                        className={`w-full text-left px-3 py-2 text-xs hover:bg-brand-accent/5 transition-colors ${
                          model === m ? 'text-brand-accent bg-brand-accent/10 font-semibold' : 'text-brand-ink'
                        }`}
                      >
                        {m}
                      </button>
                    ))}
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            {loadingModels && (
              <p className="text-[10px] text-brand-muted mt-1 flex items-center gap-1">
                <Loader2 size={10} className="animate-spin" /> 正在获取模型列表...
              </p>
            )}
            {fetchError && (
              <p className="text-[10px] text-red-400 mt-1">{fetchError}</p>
            )}
            {models.length > 0 && !showModelDropdown && (
              <p className="text-[10px] text-brand-accent2 mt-1">已获取 {models.length} 个模型，点击输入框选择</p>
            )}
          </div>

          {/* Status */}
          <div className="flex items-center gap-2 mb-4 px-1">
            {apiKey.trim() ? (
              <div className="flex items-center gap-1.5 text-xs text-brand-accent2">
                <Check size={14} />
                <span>API Key 已配置，拍照将使用 AI 真实识别</span>
              </div>
            ) : (
              <div className="flex items-center gap-1.5 text-xs text-brand-muted">
                <AlertCircle size={14} />
                <span>未配置 API Key，使用模拟识别数据</span>
              </div>
            )}
          </div>

          {error && (
            <p className="text-xs text-red-500 mb-3">{error}</p>
          )}

          {/* Actions */}
          <div className="flex gap-3">
            {apiKey && (
              <button
                onClick={handleClear}
                className="flex-1 py-2.5 rounded-xl border border-brand-rule text-sm font-medium text-brand-muted hover:bg-brand-bg transition-colors flex items-center justify-center gap-1.5"
              >
                <Trash2 size={14} /> 清除
              </button>
            )}
            <button
              onClick={handleSave}
              className={`flex-1 py-2.5 rounded-xl text-sm font-semibold text-white transition-colors flex items-center justify-center gap-1.5 ${
                saved ? 'bg-brand-accent2' : 'bg-brand-accent hover:bg-brand-accent/90'
              }`}
            >
              {saved ? <><Check size={14} /> 已保存</> : '保存'}
            </button>
          </div>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
}
