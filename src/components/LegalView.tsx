import React, { useEffect, useState } from 'react';
import { ArrowLeft, ShieldCheck, FileText, Cookie, Lock, Scale } from 'lucide-react';
import { SiteLang, LegalSlug, legalDefaults, siteUI } from '../i18n/site';

interface Props {
  slug: LegalSlug;
  lang: SiteLang;
  onBack: () => void;
  onSelectLang: (lang: SiteLang) => void;
}

const ICONS: Record<LegalSlug, any> = {
  kvkk: ShieldCheck,
  'cerez-politikasi': Cookie,
  'gizlilik-politikasi': Lock,
  'kullanim-kosullari': Scale,
};

const OVERRIDE_KEYS: Record<LegalSlug, string> = {
  kvkk: 'kvkk_text',
  'cerez-politikasi': 'cookie_policy_text',
  'gizlilik-politikasi': 'privacy_policy_text',
  'kullanim-kosullari': 'terms_text',
};

const LANGS: SiteLang[] = ['TR', 'EN', 'AR', 'DE', 'RU'];

export const LegalView: React.FC<Props> = ({ slug, lang, onBack, onSelectLang }) => {
  const [overrides, setOverrides] = useState<Record<string, string>>({});
  const ui = siteUI[lang];
  const doc = legalDefaults[lang][slug];
  const Icon = ICONS[slug];
  const rtl = lang === 'AR';

  useEffect(() => {
    fetch('/api/legal')
      .then((r) => r.json())
      .then((d) => setOverrides(d.texts || {}))
      .catch(() => {});
    window.scrollTo({ top: 0 });
  }, [slug]);

  const override = (overrides[OVERRIDE_KEYS[slug]] || '').trim();

  return (
    <div className="min-h-screen bg-[#08080b] text-[#e9e4dd]" dir={rtl ? 'rtl' : 'ltr'}>
      <div className="fixed inset-0 z-0 pointer-events-none">
        <div className="absolute top-[-20%] left-[-10%] w-[50%] h-[50%] bg-[#e5a962]/10 rounded-full blur-[130px]" />
      </div>

      <header className="relative z-10 border-b border-white/10 bg-[#08080b]/80 backdrop-blur-xl sticky top-0">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 py-4 flex items-center justify-between gap-3">
          <button onClick={onBack} className="inline-flex items-center gap-2 text-sm font-semibold text-[#e5a962] hover:text-[#f5c278] transition">
            <ArrowLeft className="w-4 h-4 rtl:rotate-180" />
            {lang === 'TR' ? 'Geri' : lang === 'DE' ? 'Zurück' : lang === 'RU' ? 'Назад' : lang === 'AR' ? 'رجوع' : 'Back'}
          </button>
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-[#e5a962] to-[#b37a3c] flex items-center justify-center">
              <FileText className="w-4 h-4 text-[#08080b]" />
            </div>
            <span className="font-bold tracking-wide text-white">Polimersoft</span>
          </div>
          <div className="flex items-center gap-1">
            {LANGS.map((l) => (
              <button
                key={l}
                onClick={() => onSelectLang(l)}
                className={`px-2 py-1 rounded-lg text-[11px] font-bold transition ${lang === l ? 'bg-[#e5a962] text-[#08080b]' : 'text-white/60 hover:text-white hover:bg-white/10'}`}
              >
                {l}
              </button>
            ))}
          </div>
        </div>
      </header>

      <main className="relative z-10 max-w-4xl mx-auto px-4 sm:px-6 py-10 sm:py-14">
        <div className="flex items-center gap-3 mb-6">
          <div className="w-12 h-12 rounded-2xl bg-[#e5a962]/15 border border-[#e5a962]/30 text-[#e5a962] flex items-center justify-center">
            <Icon className="w-6 h-6" />
          </div>
          <div>
            <h1 className="text-2xl sm:text-3xl font-bold text-white">{doc.title}</h1>
            <p className="text-xs text-[#8c847d] mt-1">{doc.updated}</p>
          </div>
        </div>

        <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-5 sm:p-8">
          {override ? (
            <div className="space-y-4 text-sm leading-7 text-[#c8c2bb] whitespace-pre-wrap break-words">
              {override}
            </div>
          ) : (
            <div className="space-y-6">
              {doc.sections.map((s, i) => (
                <section key={i}>
                  <h2 className="text-base sm:text-lg font-bold text-[#f5e6d3] mb-1.5">{s.h}</h2>
                  <p className="text-sm leading-7 text-[#c8c2bb]">{s.p}</p>
                </section>
              ))}
            </div>
          )}
        </div>

        <p className="text-center text-[11px] text-[#6f6862] mt-8">
          &copy; {new Date().getFullYear()} Polimersoft. {ui.footer.rights}
        </p>
      </main>
    </div>
  );
};

export default LegalView;
