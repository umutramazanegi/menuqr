import React from 'react';
import { Cookie } from 'lucide-react';
import { SiteLang, siteUI } from '../i18n/site';
import { openCookieSettings } from './CookieConsent';

interface Props { lang: SiteLang; compact?: boolean }

export const LegalFooter: React.FC<Props> = ({ lang, compact }) => {
  const f = siteUI[lang].footer;
  const rtl = lang === 'AR';
  return (
    <div dir={rtl ? 'rtl' : 'ltr'} className={compact ? 'mt-6' : 'mt-10'}>
      <div className="border-t border-white/10 pt-5">
        <p className="text-center text-[12px] text-[#8c847d] mb-3">
          Polimersoft &middot; Gaziosmanpaşa, İstanbul &middot; +90 543 507 33 42 &middot; info@polimersoft.com
        </p>
        <div className="flex flex-wrap items-center justify-center gap-x-5 gap-y-2 text-[12px] text-[#8c847d]">
          <a href="/kvkk" className="hover:text-[#e5a962] transition">{f.kvkk}</a>
          <a href="/cerez-politikasi" className="hover:text-[#e5a962] transition">{f.cookiePolicy}</a>
          <a href="/gizlilik-politikasi" className="hover:text-[#e5a962] transition">{f.privacy}</a>
          <a href="/kullanim-kosullari" className="hover:text-[#e5a962] transition">{f.terms}</a>
          <button onClick={() => openCookieSettings()} className="inline-flex items-center gap-1 hover:text-[#e5a962] transition">
            <Cookie className="w-3.5 h-3.5" />
            {f.cookieSettings}
          </button>
        </div>
      </div>
    </div>
  );
};

export default LegalFooter;
