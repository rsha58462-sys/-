import React, { useState, useRef, useEffect } from 'react';
import { Language } from '../../types';
import { translations } from '../../lib/i18n';
import {
  Sparkles,
  Send,
  Image as ImageIcon,
  Languages,
  FileText,
  Share2,
  Wand2,
  Copy,
  Check,
  Bot,
  RefreshCw,
  Zap,
} from 'lucide-react';

interface YogelPlusViewProps {
  language: Language;
}

interface ChatMessage {
  id: string;
  sender: 'user' | 'ai';
  text: string;
  imageUrl?: string;
  timestamp: string;
}

export const YogelPlusView: React.FC<YogelPlusViewProps> = ({ language }) => {
  const t = translations[language];
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: 'm_welcome',
      sender: 'ai',
      text: 'مرحباً! أنا مساعدك العقل المدبر الاصطناعي (Yogel Plus). كيف يمكنني مساعدتك اليوم؟ يمكنك أن تطلب مني توليد صورة عالية الجودة، أو كتابة منشور لمنصة TikTok أو Instagram، أو ترجمة وتلخيص نصوصك!',
      timestamp: 'الآن',
    },
  ]);
  const [inputText, setInputText] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [activeMode, setActiveMode] = useState<'chat' | 'image' | 'post'>('chat');

  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isLoading]);

  const handleSendPrompt = async (promptOverride?: string, modeOverride?: 'chat' | 'image' | 'post') => {
    const promptToUse = promptOverride || inputText;
    if (!promptToUse.trim()) return;

    const currentMode = modeOverride || activeMode;

    const userMsg: ChatMessage = {
      id: `usr_${Date.now()}`,
      sender: 'user',
      text: promptToUse,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    };

    setMessages((prev) => [...prev, userMsg]);
    if (!promptOverride) setInputText('');
    setIsLoading(true);

    try {
      if (currentMode === 'image' || promptToUse.startsWith('انشئ صورة') || promptToUse.startsWith('Generate image')) {
        // Image Generation API Call
        const res = await fetch('/api/ai/image', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ prompt: promptToUse }),
        });
        const data = await res.json();

        const aiMsg: ChatMessage = {
          id: `ai_${Date.now()}`,
          sender: 'ai',
          text: `تم توليد الصورة بواسطة محرك Yogel Plus للذكاء الاصطناعي بناءً على وصفك: "${promptToUse}"`,
          imageUrl: data.imageUrl,
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        };
        setMessages((prev) => [...prev, aiMsg]);
      } else {
        // Chat / Post Generator API Call
        const systemInst = currentMode === 'post'
          ? 'أنت خبير تسويق رقمي وصانع محتوى محترف لمنصات TikTok و Instagram. صغ منشورات جذابة مع هاشتاجات وايموجيات ممتازة باللغة العربية.'
          : undefined;

        const res = await fetch('/api/ai/chat', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ prompt: promptToUse, systemInstruction: systemInst }),
        });
        const data = await res.json();

        const aiMsg: ChatMessage = {
          id: `ai_${Date.now()}`,
          sender: 'ai',
          text: data.text || 'تم استلام رد Yogel Plus.',
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        };
        setMessages((prev) => [...prev, aiMsg]);
      }
    } catch (err: any) {
      const errorMsg: ChatMessage = {
        id: `err_${Date.now()}`,
        sender: 'ai',
        text: 'عذراً، حدث خطأ أثناء التواصل مع سيرفر Yogel Plus. يرجى المحاولة مرة أخرى.',
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      };
      setMessages((prev) => [...prev, errorMsg]);
    } finally {
      setIsLoading(false);
    }
  };

  const copyToClipboard = (text: string, id: string) => {
    navigator.clipboard.writeText(text);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  const presetChips = [
    {
      label: '🎨 إنشاء صورة بالذكاء الاصطناعي',
      mode: 'image' as const,
      prompt: 'انشئ صورة سينمائية لمدينة مستقبليّة ذات نيون أزرق وبنفسجي بدقة 4K',
    },
    {
      label: '📱 كتابة منشور TikTok جذاب',
      mode: 'post' as const,
      prompt: 'اكتب نص منشور قصير وجذاب لمنصة TikTok عن أفضل طرق تنظيم الوقت مع هاشتاجات واسعة الانتشار',
    },
    {
      label: '📝 تلخيص النص والرسائل',
      mode: 'chat' as const,
      prompt: 'قم بتلخيص أهم فوائد استخدام التخزين السحابي المعزول بسعة 1 Terabyte لحماية البيانات',
    },
    {
      label: '🌐 ترجمة فورية إلى العربية',
      mode: 'chat' as const,
      prompt: 'ترجم العبارة التالية: "Yogel Messenger provides end-to-end security, live WebRTC calls, and 1TB cloud drive."',
    },
  ];

  return (
    <div className="w-full h-full flex flex-col bg-[#0D0D0D] text-white">
      {/* Top Banner Header */}
      <div className="p-4 bg-gradient-to-r from-[#121622] via-[#1A1A2E] to-[#0D0D0D] border-b border-indigo-900/40 flex items-center justify-between gap-3 shadow-xl">
        <div className="flex items-center gap-3">
          <div className="p-2.5 rounded-2xl bg-gradient-to-tr from-blue-600 via-indigo-600 to-purple-600 text-white shadow-lg shadow-indigo-950/60">
            <Sparkles className="w-6 h-6 text-yellow-300" />
          </div>
          <div>
            <h2 className="text-base font-black tracking-tight text-slate-100 flex items-center gap-2">
              {t.ai.title}
              <span className="px-2 py-0.5 rounded-full bg-indigo-900/80 border border-indigo-700/60 text-indigo-300 text-[10px] font-extrabold">
                Gemini Intelligence
              </span>
            </h2>
            <p className="text-xs text-slate-400">{t.ai.subtitle}</p>
          </div>
        </div>

        {/* Mode Selector Tabs */}
        <div className="flex items-center gap-1 bg-slate-900/90 p-1 rounded-xl border border-slate-800">
          <button
            onClick={() => setActiveMode('chat')}
            className={`px-3 py-1 rounded-lg text-xs font-bold transition-all ${
              activeMode === 'chat'
                ? 'bg-blue-600 text-white shadow-sm'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            محادثة
          </button>
          <button
            onClick={() => setActiveMode('image')}
            className={`px-3 py-1 rounded-lg text-xs font-bold transition-all ${
              activeMode === 'image'
                ? 'bg-gradient-to-r from-purple-600 to-indigo-600 text-white shadow-sm'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            توليد صور
          </button>
          <button
            onClick={() => setActiveMode('post')}
            className={`px-3 py-1 rounded-lg text-xs font-bold transition-all ${
              activeMode === 'post'
                ? 'bg-gradient-to-r from-blue-600 to-sky-600 text-white shadow-sm'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            صانع المنشورات
          </button>
        </div>
      </div>

      {/* Preset Action Chips */}
      <div className="px-4 py-2 bg-[#121622]/60 border-b border-slate-800/80 flex items-center gap-2 overflow-x-auto no-scrollbar">
        <span className="text-xs text-slate-400 font-bold flex-shrink-0">
          {t.ai.presetTasks}
        </span>
        {presetChips.map((chip, idx) => (
          <button
            key={idx}
            onClick={() => {
              setActiveMode(chip.mode);
              handleSendPrompt(chip.prompt, chip.mode);
            }}
            className="px-3 py-1.5 rounded-xl bg-slate-900 border border-slate-800 hover:border-indigo-500/60 text-slate-300 hover:text-white text-xs font-medium whitespace-nowrap transition-all shadow-sm active:scale-95 flex items-center gap-1.5"
          >
            <span>{chip.label}</span>
          </button>
        ))}
      </div>

      {/* Conversation Thread */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        {messages.map((msg) => {
          const isUser = msg.sender === 'user';

          return (
            <div
              key={msg.id}
              className={`flex items-start gap-3 ${
                isUser ? 'flex-row-reverse' : 'flex-row'
              }`}
            >
              {/* Avatar Icon */}
              <div
                className={`w-9 h-9 rounded-2xl flex items-center justify-center flex-shrink-0 shadow-md ${
                  isUser
                    ? 'bg-blue-600 text-white'
                    : 'bg-gradient-to-tr from-indigo-600 to-purple-600 text-white'
                }`}
              >
                {isUser ? <Wand2 className="w-5 h-5" /> : <Bot className="w-5 h-5" />}
              </div>

              {/* Message Card */}
              <div
                className={`max-w-[85%] rounded-3xl p-4 shadow-xl text-xs leading-relaxed space-y-2 relative border ${
                  isUser
                    ? 'bg-gradient-to-r from-blue-600 to-indigo-600 text-white border-blue-500/30'
                    : 'bg-[#151B2C] text-slate-100 border-indigo-900/40'
                }`}
              >
                <p className="whitespace-pre-line font-medium text-sm">{msg.text}</p>

                {/* AI Generated Image Display */}
                {msg.imageUrl && (
                  <div className="mt-3 overflow-hidden rounded-2xl border border-indigo-800/60 shadow-2xl relative group">
                    <img
                      src={msg.imageUrl}
                      alt="AI Generated"
                      className="w-full max-h-96 object-cover rounded-2xl"
                    />
                    <a
                      href={msg.imageUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="absolute bottom-3 right-3 px-3 py-1.5 rounded-xl bg-black/75 backdrop-blur-md text-white text-xs font-bold flex items-center gap-1.5 opacity-90 hover:opacity-100 transition-opacity"
                    >
                      <ImageIcon className="w-3.5 h-3.5" />
                      <span>عرض الصورة بالدقة الكاملة</span>
                    </a>
                  </div>
                )}

                {/* Footer Controls */}
                <div className="flex items-center justify-between text-[10px] text-slate-400 pt-1">
                  <span>{msg.timestamp}</span>
                  {!isUser && (
                    <button
                      onClick={() => copyToClipboard(msg.text, msg.id)}
                      className="flex items-center gap-1 text-indigo-400 hover:text-indigo-300 font-bold px-1 py-0.5 rounded hover:bg-indigo-950/50"
                    >
                      {copiedId === msg.id ? (
                        <>
                          <Check className="w-3 h-3 text-emerald-400" />
                          <span className="text-emerald-400">تم النسخ</span>
                        </>
                      ) : (
                        <>
                          <Copy className="w-3 h-3" />
                          <span>نسخ النص</span>
                        </>
                      )}
                    </button>
                  )}
                </div>
              </div>
            </div>
          );
        })}

        {/* Loading Spinner */}
        {isLoading && (
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-2xl bg-gradient-to-tr from-indigo-600 to-purple-600 flex items-center justify-center text-white">
              <Bot className="w-5 h-5 animate-pulse" />
            </div>
            <div className="p-3.5 rounded-2xl bg-[#151B2C] border border-indigo-900/40 text-xs text-indigo-300 flex items-center gap-2">
              <RefreshCw className="w-4 h-4 animate-spin text-sky-400" />
              <span>جاري المعالجة بواسطة العقل المدبر Yogel Plus...</span>
            </div>
          </div>
        )}

        <div ref={messagesEndRef} />
      </div>

      {/* Input Prompt Box */}
      <div className="p-4 bg-[#121622] border-t border-slate-800/80">
        <div className="relative flex items-center gap-2">
          <input
            type="text"
            value={inputText}
            onChange={(e) => setInputText(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && handleSendPrompt()}
            placeholder={
              activeMode === 'image'
                ? 'صف الصورة التي تريد من Yogel Plus إنشائها بدقة...'
                : activeMode === 'post'
                ? 'اكتب الموضوع لصياغة منشور رائع لـ TikTok / Instagram...'
                : t.ai.promptPlaceholder
            }
            className="w-full rounded-2xl bg-slate-900 border border-slate-800 px-4 py-3 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-indigo-500 transition-all pr-10"
          />

          <button
            onClick={() => handleSendPrompt()}
            disabled={!inputText.trim() || isLoading}
            className="px-5 py-3 rounded-2xl bg-gradient-to-r from-blue-600 via-indigo-600 to-purple-600 hover:from-blue-500 hover:to-purple-500 text-white font-bold text-xs flex items-center gap-2 shadow-lg shadow-indigo-950/50 disabled:opacity-40 transition-all active:scale-95"
          >
            <span>إرسال</span>
            <Send className="w-4 h-4 rotate-180" />
          </button>
        </div>
      </div>
    </div>
  );
};
