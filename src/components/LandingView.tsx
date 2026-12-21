import React from 'react';
import { ChefHat, QrCode, Smartphone, BarChart3, ShieldCheck, ArrowRight, Star, Zap, ChevronRight, LayoutDashboard, Layers, Bell, Languages, CreditCard, Image as ImageIcon, Mail, Cookie, Globe, Check, X, MessageCircle } from 'lucide-react';
import { motion, useScroll, useTransform } from 'motion/react';
import { SiteLang, SITE_LANGS, siteUI } from '../i18n/site';
import { openCookieSettings } from './CookieConsent';
import { WhatsAppSupport } from './WhatsAppSupport';
import { buildPlanLeadMessage, newLeadRef, waUrl } from '../utils/whatsapp';

interface LandingProps {
  onOpenAdmin: () => void;
  lang: SiteLang;
  onSelectLang: (lang: SiteLang) => void;
}

export const LandingView: React.FC<LandingProps> = ({ onOpenAdmin, lang, onSelectLang }) => {
  const ui = siteUI[lang];
  const L = ui.landing;
  const P = L.pricing;
  const rtl = lang === 'AR';
  const [waNumber, setWaNumber] = React.useState<string>('');
  const leadRef = React.useRef<string>(newLeadRef());
  React.useEffect(() => {
    fetch('/api/whatsapp')
      .then((r) => r.json())
      .then((d) => setWaNumber((d?.number || '').replace(/[^\d]/g, '')))
      .catch(() => {});
  }, []);
  const waLink = (plan: { key: string; name: string; period: string }) => {
    const message = buildPlanLeadMessage({
      lang,
      planKey: plan.key,
      planName: plan.name,
      planPeriod: plan.period,
      ref: leadRef.current,
      url: typeof window !== 'undefined' ? window.location.href : '',
    });
    return waUrl(waNumber, message);
  };
  const { scrollY } = useScroll();
  const y1 = useTransform(scrollY, [0, 1000], [0, 200]);
  const y2 = useTransform(scrollY, [0, 1000], [0, -200]);
  
  return (
    <div className="min-h-screen bg-[#050507] text-white selection:bg-[#e5a962]/30 selection:text-[#f5e6d3] overflow-hidden font-inter relative">
      
      {/* 3D Ambient Background */}
      <div className="fixed inset-0 z-0 pointer-events-none">
        <div className="absolute top-[-20%] left-[-10%] w-[50%] h-[50%] bg-[#e5a962]/20 rounded-full blur-[120px] mix-blend-screen" />
        <div className="absolute bottom-[-20%] right-[-10%] w-[60%] h-[60%] bg-[#b37a3c]/10 rounded-full blur-[150px] mix-blend-screen" />
        <div className="absolute top-[40%] left-[60%] w-[30%] h-[30%] bg-[#8c847d]/10 rounded-full blur-[100px]" />
      </div>

      <div className="relative z-10">
        {/* Navbar - Glassmorphism */}
        <nav className="fixed top-0 left-0 right-0 z-50 border-b border-white/5 bg-[#050507]/70 backdrop-blur-xl">
          <div className="flex items-center justify-between gap-2 px-4 sm:px-6 py-3 sm:py-4 max-w-7xl mx-auto">
            <div className="flex items-center gap-2.5 sm:gap-3 min-w-0">
              <div className="w-9 h-9 sm:w-10 sm:h-10 shrink-0 rounded-xl bg-gradient-to-br from-[#e5a962] to-[#b37a3c] flex items-center justify-center shadow-[0_0_20px_rgba(229,169,98,0.3)]">
                <ChefHat className="w-5 h-5 sm:w-6 sm:h-6 text-[#050507]" />
              </div>
              <div className="leading-tight min-w-0">
                <span className="font-cinzel text-lg sm:text-2xl font-bold tracking-wider text-transparent bg-clip-text bg-gradient-to-r from-[#f5e6d3] to-[#d4c3af]">Polimersoft</span>
                <span className="block text-[8px] sm:text-[10px] uppercase tracking-[0.16em] sm:tracking-[0.2em] text-[#e5a962] font-semibold truncate">{ui.tagline}</span>
              </div>
            </div>
            <div className="flex items-center gap-2 shrink-0">
              <button onClick={onOpenAdmin} className="group relative px-3.5 sm:px-6 py-2.5 rounded-xl bg-white/5 hover:bg-white/10 text-xs sm:text-sm font-semibold transition-all border border-white/10 overflow-hidden whitespace-nowrap">
                <span className="relative z-10 flex items-center gap-1.5 sm:gap-2">
                  {ui.nav.login}
                  <ChevronRight className="w-3.5 h-3.5 sm:w-4 sm:h-4 group-hover:translate-x-1 transition-transform rtl:rotate-180" />
                </span>
                <div className="absolute inset-0 bg-gradient-to-r from-[#e5a962]/20 to-transparent translate-x-[-100%] group-hover:translate-x-0 transition-transform duration-500" />
              </button>
            </div>
          </div>
        </nav>

        {/* Floating language switcher */}
        <div className="fixed top-[62px] sm:top-[84px] right-3 sm:right-4 z-40 origin-top-right scale-90 sm:scale-100">
          <div dir="ltr" className="flex items-center gap-0.5 rounded-xl border border-white/10 bg-[#0b0b0f]/85 backdrop-blur-xl p-1 shadow-lg">
            {SITE_LANGS.map((l) => (
              <button
                key={l.code}
                onClick={() => onSelectLang(l.code)}
                title={l.label}
                className={`px-1.5 sm:px-2 py-1 rounded-lg text-[10px] sm:text-[11px] font-bold transition ${lang === l.code ? 'bg-[#e5a962] text-[#08080b]' : 'text-white/60 hover:text-white hover:bg-white/10'}`}
              >
                {l.code}
              </button>
            ))}
          </div>
        </div>

        {/* Hero Section */}
        <main className="max-w-7xl mx-auto px-4 sm:px-6 pt-28 sm:pt-32 lg:pt-40 pb-16 sm:pb-20 lg:pb-32">
          <div className="grid lg:grid-cols-2 gap-10 lg:gap-8 items-center">
            
            {/* Left Copy */}
            <div className="space-y-6 sm:space-y-8 relative z-20 text-center lg:text-start">
              <motion.div
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.6, ease: "easeOut" }}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-[#e5a962]/10 border border-[#e5a962]/20 backdrop-blur-md"
              >
                <Star className="w-4 h-4 text-[#e5a962]" fill="currentColor" />
                <span className="text-[#e5a962] text-xs sm:text-sm font-bold tracking-wide uppercase">{L.heroBadge}</span>
              </motion.div>
              
              <motion.h1 
                initial={{ opacity: 0, y: 30 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.8, delay: 0.1, ease: "easeOut" }}
                className="text-4xl sm:text-5xl md:text-7xl font-cinzel font-bold text-white leading-[1.12]"
              >
                {L.heroTitle1} <br />
                <span className="relative inline-block mt-2">
                  <span className="absolute -inset-2 bg-gradient-to-r from-[#e5a962]/20 to-[#b37a3c]/20 blur-xl rounded-full" />
                  <span className="relative text-transparent bg-clip-text bg-gradient-to-r from-[#e5a962] via-[#f7d6a5] to-[#b37a3c] drop-shadow-sm">
                    {L.heroHighlight}
                  </span>
                </span>
              </motion.h1>
              
              <motion.p 
                initial={{ opacity: 0, y: 30 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.8, delay: 0.2, ease: "easeOut" }}
                className="text-[#a19a93] text-base sm:text-lg md:text-xl max-w-xl mx-auto lg:mx-0 leading-relaxed"
              >
                {L.heroDesc}
              </motion.p>
              
              <motion.div 
                initial={{ opacity: 0, y: 30 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.8, delay: 0.3, ease: "easeOut" }}
                className="flex flex-col sm:flex-row items-center gap-3 sm:gap-5 pt-2 sm:pt-4"
              >
                <button onClick={onOpenAdmin} className="group w-full sm:w-auto px-8 py-3.5 sm:py-4 rounded-2xl bg-gradient-to-r from-[#e5a962] to-[#b37a3c] text-[#050507] font-bold text-base sm:text-lg hover:shadow-[0_0_30px_rgba(229,169,98,0.4)] transition-all flex items-center justify-center gap-2 hover:scale-105 duration-300">
                  <LayoutDashboard className="w-5 h-5" />
                  {L.ctaPanel}
                </button>
                <a href="/kayit" className="group w-full sm:w-auto px-8 py-3.5 sm:py-4 rounded-2xl bg-emerald-500/90 hover:bg-emerald-500 text-white font-bold text-base sm:text-lg transition-all flex items-center justify-center gap-2 shadow-[0_0_20px_rgba(16,185,129,0.3)]">
                  {L.ctaTrial}
                </a>
                <a href="#features" className="group w-full sm:w-auto px-8 py-3.5 sm:py-4 rounded-2xl bg-white/5 backdrop-blur-md text-white font-bold text-base sm:text-lg hover:bg-white/10 transition-all border border-white/10 flex items-center justify-center gap-2">
                  {L.ctaFeatures}
                  <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform rtl:rotate-180" />
                </a>
              </motion.div>
            </div>

            {/* Right 3D Visual Concept */}
            <motion.div 
              style={{ y: y1 }}
              className="relative z-10 lg:h-[600px] flex items-center justify-center perspective-[1000px]"
            >
              {/* Main 3D Card / Device */}
              <motion.div 
                initial={{ opacity: 0, rotateY: 30, rotateX: 10, scale: 0.8 }}
                animate={{ opacity: 1, rotateY: -5, rotateX: 5, scale: 1 }}
                transition={{ duration: 1.5, ease: "easeOut" }}
                className="relative w-full max-w-sm aspect-[9/19] rounded-[2.5rem] bg-gradient-to-br from-[#1a1820] to-[#0c0c0e] border border-white/10 shadow-2xl p-2 preserve-3d"
                style={{ transformStyle: 'preserve-3d', boxShadow: '0 30px 60px -15px rgba(0,0,0,0.8), 0 0 40px -10px rgba(229,169,98,0.2)' }}
              >
                <div className="absolute inset-0 rounded-[2.3rem] border border-white/5 pointer-events-none" />
                
                {/* Screen Content */}
                <div className="w-full h-full bg-[#050507] rounded-[2rem] overflow-hidden flex flex-col relative">
                  <div className="absolute top-0 left-1/2 -translate-x-1/2 w-32 h-6 bg-[#1a1820] rounded-b-3xl z-20" />
                  
                  {/* Mock Menu Header */}
                  <div className="h-48 bg-gradient-to-b from-[#e5a962]/20 to-transparent relative p-6 flex flex-col justify-end">
                    <div className="absolute inset-0 bg-[url('https://images.unsplash.com/photo-1514933651103-005eec06c04b?q=80&w=800&auto=format&fit=crop')] bg-cover bg-center opacity-30 mix-blend-overlay" />
                    <h3 className="font-cinzel text-2xl font-bold relative z-10 text-white">Polimersoft</h3>
                    <p className="text-sm text-[#e5a962] font-semibold relative z-10">{L.mockSpecial}</p>
                  </div>
                  
                  {/* Mock Menu Items */}
                  <div className="flex-1 p-4 space-y-4">
                    {[1, 2, 3].map((i) => (
                      <div key={i} className="flex gap-3 bg-white/5 p-3 rounded-2xl border border-white/5">
                        <div className="w-16 h-16 rounded-xl bg-white/10 flex-shrink-0" />
                        <div className="flex-1 space-y-2 py-1">
                          <div className="h-3 w-3/4 bg-white/20 rounded-full" />
                          <div className="h-2 w-1/2 bg-white/10 rounded-full" />
                          <div className="h-3 w-1/4 bg-[#e5a962] rounded-full mt-2" />
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Floating Elements (3D Popouts) */}
                <motion.div 
                  animate={{ y: [0, -15, 0], rotateZ: [0, 5, 0] }}
                  transition={{ repeat: Infinity, duration: 4, ease: "easeInOut" }}
                  className="absolute -right-2 sm:-right-12 top-16 sm:top-20 bg-[#1a1820] p-3 sm:p-4 rounded-2xl border border-[#e5a962]/30 shadow-2xl backdrop-blur-xl flex items-center gap-2.5 sm:gap-4 scale-90 sm:scale-100 origin-right"
                  style={{ transform: 'translateZ(50px)' }}
                >
                  <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-full bg-[#e5a962]/20 flex items-center justify-center shrink-0">
                    <QrCode className="w-4 h-4 sm:w-5 sm:h-5 text-[#e5a962]" />
                  </div>
                  <div className="whitespace-nowrap">
                    <p className="text-[10px] sm:text-xs text-white/60 font-semibold">{L.mockTable}</p>
                    <p className="text-xs sm:text-sm text-white font-bold">{L.mockScanned}</p>
                  </div>
                </motion.div>

                <motion.div 
                  animate={{ y: [0, 15, 0], rotateZ: [0, -5, 0] }}
                  transition={{ repeat: Infinity, duration: 5, ease: "easeInOut", delay: 1 }}
                  className="absolute -left-2 sm:-left-16 bottom-24 sm:bottom-32 bg-gradient-to-r from-[#e5a962] to-[#b37a3c] p-3 sm:p-4 rounded-2xl shadow-[0_10px_30px_rgba(229,169,98,0.4)] flex items-center gap-2.5 sm:gap-3 scale-90 sm:scale-100 origin-left"
                  style={{ transform: 'translateZ(80px)' }}
                >
                  <div className="w-7 h-7 sm:w-8 sm:h-8 rounded-full bg-black/20 flex items-center justify-center shrink-0">
                    <Zap className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-white" />
                  </div>
                  <div className="whitespace-nowrap">
                    <p className="text-xs sm:text-sm text-black font-bold leading-tight">{L.mockNewOrder}</p>
                    <p className="text-[10px] sm:text-xs text-black/70 font-semibold">₺450.00</p>
                  </div>
                </motion.div>
                
              </motion.div>
            </motion.div>
          </div>
        </main>

        {/* Bento Grid Features */}
        <section id="features" className="relative z-20 max-w-7xl mx-auto px-4 sm:px-6 py-16 sm:py-24 lg:py-32">
          <div className="text-center mb-12 sm:mb-16 lg:mb-20 space-y-4">
            <span className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-[#e5a962]/10 border border-[#e5a962]/20 text-[#e5a962] text-[11px] sm:text-xs font-bold tracking-widest uppercase">
              <Zap className="w-3.5 h-3.5" /> {L.featuresBadge}
            </span>
            <h2 className="text-3xl sm:text-4xl md:text-5xl font-cinzel font-bold text-white px-2">
              {L.featuresTitle} <span className="text-[#e5a962]">{L.featuresHighlight}</span>
            </h2>
            <p className="text-[#a19a93] text-base sm:text-lg max-w-2xl mx-auto px-2">
              {L.featuresSub}
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 sm:gap-6">
            <div className="md:col-span-2 group">
              <FeatureCard
                icon={Smartphone}
                title={L.features[0].title}
                desc={L.features[0].desc}
                large
              />
            </div>
            <FeatureCard icon={BarChart3} title={L.features[1].title} desc={L.features[1].desc} />
            <FeatureCard icon={QrCode} title={L.features[2].title} desc={L.features[2].desc} />
            <FeatureCard icon={Bell} title={L.features[3].title} desc={L.features[3].desc} />
            <FeatureCard icon={Layers} title={L.features[4].title} desc={L.features[4].desc} />
            <FeatureCard icon={Languages} title={L.features[5].title} desc={L.features[5].desc} />
            <FeatureCard icon={ImageIcon} title={L.features[6].title} desc={L.features[6].desc} />
            <FeatureCard icon={ShieldCheck} title={L.features[7].title} desc={L.features[7].desc} />
            <FeatureCard icon={CreditCard} title={L.features[8].title} desc={L.features[8].desc} />
            <div className="relative group overflow-hidden rounded-[2rem] bg-gradient-to-br from-[#1a1820] to-[#0c0c0e] border border-[#e5a962]/20 p-8 flex flex-col justify-center items-center text-center min-h-[250px] shadow-2xl hover:border-[#e5a962]/60 transition-colors">
              <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(229,169,98,0.15)_0%,transparent_70%)] opacity-0 group-hover:opacity-100 transition-opacity duration-700" />
              <div className="relative z-10 space-y-6">
                <h3 className="text-2xl font-bold text-white font-cinzel">{L.ctaCardTitle}</h3>
                <p className="text-sm text-[#a19a93]">{L.ctaCardDesc}</p>
                <a href="/kayit" className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-[#e5a962] text-black font-bold hover:scale-105 transition-transform shadow-[0_0_20px_rgba(229,169,98,0.3)]">
                  {L.ctaCardButton}
                  <ArrowRight className="w-4 h-4 rtl:rotate-180" />
                </a>
              </div>
            </div>
          </div>
        </section>

        {/* Pricing */}
        <section id="pricing" className="relative z-20 max-w-7xl mx-auto px-4 sm:px-6 py-16 sm:py-24">
          <div className="text-center mb-12 sm:mb-16 space-y-4">
            <span className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-[#e5a962]/10 border border-[#e5a962]/20 text-[#e5a962] text-[11px] sm:text-xs font-bold tracking-widest uppercase">
              <CreditCard className="w-3.5 h-3.5" /> {P.badge}
            </span>
            <h2 className="text-3xl sm:text-4xl md:text-5xl font-cinzel font-bold text-white px-2">
              {P.title} <span className="text-[#e5a962]">{P.highlight}</span>
            </h2>
            <p className="text-[#a19a93] text-base sm:text-lg max-w-2xl mx-auto px-2">{P.subtitle}</p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4 items-stretch">
            {P.plans.map((plan, idx) => {
              const featured = idx === 2; // 3 Aylık öne çıkan
              return (
                <div
                  key={plan.key}
                  className={`relative flex flex-col rounded-2xl border p-5 transition-all duration-300 ${
                    featured
                      ? 'bg-gradient-to-b from-[#211a10] to-[#14110c] border-[#e5a962]/60 shadow-[0_0_40px_rgba(229,169,98,0.18)] lg:-mt-3 lg:mb-3'
                      : 'bg-[#111017] border-white/10 hover:border-[#e5a962]/40'
                  }`}
                >
                  {featured && (
                    <div className="absolute -top-3 left-1/2 -translate-x-1/2 px-3 py-1 rounded-full bg-[#e5a962] text-[#0b0a08] text-[10px] font-extrabold tracking-wider uppercase whitespace-nowrap shadow">
                      {P.popular}
                    </div>
                  )}
                  <div className="mb-3">
                    <h3 className="font-cinzel text-lg font-bold text-[#f5e6d3]">{plan.name}</h3>
                    <p className="text-[11px] text-[#8c847d] mt-1 min-h-[30px]">{plan.desc}</p>
                  </div>
                  <div className="mb-3 flex items-baseline gap-1">
                    <span className={`font-bold ${plan.key === 'trial' ? 'text-3xl text-emerald-400' : 'text-xl sm:text-2xl text-[#e5a962]'}`}>
                      {plan.price}
                    </span>
                    <span className="text-[11px] text-[#8c847d]">{plan.period}</span>
                  </div>
                  <div className="mb-4 rounded-lg bg-white/[0.04] border border-white/10 px-2.5 py-1.5 text-[10.5px] font-semibold text-[#d5cec6]">
                    {plan.limits}
                  </div>
                  <ul className="space-y-2 mb-5 flex-1">
                    {plan.features.map((f) => (
                      <li key={f.label} className="flex items-start gap-1.5 text-[11.5px] leading-snug">
                        {f.included ? (
                          <Check className="w-3.5 h-3.5 text-emerald-400 mt-0.5 shrink-0" />
                        ) : (
                          <X className="w-3.5 h-3.5 text-red-400/60 mt-0.5 shrink-0" />
                        )}
                        <span className={f.included ? 'text-[#c8c0b6]' : 'text-[#6f6862]'}>{f.label}</span>
                      </li>
                    ))}
                  </ul>
                  {plan.key === 'trial' ? (
                    <a
                      href="/kayit"
                      className="w-full inline-flex items-center justify-center gap-1.5 py-2.5 rounded-xl bg-emerald-500/90 hover:bg-emerald-500 text-white text-xs font-bold transition"
                    >
                      {plan.cta}
                    </a>
                  ) : (
                    <a
                      href={waLink(plan)}
                      target="_blank"
                      rel="noopener noreferrer"
                      className={`w-full inline-flex items-center justify-center gap-1.5 py-2.5 rounded-xl text-xs font-bold transition ${
                        featured
                          ? 'bg-gradient-to-r from-[#e5a962] to-[#b37a3c] text-[#0b0a08] hover:brightness-110'
                          : 'bg-[#25D366]/90 hover:bg-[#25D366] text-[#05321a]'
                      }`}
                    >
                      <MessageCircle className="w-3.5 h-3.5" />
                      {plan.cta}
                    </a>
                  )}
                </div>
              );
            })}
          </div>
          <p className="text-center text-[11px] text-[#6f6862] mt-6 max-w-2xl mx-auto">{P.note}</p>
          <div className="mx-auto mt-5 max-w-3xl rounded-2xl border border-[#e5a962]/20 bg-[#14131b] p-4 text-center text-[11px] leading-relaxed text-[#a49d95]">
            <strong className="text-[#f5e6d3]">Ön Bilgilendirme:</strong> Paket fiyatlarına KDV dahildir; fiyatlar TL cinsindendir. Hizmet dijitaldir, ödeme onaylandığında lisans hesabınıza elektronik olarak tanımlanır. 6502 sayılı Kanun m.15/1-ğ uyarınca dijital hizmetin ifasına başlandığı anda cayma hakkı kullanılamaz; ifaya başlanmamışsa 14 gün içinde iade edilir. Abonelik süre sonunda otomatik yenilenmez; talebiniz üzerine uzatılır. Ayrıntılar için{' '}
            <a href="/kvkk" target="_blank" rel="noreferrer" className="font-semibold text-[#e5a962] underline underline-offset-2">KVKK ve Ön Bilgilendirme</a> metnine bakın.
          </div>
        </section>

        {/* Pre-Footer / Brand Band (Bottom CTA) */}
        <section className="relative z-20 px-4 sm:px-6 pb-16 sm:pb-24">
          <div className="max-w-7xl mx-auto">
            <div className="relative overflow-hidden rounded-[2rem] sm:rounded-[2.5rem] border border-[#e5a962]/25 bg-gradient-to-br from-[#1a140c] via-[#12100c] to-[#0a0908] px-5 py-10 sm:px-10 sm:py-14 lg:px-14">
              {/* glows */}
              <div className="pointer-events-none absolute inset-0">
                <div className="absolute -top-24 -left-16 w-72 h-72 sm:w-96 sm:h-96 rounded-full bg-[#e5a962]/20 blur-[110px]" />
                <div className="absolute -bottom-28 -right-16 w-72 h-72 sm:w-96 sm:h-96 rounded-full bg-[#b37a3c]/15 blur-[120px]" />
                <div className="absolute inset-0 opacity-[0.05] [background-image:linear-gradient(#fff_1px,transparent_1px),linear-gradient(90deg,#fff_1px,transparent_1px)] [background-size:40px_40px]" />
              </div>

              <div className="relative grid lg:grid-cols-[1.3fr_1fr] gap-8 lg:gap-12 items-center">
                {/* Left: brand + copy */}
                <div className="text-center lg:text-start">
                  <div className="inline-flex items-center gap-2.5 mb-5">
                    <div className="w-11 h-11 sm:w-12 sm:h-12 rounded-2xl bg-gradient-to-br from-[#e5a962] to-[#b37a3c] flex items-center justify-center shadow-[0_0_28px_rgba(229,169,98,0.45)]">
                      <ChefHat className="w-6 h-6 text-[#0b0a08]" />
                    </div>
                    <div className="leading-tight text-start">
                      <div className="font-cinzel text-xl sm:text-2xl font-bold tracking-wide text-transparent bg-clip-text bg-gradient-to-r from-[#f7e9d6] to-[#d4c3af]">Polimersoft</div>
                      <div className="text-[9px] sm:text-[10px] uppercase tracking-[0.2em] text-[#e5a962] font-semibold">{L.preFooter.badge}</div>
                    </div>
                  </div>

                  <h2 className="font-cinzel font-bold text-white leading-[1.15] text-[1.75rem] sm:text-4xl lg:text-[2.6rem]">
                    {L.preFooter.title}{' '}
                    <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#e5a962] via-[#f7d6a5] to-[#b37a3c]">{L.preFooter.highlight}</span>
                  </h2>
                  <p className="mt-4 text-[#b4ada5] text-sm sm:text-base leading-relaxed max-w-2xl mx-auto lg:mx-0">
                    {L.preFooter.desc}
                  </p>

                  <div className="mt-7 flex flex-col sm:flex-row items-stretch sm:items-center gap-3 sm:gap-4">
                    <a href="/kayit" className="inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-xl bg-gradient-to-r from-[#e5a962] to-[#b37a3c] text-[#0b0a08] font-bold text-sm sm:text-base hover:shadow-[0_0_30px_rgba(229,169,98,0.45)] hover:scale-[1.03] transition-all">
                      {L.preFooter.primary}
                      <ArrowRight className="w-4 h-4 rtl:rotate-180" />
                    </a>
                    <button onClick={onOpenAdmin} className="inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-xl bg-white/5 hover:bg-white/10 border border-white/15 text-white font-semibold text-sm sm:text-base transition">
                      <LayoutDashboard className="w-4 h-4" />
                      {L.preFooter.secondary}
                    </button>
                  </div>
                </div>

                {/* Right: stats */}
                <div className="grid grid-cols-3 gap-2.5 sm:gap-4">
                  {L.preFooter.stats.map((s) => (
                    <div key={s.label} className="rounded-2xl border border-white/10 bg-white/[0.04] backdrop-blur-sm px-2.5 py-4 sm:p-5 text-center">
                      <div className="font-cinzel font-bold text-[#e5a962] text-base sm:text-2xl leading-tight">{s.value}</div>
                      <div className="text-[10px] sm:text-xs text-[#8f877f] mt-1.5 leading-snug">{s.label}</div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Footer */}
        <footer className="relative z-20 border-t border-white/10 bg-[#060609]/60">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 pt-12 sm:pt-16 pb-8">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-[1.6fr_1fr_1fr_1.2fr] gap-9 sm:gap-10">
              {/* Brand */}
              <div className="sm:col-span-2 lg:col-span-1">
                <div className="flex items-center gap-2.5 mb-4">
                  <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-[#e5a962] to-[#b37a3c] flex items-center justify-center">
                    <ChefHat className="w-5 h-5 text-[#0b0a08]" />
                  </div>
                  <span className="font-cinzel text-xl font-bold text-white tracking-wide">Polimersoft</span>
                </div>
                <p className="text-sm text-[#8c847d] leading-relaxed max-w-sm">{L.siteFooter.about}</p>
                {/* Language mini-switcher */}
                <div className="mt-5 inline-flex items-center gap-1 rounded-xl border border-white/10 bg-white/[0.03] p-1">
                  <Globe className="w-3.5 h-3.5 text-[#8c847d] mx-1.5" />
                  {SITE_LANGS.map((l) => (
                    <button
                      key={l.code}
                      onClick={() => onSelectLang(l.code)}
                      title={l.label}
                      className={`px-2 py-1 rounded-lg text-[11px] font-bold transition ${lang === l.code ? 'bg-[#e5a962] text-[#08080b]' : 'text-white/60 hover:text-white hover:bg-white/10'}`}
                    >
                      {l.code}
                    </button>
                  ))}
                </div>
              </div>

              {/* Product */}
              <div>
                <h4 className="text-[11px] font-bold uppercase tracking-[0.15em] text-[#e5a962] mb-4">{L.siteFooter.product}</h4>
                <ul className="space-y-2.5 text-sm">
                  <li><a href="#features" className="text-[#a49d95] hover:text-white transition">{L.siteFooter.features}</a></li>
                  <li><a href="#pricing" className="text-[#a49d95] hover:text-white transition">{P.badge}</a></li>
                  <li><a href="/kayit" className="text-[#a49d95] hover:text-white transition">{L.siteFooter.register}</a></li>
                  <li><button onClick={onOpenAdmin} className="text-[#a49d95] hover:text-white transition">{L.siteFooter.admin}</button></li>
                </ul>
              </div>

              {/* Legal */}
              <div>
                <h4 className="text-[11px] font-bold uppercase tracking-[0.15em] text-[#e5a962] mb-4">{L.siteFooter.legal}</h4>
                <ul className="space-y-2.5 text-sm">
                  <li><a href="/kvkk" className="text-[#a49d95] hover:text-white transition">{ui.footer.kvkk}</a></li>
                  <li><a href="/cerez-politikasi" className="text-[#a49d95] hover:text-white transition">{ui.footer.cookiePolicy}</a></li>
                  <li><a href="/gizlilik-politikasi" className="text-[#a49d95] hover:text-white transition">{ui.footer.privacy}</a></li>
                  <li><a href="/kullanim-kosullari" className="text-[#a49d95] hover:text-white transition">{ui.footer.terms}</a></li>
                </ul>
              </div>

              {/* Contact */}
              <div>
                <h4 className="text-[11px] font-bold uppercase tracking-[0.15em] text-[#e5a962] mb-4">{L.siteFooter.contact}</h4>
                <p className="text-sm text-[#8c847d] mb-3">{L.siteFooter.contactNote}</p>
                <div className="space-y-2 text-sm text-[#a49d95]">
                  <p>Polimersoft</p>
                  <p>Gaziosmanpaşa, İstanbul</p>
                  <a href="tel:+905435073342" className="block hover:text-[#e5a962] transition">+90 543 507 33 42</a>
                  <a href="mailto:info@polimersoft.com" className="inline-flex items-center gap-2 hover:text-[#e5a962] transition">
                    <Mail className="w-4 h-4" />
                    info@polimersoft.com
                  </a>
                </div>
              </div>
            </div>

            {/* Bottom bar */}
            <div className="mt-10 pt-6 border-t border-white/10 flex flex-col sm:flex-row items-center justify-between gap-3">
              <p className="text-xs text-[#6f6862] text-center sm:text-start">
                &copy; {new Date().getFullYear()} Polimersoft. {ui.footer.rights}<br />
                Gaziosmanpaşa, İstanbul &middot; +90 543 507 33 42 &middot; info@polimersoft.com
              </p>
              <button onClick={() => openCookieSettings()} className="inline-flex items-center gap-1.5 text-xs text-[#8c847d] hover:text-[#e5a962] transition">
                <Cookie className="w-3.5 h-3.5" />
                {ui.footer.cookieSettings}
              </button>
            </div>
          </div>
        </footer>
      </div>

      {/* Sabit WhatsApp Destek Butonu */}
      <WhatsAppSupport lang={lang} />
    </div>
  );
};

const FeatureCard = ({ icon: Icon, title, desc, large = false }: { icon: any, title: string, desc: string, large?: boolean }) => (
  <div className={`relative overflow-hidden rounded-[2rem] bg-[#100f14] border border-white/5 p-8 transition-all duration-500 hover:border-[#e5a962]/30 hover:bg-[#15131a] hover:shadow-[0_0_40px_rgba(229,169,98,0.1)] ${large ? 'h-full flex flex-col justify-center' : ''}`}>
    {/* Subtle Glow */}
    <div className="absolute -top-20 -right-20 w-40 h-40 bg-[#e5a962]/10 blur-[50px] rounded-full pointer-events-none" />
    
    <div className="relative z-10">
      <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-[#1a1820] to-[#252331] border border-white/10 flex items-center justify-center mb-8 shadow-inner">
        <Icon className="w-7 h-7 text-[#e5a962]" />
      </div>
      <h3 className={`font-bold text-white mb-4 ${large ? 'text-3xl' : 'text-xl'}`}>{title}</h3>
      <p className={`text-[#a19a93] leading-relaxed ${large ? 'text-lg max-w-xl' : 'text-sm'}`}>{desc}</p>
    </div>
  </div>
);
