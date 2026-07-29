import React from 'react';
import { YogelLogo } from './YogelLogo';
import { Language, ActiveTab } from '../types';
import { translations } from '../lib/i18n';
import { Sparkles, Globe, Wifi, WifiOff, ShieldCheck, Smartphone, Download } from 'lucide-react';

interface HeaderProps {
  language: Language;
  onLanguageToggle: () => void;
  activeTab: ActiveTab;
  onOpenAi: () => void;
  onOpenInstallModal?: () => void;
  isOnline: boolean;
}

export const Header: React.FC<HeaderProps> = ({
  language,
  onLanguageToggle,
  onOpenAi,
  onOpenInstallModal,
  isOnline,
}) => {
  const t = translations[language];

  return (
    <header className="sticky top-0 z-40 w-full bg-[#0B0F19]/90 backdrop-blur-md border-b border-slate-800/80 px-4 py-2.5 text-white transition-all">
      <div className="max-w-7xl mx-auto flex items-center justify-between gap-3">
        {/* Yogel Logo */}
        <YogelLogo size={36} showText={true} />

        {/* Center / Right Control Panel */}
        <div className="flex items-center gap-2">
          {/* Mobile App Download Button (Play Store & App Store) */}
          <button
            onClick={onOpenInstallModal}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white font-bold text-xs shadow-md shadow-emerald-950/40 border border-emerald-400/30 transition-all active:scale-95"
            title="تنزيل تطبيق Android & iPhone"
          >
            <Smartphone className="w-4 h-4 text-emerald-300" />
            <span className="hidden xs:inline">تنزيل التطبيق</span>
            <span className="px-1.5 py-0.2 rounded-full bg-emerald-950 text-[9px] text-emerald-300 font-extrabold hidden md:inline">
              Play & App Store
            </span>
          </button>

          {/* Security Shield Indicator */}
          <div className="hidden lg:flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-emerald-950/40 border border-emerald-800/50 text-emerald-400 text-xs font-medium">
            <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
            <span>فحص الأمان نشط</span>
          </div>

          {/* Network Status Indicator */}
          <div
            className={`flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-medium border ${
              isOnline
                ? 'bg-blue-950/40 border-blue-800/50 text-blue-400'
                : 'bg-amber-950/40 border-amber-800/50 text-amber-400'
            }`}
          >
            {isOnline ? (
              <>
                <Wifi className="w-3.5 h-3.5 animate-pulse text-blue-400" />
                <span className="hidden sm:inline">{t.common.online}</span>
              </>
            ) : (
              <>
                <WifiOff className="w-3.5 h-3.5 text-amber-400" />
                <span className="hidden sm:inline">بدون إنترنت</span>
              </>
            )}
          </div>

          {/* Language Switcher Button (Arabic Primary default) */}
          <button
            onClick={onLanguageToggle}
            className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl bg-slate-900 border border-slate-700/80 text-slate-200 hover:text-white hover:bg-slate-800 transition-all text-xs font-semibold shadow-sm active:scale-95"
            title="تغيير اللغة / Switch Language"
          >
            <Globe className="w-3.5 h-3.5 text-sky-400" />
            <span>{language === 'ar' ? 'English' : 'العربية'}</span>
          </button>

          {/* Yogel Plus AI Quick Launcher Button */}
          <button
            onClick={onOpenAi}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-gradient-to-r from-blue-600 via-indigo-600 to-purple-600 hover:from-blue-500 hover:to-purple-500 text-white font-bold text-xs shadow-md shadow-indigo-900/30 transition-all active:scale-95 border border-indigo-400/30"
          >
            <Sparkles className="w-3.5 h-3.5 text-yellow-300 animate-spin-slow" />
            <span className="hidden sm:inline">يوجل بلس</span>
          </button>
        </div>
      </div>
    </header>
  );
};
