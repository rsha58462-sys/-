import React from 'react';

interface YogelLogoProps {
  size?: number;
  className?: string;
  showText?: boolean;
  textColor?: string;
}

export const YogelLogo: React.FC<YogelLogoProps> = ({
  size = 40,
  className = '',
  showText = true,
  textColor = 'text-white',
}) => {
  return (
    <div className={`flex items-center gap-2.5 select-none ${className}`}>
      <div
        className="relative flex items-center justify-center rounded-2xl bg-[#0D121F] p-2 border border-slate-800/80 shadow-lg shadow-blue-950/30 group"
        style={{ width: size, height: size }}
      >
        {/* Glow effect behind logo */}
        <div className="absolute inset-0 rounded-2xl bg-gradient-to-tr from-blue-600/30 via-sky-400/20 to-purple-500/20 blur-md group-hover:opacity-100 transition-opacity opacity-75" />

        <svg
          viewBox="0 0 100 100"
          className="relative z-10 w-full h-full overflow-visible"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
        >
          <defs>
            {/* Top Left Arm Gradient (Deep Royal Blue to Light Blue) */}
            <linearGradient id="armLeftGrad" x1="15" y1="15" x2="50" y2="50" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#1E40AF" />
              <stop offset="100%" stopColor="#38BDF8" />
            </linearGradient>

            {/* Top Right Arm Gradient (Cosmic Space Purple / Vivid Sky) */}
            <linearGradient id="armRightGrad" x1="85" y1="15" x2="50" y2="50" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#818CF8" />
              <stop offset="100%" stopColor="#38BDF8" />
            </linearGradient>

            {/* Flowing Stem Gradient (Light Blue fading down to Silver Pulse) */}
            <linearGradient id="stemGrad" x1="50" y1="50" x2="50" y2="88" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#38BDF8" />
              <stop offset="60%" stopColor="#94A3B8" />
              <stop offset="100%" stopColor="#E2E8F0" />
            </linearGradient>

            {/* Silver Glow Radial Filter */}
            <filter id="silverGlow" x="-20%" y="-20%" width="140%" height="140%">
              <feGaussianBlur stdDeviation="3" result="blur" />
              <feComposite in="SourceGraphic" in2="blur" operator="over" />
            </filter>
          </defs>

          {/* Left Branch of 'y' (Flowing dark blue to light blue) */}
          <path
            d="M 22 18 C 28 32, 40 46, 50 50"
            stroke="url(#armLeftGrad)"
            strokeWidth="10"
            strokeLinecap="round"
          />

          {/* Right Branch of 'y' (Separated slightly at the node suggesting data network) */}
          <path
            d="M 78 18 C 72 32, 60 46, 52 50"
            stroke="url(#armRightGrad)"
            strokeWidth="10"
            strokeLinecap="round"
          />

          {/* Flowing Stem terminating at base with silver pulse */}
          <path
            d="M 50 50 C 50 68, 48 76, 44 86"
            stroke="url(#stemGrad)"
            strokeWidth="10"
            strokeLinecap="round"
          />

          {/* Network Data Nodes at top ends */}
          <circle cx="22" cy="18" r="4.5" fill="#1E40AF" className="animate-pulse" />
          <circle cx="78" cy="18" r="4.5" fill="#818CF8" className="animate-pulse" />

          {/* Base Shimmering Silver Pulse Ring */}
          <circle
            cx="44"
            cy="86"
            r="7"
            fill="#F8FAFC"
            filter="url(#silverGlow)"
            className="animate-ping opacity-40"
          />
          <circle cx="44" cy="86" r="5" fill="#FFFFFF" />
        </svg>
      </div>

      {showText && (
        <div className="flex flex-col">
          <div className="flex items-center gap-1.5">
            <span className={`font-black tracking-tight text-xl font-sans ${textColor}`}>
              Yogel
            </span>
            <span className="px-1.5 py-0.5 text-[10px] font-bold rounded-md bg-gradient-to-r from-blue-600 to-indigo-600 text-white shadow-sm">
              PLUS
            </span>
          </div>
          <span className="text-[10px] text-slate-400 font-medium tracking-wide">
            تواصل • مكالمات • خزنة 1TB
          </span>
        </div>
      )}
    </div>
  );
};
