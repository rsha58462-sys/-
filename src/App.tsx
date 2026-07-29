import React, { useState, useEffect } from 'react';
import {
  Language,
  ActiveTab,
  ChatThread,
  Message,
  Attachment,
  CallSession,
  VaultFile,
  SocialPost,
} from './types';
import {
  loadStoredChats,
  saveStoredChats,
  loadStoredMessages,
  saveStoredMessages,
  loadStoredVaultFiles,
  saveStoredVaultFiles,
  loadStoredFeed,
  saveStoredFeed,
  CURRENT_USER,
} from './lib/storage';
import { getDeviceDefaultLanguage } from './lib/i18n';
import { Header } from './components/Header';
import { Navigation } from './components/Navigation';
import { ChatList } from './components/chats/ChatList';
import { ChatWindow } from './components/chats/ChatWindow';
import { SpeechToTextModal } from './components/chats/SpeechToTextModal';
import { VirusScanModal } from './components/chats/VirusScanModal';
import { CallScreen } from './components/calls/CallScreen';
import { YogelPlusView } from './components/ai/YogelPlusView';
import { FloatingAssistant } from './components/ai/FloatingAssistant';
import { YogelVaultView } from './components/vault/YogelVaultView';
import { SocialFeedView } from './components/feed/SocialFeedView';
import { AppInstallModal } from './components/AppInstallModal';

