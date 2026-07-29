import React, { useState, useEffect, useRef } from 'react';
import { CallSession, Language } from '../../types';
import { translations } from '../../lib/i18n';
import {
  Mic,
  MicOff,
  Video,
  VideoOff,
  PhoneOff,
  Monitor,
  Sparkles,
  Users,
  ShieldCheck,
  Maximize2,
  Volume2,
} from 'lucide-react';

interface CallScreenProps {
  call: CallSession;
  onEndCall: () => void;
  language: Language;
}

export const CallScreen: React.FC<CallScreenProps> = ({
  call,
  onEndCall,
  language,
}) => {
  const t = translations[language];
  const [isMuted, setIsMuted] = useState(call.isMuted);
  const [isVideoOff, setIsVideoOff] = useState(call.isVideoOff);
  const [isScreenSharing, setIsScreenSharing] = useState(call.isScreenSharing);
  const [duration, setDuration] = useState(call.durationSec);
  const [aiNotes, setAiNotes] = useState<string[]>([
    'تم فتح اتصال WebRTC عالي الجودة HD.',
    'مساعد Yogel Plus يدون الملاحظات تلقائياً.',
  ]);

  const videoRef = useRef<HTMLVideoElement>(null);

  // Call timer
  useEffect(() => {
    const timer = setInterval(() => {
      setDuration((prev) => prev + 1);
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  // Request camera video stream for real live video preview
  useEffect(() => {
    let stream: MediaStream | null = null;
    if (!isVideoOff && call.type === 'video') {
      navigator.mediaDevices
        ?.getUserMedia({ video: true, audio: true })
        .then((s) => {
          stream = s;
          if (videoRef.current) {
            videoRef.current.srcObject = s;
          }
        })
        .catch(() => {
          console.warn('Camera access not granted or unavailable, showing simulated video.');
        });
    }

    return () => {
      if (stream) {
        stream.getTracks().forEach((track) => track.stop());
      }
    };
  }, [isVideoOff, call.type]);

  const formatDuration = (sec: number) => {
    const mins = Math.floor(sec / 60);
    const secs = sec % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  return (
    <div className="fixed inset-0 z-50 bg-[#070A12] text-white flex flex-col justify-between p-4 sm:p-6 animate-fade-in">
      {/* Top Bar Info */}
      <div className="flex items-center justify-between gap-4 z-10 bg-slate-900/60 backdrop-blur-md p-4 rounded-2xl border border-slate-800">
        <div className="flex items-center gap-3">
          <div className="p-2 rounded-xl bg-blue-950/80 border border-blue-800/60 text-blue-400">
            {call.type === 'video' ? <Video className="w-5 h-5" /> : <Mic className="w-5 h-5" />}
          </div>

          <div>
            <h3 className="text-sm font-bold flex items-center gap-2">
              {call.peerName}
              <span className="px-2 py-0.5 rounded-full bg-emerald-950/80 text-emerald-400 border border-emerald-800/60 text-[10px] font-semibold flex items-center gap-1">
                <ShieldCheck className="w-3 h-3" />
                WebRTC HD
              </span>
            </h3>
            <p className="text-xs text-slate-400 font-mono">{formatDuration(duration)}</p>
          </div>
        </div>

        {/* Live Call AI Notes Button */}
        <div className="flex items-center gap-2">
          <div className="hidden sm:flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-indigo-950/80 border border-indigo-700/60 text-indigo-300 text-xs font-semibold">
            <Sparkles className="w-3.5 h-3.5 text-yellow-400" />
            <span>{t.calls.aiAssistantInCall}</span>
          </div>
        </div>
      </div>

      {/* Main Video Grid Container */}
      <div className="relative flex-1 my-4 rounded-3xl bg-[#0D121F] border border-slate-800/80 overflow-hidden flex items-center justify-center">
        {call.type === 'video' && !isVideoOff ? (
          <div className="relative w-full h-full flex items-center justify-center">
            {/* Live Camera Stream */}
            <video
              ref={videoRef}
              autoPlay
              playsInline
              muted
              className="w-full h-full object-cover rounded-3xl"
            />

            {/* Peer Avatar floating card */}
            <div className="absolute top-4 right-4 w-32 h-44 rounded-2xl bg-slate-900/90 border border-slate-700/80 overflow-hidden shadow-2xl flex flex-col items-center justify-center p-2">
              <img
                src={call.peerAvatar}
                alt={call.peerName}
                className="w-16 h-16 rounded-2xl object-cover ring-2 ring-slate-800"
              />
              <span className="text-[10px] font-bold mt-2 truncate max-w-full text-slate-200">
                {call.peerName}
              </span>
              <div className="flex items-center gap-1 mt-1">
                <div className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-ping" />
                <span className="text-[9px] text-emerald-400 font-bold">1080p HD</span>
              </div>
            </div>
          </div>
        ) : (
          /* Voice Call / Camera Off View */
          <div className="flex flex-col items-center justify-center text-center p-6 space-y-4">
            <div className="relative">
              <img
                src={call.peerAvatar}
                alt={call.peerName}
                className="w-28 h-28 rounded-full object-cover ring-4 ring-blue-500/30 shadow-2xl"
              />
              <div className="absolute -inset-2 rounded-full border-2 border-sky-400/30 animate-ping pointer-events-none" />
            </div>

            <h2 className="text-2xl font-bold text-slate-100">{call.peerName}</h2>
            <p className="text-xs text-sky-400 font-medium">{t.calls.webrtcQuality}</p>

            {/* Audio Wave Bar */}
            <div className="flex items-center justify-center gap-1.5 h-6">
              {[0.4, 0.8, 1, 0.6, 0.9, 0.3, 0.7].map((h, i) => (
                <div
                  key={i}
                  className="w-1 bg-gradient-to-t from-blue-500 to-sky-300 rounded-full animate-pulse"
                  style={{ height: `${h * 100}%`, animationDelay: `${i * 0.15}s` }}
                />
              ))}
            </div>
          </div>
        )}

        {/* Live AI Assistant Floating Transcript Subtitles */}
        <div className="absolute bottom-4 left-4 right-4 max-w-xl mx-auto rounded-2xl bg-black/75 backdrop-blur-md border border-slate-800 p-3 text-xs text-slate-200 flex items-center gap-3">
          <Sparkles className="w-4 h-4 text-yellow-400 flex-shrink-0" />
          <p className="truncate">
            <span className="font-bold text-indigo-300">Yogel Plus: </span>
            تفريغ ملخص المكالمة المباشر ينشط الآن بدون انقطاع...
          </p>
        </div>
      </div>

      {/* Control Buttons Bar */}
      <div className="flex items-center justify-center gap-4 z-10 bg-slate-900/80 backdrop-blur-xl p-4 rounded-3xl border border-slate-800/80 max-w-lg mx-auto w-full">
        {/* Mute Button */}
        <button
          onClick={() => setIsMuted(!isMuted)}
          className={`p-4 rounded-2xl transition-all shadow-lg active:scale-95 ${
            isMuted
              ? 'bg-red-600/30 border border-red-500/50 text-red-400'
              : 'bg-slate-800 hover:bg-slate-700 text-slate-200'
          }`}
          title={isMuted ? t.calls.unmute : t.calls.mute}
        >
          {isMuted ? <MicOff className="w-6 h-6" /> : <Mic className="w-6 h-6" />}
        </button>

        {/* Toggle Video Camera */}
        {call.type === 'video' && (
          <button
            onClick={() => setIsVideoOff(!isVideoOff)}
            className={`p-4 rounded-2xl transition-all shadow-lg active:scale-95 ${
              isVideoOff
                ? 'bg-red-600/30 border border-red-500/50 text-red-400'
                : 'bg-slate-800 hover:bg-slate-700 text-slate-200'
            }`}
            title={isVideoOff ? t.calls.videoOn : t.calls.videoOff}
          >
            {isVideoOff ? <VideoOff className="w-6 h-6" /> : <Video className="w-6 h-6" />}
          </button>
        )}

        {/* Screen Share */}
        <button
          onClick={() => setIsScreenSharing(!isScreenSharing)}
          className={`p-4 rounded-2xl transition-all shadow-lg active:scale-95 ${
            isScreenSharing
              ? 'bg-blue-600 text-white'
              : 'bg-slate-800 hover:bg-slate-700 text-slate-200'
          }`}
          title={t.calls.screenShare}
        >
          <Monitor className="w-6 h-6" />
        </button>

        {/* End Call Button */}
        <button
          onClick={onEndCall}
          className="p-4 rounded-2xl bg-red-600 hover:bg-red-500 text-white font-bold shadow-xl shadow-red-950/60 active:scale-95 transition-all"
          title={t.calls.endCall}
        >
          <PhoneOff className="w-6 h-6" />
        </button>
      </div>
    </div>
  );
};
