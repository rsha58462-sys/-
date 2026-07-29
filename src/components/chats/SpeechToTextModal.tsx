import React, { useState, useEffect } from 'react';
import { Mic, MicOff, Check, X, Sparkles, Volume2 } from 'lucide-react';
import { Language } from '../../types';
import { translations } from '../../lib/i18n';

interface SpeechToTextModalProps {
  isOpen: boolean;
  onClose: () => void;
  onTranscriptComplete: (text: string) => void;
  language: Language;
}

export const SpeechToTextModal: React.FC<SpeechToTextModalProps> = ({
  isOpen,
  onClose,
  onTranscriptComplete,
  language,
}) => {
  const t = translations[language];
  const [isListening, setIsListening] = useState(false);
  const [transcript, setTranscript] = useState('');
  const [recognition, setRecognition] = useState<any>(null);

  useEffect(() => {
    if (typeof window !== 'undefined') {
      const SpeechRecognition =
        (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;

      if (SpeechRecognition) {
        const recog = new SpeechRecognition();
        recog.continuous = true;
        recog.interimResults = true;
        recog.lang = language === 'ar' ? 'ar-SA' : 'en-US';

        recog.onresult = (event: any) => {
          let currentTranscript = '';
          for (let i = event.resultIndex; i < event.results.length; i++) {
            currentTranscript += event.results[i][0].transcript;
          }
          if (currentTranscript) {
            setTranscript(currentTranscript);
          }
        };

        recog.onerror = (err: any) => {
          console.warn('Speech recognition error:', err);
          setIsListening(false);
        };

        recog.onend = () => {
          setIsListening(false);
        };

        setRecognition(recog);
      }
    }
  }, [language]);

  useEffect(() => {
    if (isOpen) {
      setTranscript('');
      startListening();
    } else {
      stopListening();
    }
  }, [isOpen]);

  const startListening = () => {
    if (recognition) {
      try {
        recognition.start();
        setIsListening(true);
      } catch (e) {
        console.warn('Start listening failed:', e);
      }
    } else {
      // Fallback simulated STT if browser SpeechRecognition is not supported
      setIsListening(true);
      const simulatedText = language === 'ar'
        ? 'مرحباً، أود استكشاف ميزات تطبيق يوجل الجديدة والاطلاع على الملفات في الخزنة.'
        : 'Hello, I want to test Yogel Plus AI voice typing and upload APK files to the vault.';
      
      let index = 0;
      const interval = setInterval(() => {
        if (index < simulatedText.length) {
          setTranscript((prev) => prev + simulatedText[index]);
          index++;
        } else {
          clearInterval(interval);
          setIsListening(false);
        }
      }, 50);
    }
  };

  const stopListening = () => {
    if (recognition && isListening) {
      try {
        recognition.stop();
      } catch (e) {
        // ignore
      }
    }
    setIsListening(false);
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-md p-4 animate-fade-in">
      <div className="relative w-full max-w-md rounded-3xl bg-[#121622] border border-slate-700/80 p-6 shadow-2xl text-white">
        <button
          onClick={onClose}
          className="absolute top-4 left-4 p-2 rounded-full bg-slate-800 text-slate-400 hover:text-white"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="flex flex-col items-center text-center">
          <div className="relative mb-6">
            <div
              className={`flex h-20 w-20 items-center justify-center rounded-full transition-all duration-300 ${
                isListening
                  ? 'bg-gradient-to-tr from-blue-600 to-indigo-600 ring-8 ring-blue-500/20 shadow-lg shadow-blue-500/50 scale-105'
                  : 'bg-slate-800 border border-slate-700'
              }`}
            >
              {isListening ? (
                <Mic className="w-9 h-9 text-white animate-pulse" />
              ) : (
                <MicOff className="w-9 h-9 text-slate-400" />
              )}
            </div>

            {isListening && (
              <div className="absolute -inset-2 rounded-full border-2 border-sky-400/50 animate-ping pointer-events-none" />
            )}
          </div>

          <h3 className="text-xl font-bold mb-1 flex items-center gap-2">
            <span>{t.chats.voiceTyping}</span>
            <Sparkles className="w-4 h-4 text-sky-400" />
          </h3>
          <p className="text-xs text-slate-400 mb-4">
            {isListening ? t.chats.speakNow : 'اضغط للبدء في التسجيل وتحويل الصوت لنص'}
          </p>

          {/* Audio Waves Visualizer */}
          {isListening && (
            <div className="flex items-center justify-center gap-1.5 h-8 mb-4">
              {[0.4, 0.8, 1, 0.6, 0.9, 0.3, 0.7, 0.5, 0.9].map((height, idx) => (
                <div
                  key={idx}
                  className="w-1 bg-gradient-to-t from-blue-500 to-sky-300 rounded-full animate-bounce"
                  style={{
                    height: `${height * 100}%`,
                    animationDelay: `${idx * 0.1}s`,
                  }}
                />
              ))}
            </div>
          )}

          {/* Transcript Box */}
          <div className="w-full min-h-[100px] max-h-[160px] overflow-y-auto rounded-2xl bg-slate-900/90 border border-slate-800 p-4 text-sm text-slate-200 text-right leading-relaxed mb-6 font-medium">
            {transcript || (
              <span className="text-slate-500 italic">
                {language === 'ar' ? 'سيظهر النص المستخرج هنا تلقائياً...' : 'Transcribed text will appear here...'}
              </span>
            )}
          </div>

          {/* Actions */}
          <div className="flex items-center gap-3 w-full">
            <button
              onClick={() => {
                if (isListening) stopListening();
                else startListening();
              }}
              className={`flex-1 py-3 rounded-2xl font-bold text-xs flex items-center justify-center gap-2 transition-all ${
                isListening
                  ? 'bg-amber-600 hover:bg-amber-500 text-white'
                  : 'bg-slate-800 hover:bg-slate-700 text-slate-200'
              }`}
            >
              {isListening ? (
                <>
                  <MicOff className="w-4 h-4" />
                  <span>إيقاف التسجيل</span>
                </>
              ) : (
                <>
                  <Mic className="w-4 h-4" />
                  <span>بدء التسجيل</span>
                </>
              )}
            </button>

            <button
              disabled={!transcript.trim()}
              onClick={() => {
                if (transcript.trim()) {
                  onTranscriptComplete(transcript);
                  onClose();
                }
              }}
              className="flex-1 py-3 rounded-2xl bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white font-bold text-xs flex items-center justify-center gap-2 shadow-lg shadow-blue-950/40 disabled:opacity-40"
            >
              <Check className="w-4 h-4" />
              <span>إدراج النص</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