export default function App() {
  const [language, setLanguage] = useState<Language>('ar');
  const [activeTab, setActiveTab] = useState<ActiveTab>('chats');
  const [isOnline, setIsOnline] = useState<boolean>(true);

  // Install & Mobile frame state
  const [isInstallModalOpen, setIsInstallModalOpen] = useState<boolean>(false);
  const [isPhoneFrameActive, setIsPhoneFrameActive] = useState<boolean>(false);

  // Stored state
  const [threads, setThreads] = useState<ChatThread[]>(loadStoredChats);
  const [activeThreadId, setActiveThreadId] = useState<string>('thread_1');
  const [messages, setMessages] = useState<Record<string, Message[]>>(loadStoredMessages);
  const [vaultFiles, setVaultFiles] = useState<VaultFile[]>(loadStoredVaultFiles);
  const [feed, setFeed] = useState<SocialPost[]>(loadStoredFeed);

  // Active overlays
  const [activeCall, setActiveCall] = useState<CallSession | null>(null);
  const [isVoiceTypingOpen, setIsVoiceTypingOpen] = useState<boolean>(false);
  const [scanAttachment, setScanAttachment] = useState<Attachment | null>(null);

  // Set device locale language resolution on startup (Arabic primary fallback)
  useEffect(() => {
    setLanguage(getDeviceDefaultLanguage());

    const handleOnline = () => setIsOnline(true);
    const handleOffline = () => setIsOnline(false);

    if (typeof window !== 'undefined') {
      setIsOnline(window.navigator.onLine);
      window.addEventListener('online', handleOnline);
      window.addEventListener('offline', handleOffline);
    }

    return () => {
      if (typeof window !== 'undefined') {
        window.removeEventListener('online', handleOnline);
        window.removeEventListener('offline', handleOffline);
      }
    };
  }, []);

  // Sync state to local persistence
  useEffect(() => {
    saveStoredChats(threads);
  }, [threads]);

  useEffect(() => {
    saveStoredMessages(messages);
  }, [messages]);

  useEffect(() => {
    saveStoredVaultFiles(vaultFiles);
  }, [vaultFiles]);

  useEffect(() => {
    saveStoredFeed(feed);
  }, [feed]);

  const activeThread = threads.find((t) => t.id === activeThreadId) || threads[0];
  const activeMessages = activeThread ? messages[activeThread.id] || [] : [];

  const handleSendMessage = (
    text: string,
    isVoiceNote: boolean = false,
    attachments?: Attachment[]
  ) => {
    if (!activeThread) return;

    const newMsg: Message = {
      id: `m_${Date.now()}`,
      chatId: activeThread.id,
      senderId: CURRENT_USER.id,
      senderName: CURRENT_USER.name,
      text,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      isVoiceNote,
      voiceDurationSec: isVoiceNote ? 12 : undefined,
      attachments,
    };

    setMessages((prev) => ({
      ...prev,
      [activeThread.id]: [...(prev[activeThread.id] || []), newMsg],
    }));

    // Update last message in thread
    setThreads((prev) =>
      prev.map((t) =>
        t.id === activeThread.id
          ? {
              ...t,
              lastMessage: isVoiceNote ? 'تسجيل صوتي 🎤' : text,
              lastMessageTime: 'الآن',
            }
          : t
      )
    );

    // If chat is with Yogel Plus AI assistant (thread_2), generate auto response
    if (activeThread.id === 'thread_2') {
      setTimeout(async () => {
        try {
          const res = await fetch('/api/ai/chat', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ prompt: text }),
          });
          const data = await res.json();

          const aiReply: Message = {
            id: `ai_${Date.now()}`,
            chatId: activeThread.id,
            senderId: 'u_ai',
            senderName: 'Yogel Plus AI',
            text: data.text || 'مرحباً! أنا جاهز لمساعدتك.',
            timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
            isAiGenerated: true,
          };

          setMessages((prev) => ({
            ...prev,
            [activeThread.id]: [...(prev[activeThread.id] || []), aiReply],
          }));
        } catch {
          // Fallback message
        }
      }, 800);
    }
  };

  const handleStartCall = (type: 'audio' | 'video') => {
    if (!activeThread) return;

    setActiveCall({
      id: `call_${Date.now()}`,
      type,
      status: 'connected',
      peerName: activeThread.name,
      peerAvatar: activeThread.avatar,
      isGroup: activeThread.isGroup,
      participantsCount: activeThread.isGroup ? 4 : 2,
      durationSec: 0,
      isMuted: false,
      isVideoOff: false,
      isScreenSharing: false,
    });
  };

  const handleCreateNewChat = () => {
    const newId = `thread_${Date.now()}`;
    const newThread: ChatThread = {
      id: newId,
      name: `محادثة جديدة #${threads.length + 1}`,
      avatar: `https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=250&q=80`,
      isGroup: false,
      unreadCount: 0,
      online: true,
      lastMessage: 'أهلاً بك في محادثة يوجل الجديدة!',
      lastMessageTime: 'الآن',
      participants: [CURRENT_USER],
    };

    setThreads((prev) => [newThread, ...prev]);
    setActiveThreadId(newId);
    setMessages((prev) => ({
      ...prev,
      [newId]: [
        {
          id: `m_init_${Date.now()}`,
          chatId: newId,
          senderId: 'u_system',
          senderName: 'Yogel Shield',
          text: 'تم إنشاء المحادثة وتأمينها بتشفير كامل وفحص تلقائي للوسائط.',
          timestamp: 'الآن',
        },
      ],
    }));
  };

  const handleAddVaultFile = (newFile: VaultFile) => {
    setVaultFiles((prev) => [newFile, ...prev]);
  };

  const handleDeleteVaultFile = (fileId: string) => {
    setVaultFiles((prev) => prev.filter((f) => f.id !== fileId));
  };

  const handleSavePostToVault = (post: SocialPost) => {
    const newFile: VaultFile = {
      id: `vf_social_${Date.now()}`,
      name: `Social_Media_${post.authorName.replace(/\s+/g, '_')}_${Date.now()}.mp4`,
      category: 'social',
      type: post.videoUrl ? 'video' : 'image',
      sizeBytes: 38000000,
      uploadedAt: new Date().toISOString().split('T')[0],
      url: post.videoUrl || post.imageUrl || '#',
      thumbnailUrl: post.imageUrl,
      securityScan: 'clean',
      tags: post.tags,
    };
    handleAddVaultFile(newFile);
  };

  return (
    <div
      dir={language === 'ar' ? 'rtl' : 'ltr'}
      className={`min-h-screen bg-[#070A12] text-white flex flex-col font-sans select-none antialiased ${
        isPhoneFrameActive ? 'py-6 px-2 sm:px-6 items-center justify-center bg-[#030509]' : ''
      }`}
    >
      {/* Phone Frame Mockup Container when Active */}
      <div
        className={
          isPhoneFrameActive
            ? 'relative w-full max-w-[420px] h-[860px] max-h-[92vh] rounded-[48px] ring-[12px] ring-slate-800 border-[3px] border-slate-700 bg-[#070A12] shadow-2xl overflow-hidden flex flex-col transition-all duration-300'
            : 'w-full min-h-screen flex flex-col flex-1'
        }
      >
        {/* Dynamic Notch & Status Bar for Android Phone Frame */}
        {isPhoneFrameActive && (
          <div className="pt-2 px-6 pb-1 bg-[#070A12] flex items-center justify-between text-[11px] font-mono text-slate-300 z-50 border-b border-slate-800/50">
            <div className="flex items-center gap-1.5">
              <span className="font-bold text-emerald-400">10:42 AM</span>
              <span className="px-1.5 py-0.2 rounded bg-slate-800 text-[9px] text-slate-400">Android 8.0+</span>
            </div>
            <div className="flex items-center gap-2">
              <span className="text-[10px] text-slate-400">5G</span>
              <span className="text-[10px] text-emerald-400">98%</span>
            </div>
          </div>
        )}

        {/* Top Main Navigation Header */}
        <Header
          language={language}
          onLanguageToggle={() => setLanguage((prev) => (prev === 'ar' ? 'en' : 'ar'))}
          activeTab={activeTab}
          onOpenAi={() => setActiveTab('ai')}
          onOpenInstallModal={() => setIsInstallModalOpen(true)}
          isOnline={isOnline}
        />

        {/* Main App Content Viewport */}
        <main className="flex-1 flex overflow-hidden relative pb-16 sm:pb-0">
          {activeTab === 'chats' && (
            <div className="w-full h-full flex flex-col sm:flex-row">
              {/* Thread Sidebar (Desktop/Mobile responsive) */}
              <div className="w-full sm:w-80 lg:w-96 h-1/3 sm:h-full flex-shrink-0">
                <ChatList
                  threads={threads}
                  activeThreadId={activeThreadId}
                  onSelectThread={setActiveThreadId}
                  onNewChat={handleCreateNewChat}
                  language={language}
                />
              </div>

              {/* Chat Conversation View Window */}
              <div className="flex-1 h-2/3 sm:h-full">
                {activeThread ? (
                  <ChatWindow
                    thread={activeThread}
                    messages={activeMessages}
                    onSendMessage={handleSendMessage}
                    onStartCall={handleStartCall}
                    onOpenVoiceTyping={() => setIsVoiceTypingOpen(true)}
                    onOpenVirusScan={(att) => setScanAttachment(att)}
                    currentUser={CURRENT_USER}
                    language={language}
                  />
                ) : null}
              </div>
            </div>
          )}

          {activeTab === 'calls' && (
            <div className="w-full h-full flex items-center justify-center p-4">
              <div className="w-full max-w-2xl rounded-3xl bg-[#0F1422] border border-slate-800 p-6 shadow-2xl text-center space-y-6">
                <h2 className="text-xl font-bold text-slate-100">سجل المكالمات والاتصال المباشر (WebRTC HD)</h2>
                <p className="text-xs text-slate-400">
                  اختر أياً من محادثاتك للبدء فوراً في مكالمة صوتية أو مرئية عالية الدقة وبدون انقطاع.
                </p>

                <div className="space-y-3">
                  {threads.map((t) => (
                    <div
                      key={t.id}
                      className="flex items-center justify-between p-3 rounded-2xl bg-slate-900/90 border border-slate-800"
                    >
                      <div className="flex items-center gap-3">
                        <img
                          src={t.avatar}
                          alt={t.name}
                          className="w-10 h-10 rounded-2xl object-cover ring-2 ring-slate-800"
                        />
                        <div className="text-right">
                          <h4 className="text-xs font-bold text-slate-100">{t.name}</h4>
                          <span className="text-[10px] text-emerald-400">اتصال WebRTC آمن</span>
                        </div>
                      </div>

                      <div className="flex items-center gap-2">
                        <button
                          onClick={() => {
                            setActiveThreadId(t.id);
                            handleStartCall('audio');
                          }}
                          className="px-3 py-1.5 rounded-xl bg-emerald-950 border border-emerald-800 text-emerald-300 text-xs font-bold hover:bg-emerald-800 transition-all"
                        >
                          صوتية
                        </button>
                        <button
                          onClick={() => {
                            setActiveThreadId(t.id);
                            handleStartCall('video');
                          }}
                          className="px-3 py-1.5 rounded-xl bg-blue-950 border border-blue-800 text-blue-300 text-xs font-bold hover:bg-blue-800 transition-all"
                        >
                          فيديو HD
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {activeTab === 'ai' && <YogelPlusView language={language} />}

          {activeTab === 'vault' && (
            <YogelVaultView
              files={vaultFiles}
              onUploadFile={handleAddVaultFile}
              onDeleteFile={handleDeleteVaultFile}
              language={language}
            />
          )}

          {activeTab === 'feed' && (
            <SocialFeedView
              feed={feed}
              onSaveToVault={handleSavePostToVault}
              language={language}
            />
          )}
        </main>

        {/* Navigation Tab Bar (Bottom Mobile / Desktop Switcher) */}
        <Navigation
          activeTab={activeTab}
          onTabChange={setActiveTab}
          language={language}
          unreadCount={2}
          onOpenInstallModal={() => setIsInstallModalOpen(true)}
        />

        {/* Android 8+ System Soft Keys Navigation Bar */}
        {isPhoneFrameActive && (
          <div className="py-2 bg-black border-t border-slate-900 flex items-center justify-around text-slate-400 text-xs z-50">
            <button className="p-1 hover:text-white transition-colors" title="Android Recents">
              ■
            </button>
            <button className="p-1 hover:text-white transition-colors text-sm" title="Android Home">
              ●
            </button>
            <button className="p-1 hover:text-white transition-colors" title="Android Back">
              ◀
            </button>
          </div>
        )}
      </div>

      {/* Floating Yogel Plus Quick Assistant Widget */}
      <FloatingAssistant language={language} />

      {/* App Mobile Install & Store Modal */}
      <AppInstallModal
        isOpen={isInstallModalOpen}
        onClose={() => setIsInstallModalOpen(false)}
        language={language}
        onTogglePhoneFrame={() => setIsPhoneFrameActive((prev) => !prev)}
        isPhoneFrameActive={isPhoneFrameActive}
      />

      {/* Speech to Text Voice Typing Modal */}
      <SpeechToTextModal
        isOpen={isVoiceTypingOpen}
        onClose={() => setIsVoiceTypingOpen(false)}
        onTranscriptComplete={(transcript) => handleSendMessage(transcript)}
        language={language}
      />

      {/* Antivirus & Anti-Malware File Scanner Modal */}
      <VirusScanModal
        attachment={scanAttachment}
        isOpen={!!scanAttachment}
        onClose={() => setScanAttachment(null)}
        language={language}
      />

      {/* Active Call View Overlay */}
      {activeCall && (
        <CallScreen
          call={activeCall}
          onEndCall={() => setActiveCall(null)}
          language={language}
        />
      )}
    </div>
  );
}
