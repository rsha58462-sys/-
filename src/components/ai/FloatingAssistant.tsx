import React, { useState } from 'react';
import { Sparkles, X, Send, Bot, RefreshCw, ChevronUp } from 'lucide-react';
import { Language } from '../../types';
import { translations } from '../../lib/i18n';

interface FloatingAssistantProps {
  language: Language;
}

export const FloatingAssistant: React.FC<FloatingAssistantProps> = ({
  language,
}) => {
  const t = translations[language];
  const [isOpen, setIsOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [response, setResponse] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  const handleQuickAsk = async () => {
    if (!query.trim()) return;
    setIsLoading(true);
    setResponse(null);

    try {
      const res = await fetch('/api/ai/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ prompt: query }),
      });
      const data = await res.json();
      setResponse(data.text || 'تم استلام الإجابة.');
    } catch {
      setResponse('مرحباً! يمكن لمساعد Yogel Plus الإجابة على جميع الاستفسارات فوراً.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="fixed bottom-20 right-4 sm:bottom-6 sm:right-6 z-40">
      {!isOpen ? (
        <button
          onClick={() => setIsOpen(true)}
          className="flex items-center gap-2 px-4 py-3 rounded-full bg-gradient-to-r from-blue-600 via-indigo-600 to-purple-600 hover:from-blue-500 hover:to-purple-500 text-white font-bold text-xs shadow-2xl shadow-indigo-950/80 border border-indigo-400/40 active:scale-95 transition-all group"
        >
          <Sparkles className="w-5 h-5 text-yellow-300 animate-spin-slow group-hover:scale-110" />
          <span className="hidden sm:inline">مساعد Yogel Plus المباشر</span>
        </button>
      ) : (
        <div className="w-80 sm:w-96 rounded-3xl bg-[#0F1422] border border-indigo-900/60 shadow-2xl p-4 text-white animate-fade-in space-y-3">
          {/* Top Bar */}
          <div className="flex items-center justify-between pb-2 border-b border-slate-800">
            <div className="flex items-center gap-2">
              <Bot className="w-5 h-5 text-indigo-400" />
              <h4 className="text-xs font-bold">{t.ai.floatingTitle}</h4>
            </div>
            <button
              onClick={() => setIsOpen(false)}
              className="p-1 rounded-full bg-slate-800 text-slate-400 hover:text-white"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {/* Quick Query Result */}
          {response && (
            <div className="p-3 rounded-2xl bg-indigo-950/60 border border-indigo-800/60 text-xs text-slate-200 max-h-40 overflow-y-auto leading-relaxed">
              <p className="font-bold text-indigo-300 mb-1">إجابة Yogel Plus:</p>
              <p className="whitespace-pre-line">{response}</p>
            </div>
          )}

          {isLoading && (
            <div className="flex items-center gap-2 p-3 rounded-2xl bg-slate-900 text-xs text-sky-400">
              <RefreshCw className="w-4 h-4 animate-spin" />
              <span>جاري المعالجة بواسطة Yogel Plus...</span>
            </div>
          )}

          {/* Input */}
          <div className="flex items-center gap-2">
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleQuickAsk()}
              placeholder="اكتب سؤالاً سريعاً لمساعد Yogel Plus..."
              className="flex-1 rounded-xl bg-slate-900 border border-slate-800 px-3 py-2 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-indigo-500"
            />
            <button
              onClick={handleQuickAsk}
              disabled={!query.trim() || isLoading}
              className="p-2 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 text-white disabled:opacity-40"
            >
              <Send className="w-4 h-4 rotate-180" />
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
