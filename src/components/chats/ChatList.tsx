import React, { useState } from 'react';
import { ChatThread, Language } from '../../types';
import { translations } from '../../lib/i18n';
import { Search, Plus, Users, Sparkles, MessageSquare, CheckCheck, ShieldCheck } from 'lucide-react';

interface ChatListProps {
  threads: ChatThread[];
  activeThreadId: string | null;
  onSelectThread: (threadId: string) => void;
  onNewChat: () => void;
  language: Language;
}

export const ChatList: React.FC<ChatListProps> = ({
  threads,
  activeThreadId,
  onSelectThread,
  onNewChat,
  language,
}) => {
  const t = translations[language];
  const [searchQuery, setSearchQuery] = useState('');

  const filteredThreads = threads.filter((thread) =>
    thread.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    (thread.lastMessage && thread.lastMessage.toLowerCase().includes(searchQuery.toLowerCase()))
  );

  return (
    <div className="w-full h-full flex flex-col bg-[#0B0F19] text-white border-l border-slate-800/80">
      {/* Top Header & Search */}
      <div className="p-4 border-b border-slate-800/80 space-y-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <h2 className="text-xl font-bold">{t.chats.title}</h2>
            <span className="px-2 py-0.5 rounded-full bg-blue-950/80 text-blue-400 border border-blue-800/60 text-xs font-semibold">
              {threads.length}
            </span>
          </div>

          <button
            onClick={onNewChat}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white text-xs font-bold shadow-md shadow-blue-950/40 transition-all active:scale-95"
          >
            <Plus className="w-4 h-4" />
            <span>{t.chats.newChat}</span>
          </button>
        </div>

        {/* Search Bar */}
        <div className="relative">
          <Search className="absolute right-3.5 top-2.5 w-4 h-4 text-slate-400" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder={t.common.search}
            className="w-full rounded-2xl bg-slate-900 border border-slate-800 pr-10 pl-4 py-2 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-blue-500/80 transition-all"
          />
        </div>
      </div>

      {/* Threads List */}
      <div className="flex-1 overflow-y-auto divide-y divide-slate-800/50 p-2 space-y-1">
        {filteredThreads.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-48 text-center px-4 text-slate-500">
            <MessageSquare className="w-10 h-10 mb-2 opacity-40 text-slate-400" />
            <p className="text-xs">{t.chats.emptyState}</p>
          </div>
        ) : (
          filteredThreads.map((thread) => {
            const isSelected = thread.id === activeThreadId;

            return (
              <button
                key={thread.id}
                onClick={() => onSelectThread(thread.id)}
                className={`w-full flex items-center gap-3 p-3 rounded-2xl transition-all duration-200 text-right ${
                  isSelected
                    ? 'bg-blue-600/20 border border-blue-500/30 shadow-md shadow-blue-950/20'
                    : 'hover:bg-slate-900/80 border border-transparent'
                }`}
              >
                {/* Avatar */}
                <div className="relative flex-shrink-0">
                  <img
                    src={thread.avatar}
                    alt={thread.name}
                    className="w-12 h-12 rounded-2xl object-cover ring-2 ring-slate-800/80"
                  />
                  {thread.online && (
                    <span className="absolute bottom-0 left-0 w-3.5 h-3.5 rounded-full bg-emerald-500 ring-2 ring-[#0B0F19]" />
                  )}
                  {thread.isGroup && (
                    <span className="absolute -top-1 -right-1 p-1 rounded-full bg-indigo-600 text-white ring-2 ring-[#0B0F19]">
                      <Users className="w-2.5 h-2.5" />
                    </span>
                  )}
                </div>

                {/* Info */}
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between mb-1">
                    <h3 className="text-sm font-bold truncate text-slate-100 flex items-center gap-1.5">
                      {thread.name}
                      {thread.id === 'thread_2' && (
                        <Sparkles className="w-3.5 h-3.5 text-yellow-400 flex-shrink-0" />
                      )}
                    </h3>
                    <span className="text-[10px] text-slate-400 flex-shrink-0">
                      {thread.lastMessageTime}
                    </span>
                  </div>

                  <div className="flex items-center justify-between">
                    <p className="text-xs text-slate-400 truncate pl-2">
                      {thread.lastMessage || 'بدء المحادثة...'}
                    </p>

                    {thread.unreadCount > 0 && (
                      <span className="flex-shrink-0 flex h-5 w-5 items-center justify-center rounded-full bg-blue-600 text-[10px] font-bold text-white shadow-sm">
                        {thread.unreadCount}
                      </span>
                    )}
                  </div>
                </div>
              </button>
            );
          })
        )}
      </div>

      {/* APK Protection Notice Footer */}
      <div className="p-3 bg-slate-900/90 border-t border-slate-800 text-[10px] text-slate-400 flex items-center gap-2">
        <ShieldCheck className="w-4 h-4 text-emerald-400 flex-shrink-0" />
        <span>{t.chats.apkWarningNotice}</span>
      </div>
    </div>
  );
};
