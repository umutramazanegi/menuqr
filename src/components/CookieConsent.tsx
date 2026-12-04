import React, { useEffect, useState } from 'react';
import { Cookie, X, Check, ShieldCheck, BarChart3, Megaphone, Settings2 } from 'lucide-react';
import { SiteLang, siteUI } from '../i18n/site';

export const COOKIE_KEY = 'polimersoft_cookie_consent';
export const OPEN_COOKIE_EVENT = 'polimersoft-open-cookies';

interface Consent {
  necessary: boolean;
  analytics: boolean;
  marketing: boolean;
  ts: number;
  version: number;
}

function readConsent(): Consent | null {
  try {
    const raw = localStorage.getItem(COOKIE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (typeof parsed !== 'object' || parsed === null) return null;
    return {
      necessary: true,
      analytics: !!parsed.analytics,
      marketing: !!parsed.marketing,
      ts: Number(parsed.ts) || 0,
      version: Number(parsed.version) || 1,
    };
  } catch {
    return null;
  }
}

function writeConsent(analytics: boolean, marketing: boolean) {
  const data: Consent = { necessary: true, analytics, marketing, ts: Date.now(), version: 1 };
  try { localStorage.setItem(COOKIE_KEY, JSON.stringify(data)); } catch { /* ignore */ }
  return data;
}

export function openCookieSettings() {
  try { window.dispatchEvent(new Event(OPEN_COOKIE_EVENT)); } catch { /* ignore */ }
}

interface Props { lang: SiteLang }

export const CookieConsent: React.FC<Props> = ({ lang }) => {
  const t = siteUI[lang].cookie;
  const rtl = lang === 'AR';
  const [visible, setVisible] = useState(false);
  const [modalOpen, setModalOpen] = useState(false);
  const [analytics, setAnalytics] = useState(false);
  const [marketing, setMarketing] = useState(false);

  useEffect(() => {
    const existing = readConsent();
    if (!existing) {
      setVisible(true);
    } else {
      setAnalytics(existing.analytics);
      setMarketing(existing.marketing);
    }
    const onOpen = () => {
      const cur = readConsent();
      setAnalytics(!!cur?.analytics);
      setMarketing(!!cur?.marketing);
      setModalOpen(true);
    };
    window.addEventListener(OPEN_COOKIE_EVENT, onOpen as EventListener);
    return () => window.removeEventListener(OPEN_COOKIE_EVENT, onOpen as EventListener);
  }, []);

  const acceptAll = () => {
    writeConsent(true, true);
    setAnalytics(true);
    setMarketing(true);
    setModalOpen(false);
    setVisible(false);
  };
  const onlyNecessary = () => {
    writeConsent(false, false);
    setAnalytics(false);
    setMarketing(false);
    setModalOpen(false);
    setVisible(false);
  };
  const savePrefs = () => {
    writeConsent(analytics, marketing);
    setModalOpen(false);
    setVisible(false);
  };

  return (
    <div dir={rtl ? 'rtl' : 'ltr'}>
      {/* Banner */}
      {visible && (
        <div className="fixed inset-x-0 bottom-0 z-[100] p-3 sm:p-5">
          <div className="mx-auto max-w-4xl rounded-2xl border border-white/15 bg-[#121018]/85 backdrop-blur-xl shadow-[0_20px_60px_rgba(0,0,0,0.6)] p-4 sm:p-6">
            <div className="flex items-start gap-3">
              <div className="shrink-0 w-10 h-10 rounded-xl bg-[#e5a962]/15 border border-[#e5a962]/30 text-[#e5a962] flex items-center justify-center">
                <Cookie className="w-5 h-5" />
              </div>
              <div className="flex-1 min-w-0">
                <h3 className="text-sm sm:text-base font-bold text-white">{t.title}</h3>
                <p className="text-[12px] sm:text-[13px] text-[#b8b0a8] leading-relaxed mt-1">{t.desc}</p>
                <div className="flex flex-wrap gap-2 mt-4">
                  <button onClick={acceptAll} className="px-4 py-2 rounded-xl bg-[#e5a962] hover:bg-[#d4944d] text-[#0c0c0e] text-xs sm:text-sm font-bold transition">
                    {t.acceptAll}
                  </button>
                  <button onClick={onlyNecessary} className="px-4 py-2 rounded-xl bg-white/5 hover:bg-white/10 border border-white/15 text-white text-xs sm:text-sm font-semibold transition">
                    {t.onlyNecessary}
                  </button>
                  <button onClick={() => setModalOpen(true)} className="px-4 py-2 rounded-xl bg-transparent hover:bg-white/5 text-[#e5a962] text-xs sm:text-sm font-semibold inline-flex items-center gap-1.5 transition">
                    <Settings2 className="w-4 h-4" />
                    {t.customize}
                  </button>
                </div>
              </div>
              <button onClick={onlyNecessary} aria-label="close" className="shrink-0 p-1.5 rounded-lg text-white/40 hover:text-white hover:bg-white/10 transition">
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Settings modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-[110] flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm" onClick={(e) => { if (e.target === e.currentTarget) setModalOpen(false); }}>
          <div className="w-full max-w-lg rounded-2xl border border-white/15 bg-[#14121a] shadow-2xl p-5 sm:p-6" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2">
                <Cookie className="w-5 h-5 text-[#e5a962]" />
                <h3 className="text-base font-bold text-white">{t.settingsTitle}</h3>
              </div>
              <button onClick={() => setModalOpen(false)} className="p-1.5 rounded-lg text-white/40 hover:text-white hover:bg-white/10 transition">
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-3">
              {/* Necessary */}
              <div className="flex items-start justify-between gap-3 rounded-xl border border-white/10 bg-white/[0.03] p-3.5">
                <div className="flex items-start gap-3">
                  <ShieldCheck className="w-5 h-5 text-green-400 mt-0.5" />
                  <div>
                    <p className="text-sm font-semibold text-white">{t.necessary}</p>
                    <p className="text-xs text-[#9a938c] mt-0.5">{t.necessaryDesc}</p>
                  </div>
                </div>
                <span className="shrink-0 text-[10px] font-bold px-2 py-1 rounded-full bg-green-500/15 border border-green-500/30 text-green-300">{t.alwaysActive}</span>
              </div>

              {/* Analytics */}
              <div className="flex items-start justify-between gap-3 rounded-xl border border-white/10 bg-white/[0.03] p-3.5">
                <div className="flex items-start gap-3">
                  <BarChart3 className="w-5 h-5 text-[#e5a962] mt-0.5" />
                  <div>
                    <p className="text-sm font-semibold text-white">{t.analytics}</p>
                    <p className="text-xs text-[#9a938c] mt-0.5">{t.analyticsDesc}</p>
                  </div>
                </div>
                <Toggle checked={analytics} onChange={setAnalytics} label={t.analytics} />
              </div>

              {/* Marketing */}
              <div className="flex items-start justify-between gap-3 rounded-xl border border-white/10 bg-white/[0.03] p-3.5">
                <div className="flex items-start gap-3">
                  <Megaphone className="w-5 h-5 text-[#e5a962] mt-0.5" />
                  <div>
                    <p className="text-sm font-semibold text-white">{t.marketing}</p>
                    <p className="text-xs text-[#9a938c] mt-0.5">{t.marketingDesc}</p>
                  </div>
                </div>
                <Toggle checked={marketing} onChange={setMarketing} label={t.marketing} />
              </div>
            </div>

            <div className="flex flex-wrap gap-2 mt-5">
              <button onClick={savePrefs} className="flex-1 min-w-[140px] px-4 py-2.5 rounded-xl bg-[#e5a962] hover:bg-[#d4944d] text-[#0c0c0e] text-sm font-bold transition inline-flex items-center justify-center gap-1.5">
                <Check className="w-4 h-4" /> {t.save}
              </button>
              <button onClick={acceptAll} className="px-4 py-2.5 rounded-xl bg-white/5 hover:bg-white/10 border border-white/15 text-white text-sm font-semibold transition">
                {t.acceptAll}
              </button>
              <button onClick={onlyNecessary} className="px-4 py-2.5 rounded-xl bg-transparent hover:bg-white/5 text-white/70 text-sm font-semibold transition">
                {t.onlyNecessary}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

const Toggle: React.FC<{ checked: boolean; onChange: (v: boolean) => void; label: string }> = ({ checked, onChange, label }) => (
  <button
    type="button"
    role="switch"
    aria-checked={checked}
    aria-label={label}
    onClick={() => onChange(!checked)}
    className={`shrink-0 relative w-11 h-6 rounded-full transition-colors ${checked ? 'bg-[#e5a962]' : 'bg-white/20'}`}
  >
    <span className={`absolute top-0.5 left-0.5 w-5 h-5 rounded-full bg-white shadow transition-transform ${checked ? 'translate-x-5' : ''}`} />
  </button>
);
