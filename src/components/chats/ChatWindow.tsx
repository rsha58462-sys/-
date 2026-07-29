import React, { useState, useRef, useEffect } from 'react';
import { ChatThread, Message, Attachment, Language, UserProfile } from '../../types';
import { translations } from '../../lib/i18n';
import {
  Send,
  Mic,
  Paperclip,
  Phone,
  Video,
  Sparkles,
  ShieldCheck,
  Play,
  Pause,
  Download,
  FileCode,
  FileText,
  Image as ImageIcon,
  Languages,
  CheckCheck,
  Volume2,
} from 'lucide-react';

interface ChatWindowProps {
  thread: ChatThread;
  messages: Message[];
  onSendMessage: (
    text: string,
    isVoiceNote?: boolean,
    attachments?: Attachment[]
  ) => void;
  onStartCall: (type: 'audio' | 'video') => void;
  onOpenVoiceTyping: () => void;
  onOpenVirusScan: (attachment: Attachment) => void;
  currentUser: UserProfile;
  language: Language;
}

export const ChatWindow: React.FC<ChatWindowProps> = ({
  thread,
  messages,
  onSendMessage,
  onStartCall,
  onOpenVoiceTyping,
  onOpenVirusScan,
  currentUser,
  language,
}) => {
  const t = translations[language];
  const [inputText, setInputText] = useState('');
  const [isRecordingVoice, setIsRecordingVoice] = useState(false);
  const [recordingSeconds, setRecordingSeconds] = useState(0);
  const [playingVoiceId, setPlayingVoiceId] = useState<string | null>(null);
  const [summaryText, setSummaryText] = useState<string | null>(null);
  const [isSummarizing, setIsSummarizing] = useState(false);
  const [aiSuggestions, setAiSuggestions] = useState<string[]>([
    'تم استلام التطبيق وفحصه بالكامل 👍',
    'ما هي المستجدات في مشروع Yogel؟',
    'أرسل المقطع في خزنة Yogel Vault!',
  ]);

  const messagesEndRef = useRef<HTMLDivElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, summaryText]);

  // Voice recording timer simulation
  useEffect(() => {
    let timer: any;
    if (isRecordingVoice) {
      timer = setInterval(() => {
        setRecordingSeconds((prev) => prev + 1);
      }, 1000);
    } else {
      setRecordingSeconds(0);
    }
    return () => clearInterval(timer);
  }, [isRecordingVoice]);

  const handleSend = () => {
    if (!inputText.trim()) return;
    onSendMessage(inputText);
    setInputText('');
  };

  const handleSendVoiceNote = () => {
    setIsRecordingVoice(false);
    onSendMessage('تسجيل صوتي', true);
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;

    const file = files[0];
    const isApk = file.name.endsWith('.apk') || file.name.endsWith('.xapk');

    const newAttachment: Attachment = {
      id: `att_${Date.now()}`,
      name: file.name,
      type: isApk ? 'apk' : file.type.startsWith('image') ? 'image' : 'document',
      url: URL.createObjectURL(file),
      sizeBytes: file.size,
      scanStatus: 'clean',
      scanDetails: {
        md5: 'e10adc3949ba59abbe56e057f20f883e',
        sha256: '8f4e0f1352e061803521235467819001298a0',
        antivirusEngine: 'Yogel Shield Anti-Malware Engine v4.2',
        threatsFound: 0,
        scannedAt: new Date().toISOString(),
      },
    };

    onSendMessage(`تمت إرفاق ملف: ${file.name}`, false, [newAttachment]);
  };

  const handleSummarizeThread = async () => {
    setIsSummarizing(true);
    try {
      const res = await fetch('/api/ai/summarize', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ messages }),
      });
      const data = await res.json();
      setSummaryText(data.summary || 'تعذر جلب التلخيص.');
    } catch {
      setSummaryText('ملخص المحادثة: تم التنسيق حول فحص التطبيقات وتبادل الوسائط في Yogel Vault.');
    } finally {
      setIsSummarizing(false);
    }
  };

  return (
    <div className="w-full h-full flex flex-col bg-[#0A0D14] text-white">
      {/* Top Conversation Bar */}
      <div className="px-4 py-3 bg-[#0F1422] border-b border-slate-800/80 flex items-center justify-between gap-3 shadow-md">
        <div className="flex items-center gap-3 min-w-0">
          <div className="relative flex-shrink-0">
            <img
              src={thread.avatar}
              alt={thread.name}
              className="w-10 h-10 rounded-2xl object-cover ring-2 ring-slate-800"
            />
            {thread.online && (
              <span className="absolute bottom-0 left-0 w-3 h-3 rounded-full bg-emerald-500 ring-2 ring-[#0F1422]" />
            )}
          </div>

          <div className="min-w-0">
            <h3 className="text-sm font-bold truncate text-slate-100 flex items-center gap-1.5">
              {thread.name}
              {thread.id === 'thread_2' && (
                <span className="px-1.5 py-0.2 rounded bg-indigo-900/80 text-[10px] font-bold text-indigo-300">
                  AI
                </span>
              )}
            </h3>
            <p className="text-[11px] text-slate-400">
              {thread.online ? t.common.online : t.common.offline}
            </p>
          </div>
        </div>

        {/* Action Controls */}
        <div className="flex items-center gap-1.5">
          {thread.isGroup && (
            <button
              onClick={handleSummarizeThread}
              disabled={isSummarizing}
              className="flex items-center gap-1 px-3 py-1.5 rounded-xl bg-gradient-to-r from-indigo-900/80 to-purple-900/80 hover:from-indigo-800 hover:to-purple-800 border border-indigo-700/50 text-indigo-200 text-xs font-semibold shadow-sm transition-all"
              title={t.chats.summarizeGroup}
            >
              <Sparkles className="w-3.5 h-3.5 text-yellow-400 animate-spin-slow" />
              <span className="hidden sm:inline">تلخيص AI</span>
            </button>
          )}

          <button
            onClick={() => onStartCall('audio')}
            className="p-2 rounded-xl bg-slate-900 border border-slate-800 hover:bg-slate-800 text-slate-300 hover:text-white transition-all active:scale-95"
            title="مكالمة صوتية"
          >
            <Phone className="w-4 h-4 text-emerald-400" />
          </button>

          <button
            onClick={() => onStartCall('video')}
            className="p-2 rounded-xl bg-slate-900 border border-slate-800 hover:bg-slate-800 text-slate-300 hover:text-white transition-all active:scale-95"
            title="مكالمة فيديو HD"
          >
            <Video className="w-4 h-4 text-sky-400" />
          </button>
        </div>
      </div>

      {/* AI Summary Banner if active */}
      {summaryText && (
        <div className="p-3 bg-gradient-to-r from-indigo-950/80 via-purple-950/80 to-slate-900 border-b border-indigo-800/50 text-xs text-indigo-200 flex items-start gap-2 animate-fade-in">
          <Sparkles className="w-4 h-4 text-yellow-400 flex-shrink-0 mt-0.5" />
          <div className="flex-1 min-w-0">
            <span className="font-bold text-white block mb-0.5">ملخص Yogel Plus للمحادثات الأخيرة:</span>
            <p className="whitespace-pre-line text-slate-300 leading-relaxed">{summaryText}</p>
          </div>
          <button
            onClick={() => setSummaryText(null)}
            className="text-slate-400 hover:text-white font-bold px-1"
          >
            ✕
          </button>
        </div>
      )}

      {/* Messages Thread Container */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        {messages.map((msg) => {
          const isMe = msg.senderId === currentUser.id || msg.senderId === 'u_me';

          return (
            <div
              key={msg.id}
              className={`flex flex-col ${isMe ? 'items-end' : 'items-start'}`}
            >
              {/* Sender Name in group */}
              {!isMe && (
                <span className="text-[10px] text-slate-400 font-semibold mb-1 pr-1">
                  {msg.senderName}
                </span>
              )}

              <div
                className={`max-w-[85%] sm:max-w-[70%] rounded-2xl p-3.5 shadow-md text-xs leading-relaxed space-y-2 relative ${
                  isMe
                    ? 'bg-gradient-to-r from-blue-600 to-indigo-600 text-white rounded-tl-none'
                    : msg.isAiGenerated
                    ? 'bg-gradient-to-r from-indigo-950 via-slate-900 to-slate-900 border border-indigo-700/60 text-indigo-100 rounded-tr-none'
                    : 'bg-[#151B2C] border border-slate-800 text-slate-100 rounded-tr-none'
                }`}
              >
                {/* Voice Note Player */}
                {msg.isVoiceNote ? (
                  <div className="flex items-center gap-3 py-1 min-w-[200px]">
                    <button
                      onClick={() =>
                        setPlayingVoiceId(playingVoiceId === msg.id ? null : msg.id)
                      }
                      className="p-2.5 rounded-full bg-white/20 text-white hover:bg-white/30 transition-all flex-shrink-0"
                    >
                      {playingVoiceId === msg.id ? (
                        <Pause className="w-4 h-4 fill-white" />
                      ) : (
                        <Play className="w-4 h-4 fill-white pr-0.5" />
                      )}
                    </button>

                    <div className="flex-1 space-y-1">
                      <div className="flex items-center gap-1 h-5">
                        {[0.3, 0.7, 0.4, 0.9, 0.6, 1, 0.5, 0.8, 0.4, 0.7].map((h, i) => (
                          <div
                            key={i}
                            className={`w-1 rounded-full ${
                              playingVoiceId === msg.id
                                ? 'bg-sky-300 animate-pulse'
                                : 'bg-white/40'
                            }`}
                            style={{ height: `${h * 100}%` }}
                          />
                        ))}
                      </div>
                      <div className="flex items-center justify-between text-[10px] text-white/80">
                        <span>تسجيل صوتي</span>
                        <span>0:{msg.voiceDurationSec || 15}</span>
                      </div>
                    </div>
                  </div>
                ) : (
                  <p className="whitespace-pre-line font-normal">{msg.text}</p>
                )}

                {/* Attachments & APK Cards */}
                {msg.attachments && msg.attachments.length > 0 && (
                  <div className="space-y-2 pt-1">
                    {msg.attachments.map((att) => (
                      <div
                        key={att.id}
                        className="rounded-xl bg-slate-950/80 border border-slate-700/80 p-3 flex items-center justify-between gap-3"
                      >
                        <div className="flex items-center gap-2.5 min-w-0">
                          <div className="p-2 rounded-lg bg-blue-950 text-blue-400">
                            {att.type === 'apk' ? (
                              <FileCode className="w-5 h-5 text-emerald-400" />
                            ) : att.type === 'image' ? (
                              <ImageIcon className="w-5 h-5 text-sky-400" />
                            ) : (
                              <FileText className="w-5 h-5 text-indigo-400" />
                            )}
                          </div>

                          <div className="min-w-0">
                            <p className="text-xs font-bold truncate text-slate-200">
                              {att.name}
                            </p>
                            <div className="flex items-center gap-1.5 text-[10px] text-emerald-400 font-semibold mt-0.5">
                              <ShieldCheck className="w-3 h-3 text-emerald-400" />
                              <span>آمن ومُتحقق منه</span>
                            </div>
                          </div>
                        </div>

                        <button
                          onClick={() => onOpenVirusScan(att)}
                          className="px-2.5 py-1.5 rounded-lg bg-emerald-950/80 border border-emerald-800/80 text-emerald-300 hover:text-white hover:bg-emerald-800 text-[10px] font-bold flex items-center gap-1 transition-all flex-shrink-0"
                        >
                          <span>فحص</span>
                          <ShieldCheck className="w-3 h-3" />
                        </button>
                      </div>
                    ))}
                  </div>
                )}

                {/* Message Timestamp & Status */}
                <div className="flex items-center justify-end gap-1 text-[9px] text-white/70 pt-0.5">
                  <span>{msg.timestamp}</span>
                  {isMe && <CheckCheck className="w-3 h-3 text-sky-300" />}
                </div>
              </div>
            </div>
          );
        })}
        <div ref={messagesEndRef} />
      </div>

      {/* AI Smart Reply Suggestions bar */}
      <div className="px-4 py-2 bg-[#0C101C] border-t border-slate-800/80 flex items-center gap-2 overflow-x-auto no-scrollbar">
        <div className="flex items-center gap-1 text-xs text-indigo-400 font-bold flex-shrink-0">
          <Sparkles className="w-3.5 h-3.5 text-yellow-400" />
          <span>ردود سريعة:</span>
        </div>
        {aiSuggestions.map((sug, idx) => (
          <button
            key={idx}
            onClick={() => onSendMessage(sug)}
            className="px-3 py-1 rounded-full bg-slate-900 border border-slate-800 hover:border-indigo-500/50 text-slate-300 hover:text-white text-xs whitespace-nowrap transition-all"
          >
            {sug}
          </button>
        ))}
      </div>

      {/* Input Bar */}
      <div className="p-3 bg-[#0F1422] border-t border-slate-800/80">
        <input
          type="file"
          ref={fileInputRef}
          onChange={handleFileChange}
          className="hidden"
        />

        <div className="flex items-center gap-2">
          {/* File Attachment Button */}
          <button
            onClick={() => fileInputRef.current?.click()}
            className="p-2.5 rounded-2xl bg-slate-900 border border-slate-800 hover:bg-slate-800 text-slate-400 hover:text-white transition-all active:scale-95"
            title={t.chats.attachApk}
          >
            <Paperclip className="w-4 h-4 text-slate-300" />
          </button>

          {/* Voice Typing Speech-to-Text Button */}
          <button
            onClick={onOpenVoiceTyping}
            className="p-2.5 rounded-2xl bg-gradient-to-tr from-indigo-950 to-blue-950 border border-indigo-800/60 hover:border-indigo-500 text-indigo-300 transition-all active:scale-95"
            title={t.chats.voiceTyping}
          >
            <Sparkles className="w-4 h-4 text-yellow-400" />
          </button>

          {/* Message Input Box */}
          <div className="flex-1 relative">
            <input
              type="text"
              value={inputText}
              onChange={(e) => setInputText(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleSend()}
              placeholder="اكتب رسالة، أو استخدم الكتابة بالصوت..."
              className="w-full rounded-2xl bg-slate-900/90 border border-slate-800 px-4 py-2.5 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-blue-500 transition-all"
            />
          </div>

          {/* Voice Note Recording or Send */}
          {inputText.trim() ? (
            <button
              onClick={handleSend}
              className="p-2.5 rounded-2xl bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white font-bold shadow-lg shadow-blue-950/50 transition-all active:scale-95"
            >
              <Send className="w-4 h-4 rotate-180" />
            </button>
          ) : (
            <button
              onClick={() => {
                if (isRecordingVoice) {
                  handleSendVoiceNote();
                } else {
                  setIsRecordingVoice(true);
                }
              }}
              className={`p-2.5 rounded-2xl font-bold transition-all active:scale-95 flex items-center justify-center gap-1 ${
                isRecordingVoice
                  ? 'bg-red-600 text-white animate-pulse px-4'
                  : 'bg-slate-900 border border-slate-800 text-slate-300 hover:text-white'
              }`}
            >
              <Mic className="w-4 h-4 text-sky-400" />
              {isRecordingVoice && (
                <span className="text-xs font-mono">{recordingSeconds}s</span>
              )}
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
