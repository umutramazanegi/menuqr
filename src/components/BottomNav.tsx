import React from 'react';
import { Home, BookOpen, Scroll, MapPin } from 'lucide-react';
import { Language } from '../types';
import { menuUI } from '../i18n/menu';

export type TabType = 'home' | 'menu' | 'story' | 'contact';

interface BottomNavProps {
  activeTab: TabType;
  onChangeTab: (tab: TabType) => void;
  lang?: Language;
}

export const BottomNav: React.FC<BottomNavProps> = ({ activeTab, onChangeTab, lang = 'TR' }) => {
  const t = menuUI[lang];
  const tabs = [
    { id: 'home' as TabType, label: t.home, icon: Home },
    { id: 'menu' as TabType, label: t.menu, icon: BookOpen },
    { id: 'story' as TabType, label: t.story, icon: Scroll },
    { id: 'contact' as TabType, label: t.contact, icon: MapPin },
  ];

  return (
    <nav className="fixed bottom-0 left-0 right-0 z-40 bg-[#0c0c0e]/95 backdrop-blur-lg border-t border-[#24232c] px-4 py-2">
      <div className="max-w-md mx-auto grid grid-cols-4 gap-1">
        {tabs.map((tab) => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => {
                onChangeTab(tab.id);
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
              className={`flex flex-col items-center justify-center py-1.5 px-1 rounded-xl transition ${
                isActive
                  ? 'text-[#e5a962]'
                  : 'text-[#847d77] hover:text-[#c4bcb5]'
              }`}
            >
              <div
                className={`p-1 rounded-lg transition-transform ${
                  isActive ? 'bg-[#221f2a] scale-110 shadow-sm shadow-[#e5a962]/20' : ''
                }`}
              >
                <Icon className={`w-5 h-5 ${isActive ? 'stroke-[2.3]' : 'stroke-[1.8]'}`} />
              </div>
              <span
                className={`text-[11px] mt-1 font-medium tracking-wide ${
                  isActive ? 'text-[#f5e6d3] font-semibold' : ''
                }`}
              >
                {tab.label}
              </span>
            </button>
          );
        })}
      </div>
    </nav>
  );
};
