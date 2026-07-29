import React from 'react';
import { ActiveTab, Language } from '../types';
import { translations } from '../lib/i18n';
import { MessageSquare, PhoneCall, Sparkles, HardDrive, Compass } from 'lucide-react';

interface NavigationProps {
  activeTab: ActiveTab;
  onTabChange: (tab: ActiveTab) => void;
  language: Language;
  unreadCount?: number;
  onOpenInstallModal?: () => void;
}

export const Navigation: React.FC<NavigationProps> = ({
  activeTab,
  onTabChange,
  language,
  unreadCount = 2,
  onOpenInstallModal,
}) => {
  const t = translations[language];

  const navItems = [
    {
      id: 'chats' as ActiveTab,
      label: t.tabs.chats,
      icon: MessageSquare,
      badge: unreadCount > 0 ? unreadCount : undefined,
    },
    {
      id: 'calls' as ActiveTab,
      label: t.tabs.calls,
      icon: PhoneCall,
    },
    {
      id: 'ai' as ActiveTab,
      label: t.tabs.ai,
      icon: Sparkles,
      highlight: true,
    },
    {
      id: 'vault' as ActiveTab,
      label: t.tabs.vault,
      icon: HardDrive,
      subBadge: '1TB',
    },
    {
      id: 'feed' as ActiveTab,
      label: t.tabs.feed,
      icon: Compass,
    },
  ];

  return (
    <nav className="fixed bottom-0 left-0 right-0 z-40 bg-[#0B0F19]/95 backdrop-blur-xl border-t border-slate-800/80 px-2 py-2 text-white sm:relative sm:border-t-0 sm:border-b sm:bg-[#0B0F19]/80 sm:py-2">
      <div className="max-w-md sm:max-w-3xl mx-auto flex items-center justify-around sm:justify-center sm:gap-8">
        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive = activeTab === item.id;

          return (
            <button
              key={item.id}
              onClick={() => onTabChange(item.id)}
              className={`relative flex flex-col sm:flex-row items-center gap-1 sm:gap-2 px-3 py-1.5 rounded-2xl transition-all duration-200 select-none ${
                isActive
                  ? item.highlight
                    ? 'bg-gradient-to-r from-blue-600 to-indigo-600 text-white font-bold shadow-lg shadow-indigo-900/40'
                    : 'bg-blue-600/20 text-sky-400 font-bold border border-blue-500/30'
                  : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/50'
              }`}
            >
              <div className="relative">
                <Icon
                  className={`w-5 h-5 ${
                    isActive
                      ? item.highlight
                        ? 'text-yellow-300'
                        : 'text-sky-400'
                      : 'text-slate-400'
                  }`}
                />
                {item.badge && (
                  <span className="absolute -top-1.5 -right-2 flex h-4 w-4 items-center justify-center rounded-full bg-red-500 text-[10px] font-bold text-white ring-2 ring-[#0B0F19]">
                    {item.badge}
                  </span>
                )}
                {item.subBadge && !isActive && (
                  <span className="absolute -top-2 -right-3 px-1 py-0.2 rounded bg-indigo-900/90 text-[8px] font-extrabold text-indigo-300 border border-indigo-700/50">
                    {item.subBadge}
                  </span>
                )}
              </div>

              <span className="text-[11px] sm:text-xs font-medium">
                {item.label}
              </span>

              {isActive && !item.highlight && (
                <div className="hidden sm:block absolute bottom-0 left-1/2 transform -translate-x-1/2 w-6 h-0.5 bg-sky-400 rounded-full" />
              )}
            </button>
          );
        })}
      </div>
    </nav>
  );
};
