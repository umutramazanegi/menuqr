import React, { useEffect, useState } from 'react';
import { SiteLang } from '../i18n/site';
import { COOKIE_KEY } from './CookieConsent';

const SUPPORT_LABELS: Record<SiteLang, string> = {
  TR: 'WhatsApp Destek',
  EN: 'WhatsApp Support',
  DE: 'WhatsApp-Support',
  RU: 'Поддержка WhatsApp',
  AR: 'دعم واتساب',
};

const FALLBACK_NUMBER = '905000000000';
const DEFAULT_MESSAGE = 'Merhaba, Polimersoft hakkında bilgi almak istiyorum.';

interface Props {
  lang: SiteLang;
}

export const WhatsAppSupport: React.FC<Props> = ({ lang }) => {
  const [number, setNumber] = useState('');
  const [bannerVisible, setBannerVisible] = useState(false);

  // Numarayı SiteSettings tablosundan (Süper Admin paneli) dinamik çek
  useEffect(() => {
    let active = true;
    fetch('/api/whatsapp')
      .then((r) => r.json())
      .then((d) => {
        if (!active) return;
        setNumber(String(d?.number || '').replace(/\D/g, ''));
      })
      .catch(() => { /* varsayılan numara kullanılır */ });
    return () => { active = false; };
  }, []);

  // Çerez banner'ı görünürken butonun üstüne binmemesi için konumu yukarı kaydır
  useEffect(() => {
    const check = () => {
      try {
        setBannerVisible(!localStorage.getItem(COOKIE_KEY));
      } catch {
        setBannerVisible(false);
      }
    };
    check();
    const timer = window.setInterval(check, 1200);
    window.addEventListener('storage', check);
    window.addEventListener('focus', check);
    return () => {
      window.clearInterval(timer);
      window.removeEventListener('storage', check);
      window.removeEventListener('focus', check);
    };
  }, []);

  const dial = number || FALLBACK_NUMBER;
  const href = `https://wa.me/${dial}?text=${encodeURIComponent(DEFAULT_MESSAGE)}`;
  const label = SUPPORT_LABELS[lang] || SUPPORT_LABELS.TR;
  const rtl = lang === 'AR';

  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      aria-label={label}
      dir="ltr"
      className={`group fixed right-4 sm:right-6 z-50 flex items-center rounded-full bg-[#25D366] text-white shadow-lg shadow-[#25D366]/40 ring-1 ring-white/20 transition-[bottom,transform,box-shadow] duration-300 hover:scale-105 hover:shadow-[0_10px_35px_rgba(37,211,102,0.55)] ${rtl ? 'flex-row-reverse' : ''}`}
      style={{ bottom: bannerVisible ? '15.5rem' : '1.5rem' }}
    >
      {/* Hover ile açılan etiket */}
      <span
        className={`max-w-0 overflow-hidden whitespace-nowrap opacity-0 text-sm font-semibold transition-all duration-300 group-hover:max-w-[220px] group-hover:opacity-100 ${
          rtl ? 'group-hover:pl-0 group-hover:pr-4' : 'group-hover:pl-4'
        }`}
      >
        {label}
      </span>

      {/* İkon */}
      <span className="relative flex h-14 w-14 shrink-0 items-center justify-center">
        <span className="pointer-events-none absolute inset-0 rounded-full bg-[#25D366] opacity-60 motion-safe:animate-ping" style={{ animationDuration: '2.5s' }} />
        <svg
          viewBox="0 0 32 32"
          className="relative h-7 w-7 fill-current drop-shadow-sm"
          aria-hidden="true"
        >
          <path d="M16.04 3C8.87 3 3.05 8.82 3.05 15.99c0 2.29.6 4.53 1.74 6.5L3 29l6.69-1.75a12.96 12.96 0 0 0 6.35 1.65h.01c7.16 0 12.99-5.82 12.99-12.99 0-3.47-1.35-6.73-3.8-9.18A12.9 12.9 0 0 0 16.04 3zm0 23.72h-.01a10.8 10.8 0 0 1-5.5-1.51l-.39-.23-4.06 1.06 1.09-3.96-.26-.41a10.75 10.75 0 0 1-1.65-5.74c0-5.95 4.84-10.79 10.79-10.79 2.88 0 5.59 1.12 7.62 3.16a10.72 10.72 0 0 1 3.16 7.63c0 5.95-4.84 10.79-10.79 10.79zm5.92-8.08c-.32-.16-1.92-.95-2.22-1.06-.3-.11-.51-.16-.73.16-.21.32-.84 1.06-1.03 1.27-.19.21-.38.24-.7.08-.32-.16-1.37-.5-2.6-1.61-.96-.86-1.61-1.92-1.8-2.24-.19-.32-.02-.5.14-.66.14-.14.32-.37.48-.56.16-.19.21-.32.32-.53.11-.21.05-.4-.03-.56-.08-.16-.73-1.75-1-2.4-.26-.63-.53-.55-.73-.56-.19-.01-.4-.01-.61-.01-.21 0-.56.08-.85.4-.29.32-1.12 1.09-1.12 2.66s1.14 3.09 1.3 3.3c.16.21 2.25 3.43 5.45 4.81.76.33 1.36.53 1.82.68.77.24 1.46.21 2.01.13.61-.09 1.92-.78 2.19-1.54.27-.76.27-1.4.19-1.54-.08-.14-.29-.22-.61-.38z" />
        </svg>
      </span>
    </a>
  );
};
