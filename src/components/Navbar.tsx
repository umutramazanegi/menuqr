import React from 'react';
import { Language, RestaurantSettings } from '../types';
import { Globe, Shield, Bell, Sparkles } from 'lucide-react';
import { menuUI } from '../i18n/menu';

interface NavbarProps {
  settings: RestaurantSettings;
  lang: Language;
  onSelectLang: (lang: Language) => void;
  tableNumber: string | null;
  onOpenAdmin: () => void;
  onOpenWaiterCall: () => void;
  pendingCallsCount: number;
  allowMultiLang?: boolean;
  allowWaiter?: boolean;
}

export const Navbar: React.FC<NavbarProps> = ({
  settings,
  lang,
  onSelectLang,
  tableNumber,
  onOpenAdmin,
  onOpenWaiterCall,
  pendingCallsCount,
  allowMultiLang = true,
  allowWaiter = true,
}) => {
  const t = menuUI[lang];
  return (
    <header className="sticky top-0 z-40 bg-[#0c0c0e]/90 backdrop-blur-md border-b border-[#24232c] px-4 py-3">
      <div className="max-w-5xl mx-auto flex items-center justify-between">
        {/* Brand & Logo */}
        <div className="flex items-center gap-3">
          <div className="relative w-10 h-10 rounded-full overflow-hidden border border-[#d4944d]/40 shadow-sm shadow-[#d4944d]/10 flex-shrink-0 bg-[#16151c]">
            {settings.logo ? (
              <img
                src={settings.logo}
                alt={settings.name}
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover"
              />
            ) : (
              <div className="w-full h-full flex items-center justify-center text-[#e5a962] font-bold text-sm">
                {settings.name.slice(0, 2).toUpperCase()}
              </div>
            )}
          </div>

          <div>
            <h1 className="text-lg font-bold tracking-wider text-[#f5e6d3] font-cinzel leading-tight">
              {settings.name}
            </h1>
            <p className="text-[11px] text-[#9a918a] tracking-widest uppercase">
              {tableNumber ? `${t.table}: ${tableNumber}` : t.qrMenu}
            </p>
          </div>
        </div>

        {/* Action Controls */}
        <div className="flex items-center gap-2">
          {/* Table Waiter Call Button */}
          {allowWaiter && (
            <button
              onClick={onOpenWaiterCall}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#1e1c24] hover:bg-[#282631] text-[#e5a962] border border-[#e5a962]/30 text-xs font-medium transition active:scale-95 shadow-sm"
              title={t.callWaiter}
            >
              <Bell className="w-3.5 h-3.5 animate-pulse" />
              <span className="hidden sm:inline">{t.callWaiter}</span>
            </button>
          )}

          {/* Language Switcher — yalnızca paket çok dilliyi destekliyorsa göster */}
          {allowMultiLang && (
            <div className="flex items-center bg-[#18171f] rounded-full p-0.5 border border-[#2a2832]">
              {(['TR', 'EN', 'KU'] as Language[]).map((l) => (
                <button
                  key={l}
                  onClick={() => onSelectLang(l)}
                  className={`px-2 py-1 text-xs rounded-full font-medium transition ${
                    lang === l
                      ? 'bg-[#d4944d] text-[#0c0c0e] font-semibold shadow-sm'
                      : 'text-[#9a918a] hover:text-[#f3f3f6]'
                  }`}
                >
                  {l}
                </button>
              ))}
            </div>
          )}

          {/* Admin Access */}
          <button
            onClick={onOpenAdmin}
            className="relative p-2 rounded-full bg-[#18171f] hover:bg-[#25232e] text-[#9a918a] hover:text-[#e5a962] border border-[#2a2832] transition"
            title={t.adminTitle}
          >
            <Shield className="w-4 h-4" />
            {pendingCallsCount > 0 && (
              <span className="absolute -top-1 -right-1 w-4 h-4 rounded-full bg-red-500 text-white text-[10px] flex items-center justify-center font-bold animate-bounce">
                {pendingCallsCount}
              </span>
            )}
          </button>
        </div>
      </div>
    </header>
  );
};
