import React from 'react';
import { ChefHat, QrCode, Smartphone, BarChart3, Database, ShieldCheck, ArrowRight, Star, Zap, ChevronRight, LayoutDashboard, Layers, Bell, Languages, CreditCard, Image, Clock, Users } from 'lucide-react';
import { motion, useScroll, useTransform } from 'motion/react';
import { SiteLang, SITE_LANGS, siteUI } from '../i18n/site';
import { LegalFooter } from './LegalFooter';

interface LandingProps {
  onOpenAdmin: () => void;
  lang: SiteLang;
  onSelectLang: (lang: SiteLang) => void;
}

export const LandingView: React.FC<LandingProps> = ({ onOpenAdmin, lang, onSelectLang }) => {
  const ui = siteUI[lang];
  const rtl = lang === 'AR';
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
        <nav className="fixed top-0 left-0 right-0 z-50 border-b border-white/5 bg-[#050507]/60 backdrop-blur-xl">
          <div className="flex items-center justify-between px-6 py-4 max-w-7xl mx-auto">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-[#e5a962] to-[#b37a3c] flex items-center justify-center shadow-[0_0_20px_rgba(229,169,98,0.3)]">
                <ChefHat className="w-6 h-6 text-[#050507]" />
              </div>
              <div className="leading-tight"><span className="font-cinzel text-2xl font-bold tracking-wider text-transparent bg-clip-text bg-gradient-to-r from-[#f5e6d3] to-[#d4c3af]">Polimersoft</span><span className="block text-[10px] uppercase tracking-[0.2em] text-[#e5a962] font-semibold">Yeni Nesil QR Menü</span></div>
            </div>
            <div className="flex items-center gap-3">
              <button onClick={onOpenAdmin} className="group relative px-4 sm:px-6 py-2.5 rounded-xl bg-white/5 hover:bg-white/10 text-sm font-semibold transition-all border border-white/10 overflow-hidden">
                <span className="relative z-10 flex items-center gap-2">
                  {ui.nav.login}
                  <ChevronRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                </span>
                <div className="absolute inset-0 bg-gradient-to-r from-[#e5a962]/20 to-transparent translate-x-[-100%] group-hover:translate-x-0 transition-transform duration-500" />
              </button>
            </div>
          </div>
        </nav>

        {/* Floating language switcher (top-right) */}
        <div className="fixed top-[76px] right-4 z-50">
          <div dir="ltr" className="flex items-center gap-0.5 rounded-xl border border-white/10 bg-[#0b0b0f]/80 backdrop-blur-xl p-1 shadow-lg">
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

        {/* Hero Section */}
        <main className="max-w-7xl mx-auto px-6 pt-32 lg:pt-40 pb-20 lg:pb-32">
          <div className="grid lg:grid-cols-2 gap-12 lg:gap-8 items-center">
            
            {/* Left Copy */}
            <div className="space-y-8 relative z-20">
              <motion.div
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.6, ease: "easeOut" }}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-[#e5a962]/10 border border-[#e5a962]/20 backdrop-blur-md"
              >
                <Star className="w-4 h-4 text-[#e5a962]" fill="currentColor" />
                <span className="text-[#e5a962] text-sm font-bold tracking-wide uppercase">Yeni Nesil Deneyim</span>
              </motion.div>
              
              <motion.h1 
                initial={{ opacity: 0, y: 30 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.8, delay: 0.1, ease: "easeOut" }}
                className="text-5xl md:text-7xl font-cinzel font-bold text-white leading-[1.1]"
              >
                Restoranınızı <br />
                <span className="relative inline-block mt-2">
                  <span className="absolute -inset-2 bg-gradient-to-r from-[#e5a962]/20 to-[#b37a3c]/20 blur-xl rounded-full" />
                  <span className="relative text-transparent bg-clip-text bg-gradient-to-r from-[#e5a962] via-[#f7d6a5] to-[#b37a3c] drop-shadow-sm">
                    Geleceğe Taşıyın
                  </span>
                </span>
              </motion.h1>
              
              <motion.p 
                initial={{ opacity: 0, y: 30 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.8, delay: 0.2, ease: "easeOut" }}
                className="text-[#a19a93] text-lg md:text-xl max-w-xl leading-relaxed"
              >
                Gelişmiş dijital menü altyapısı, gerçek zamanlı sipariş yönetimi ve kesintisiz müşteri deneyimi ile restoranınızın hizmet kalitesini ve prestijini en üst seviyeye taşıyın.
              </motion.p>
              
              <motion.div 
                initial={{ opacity: 0, y: 30 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.8, delay: 0.3, ease: "easeOut" }}
                className="flex flex-col sm:flex-row items-center gap-5 pt-4"
              >
                <button onClick={onOpenAdmin} className="group w-full sm:w-auto px-8 py-4 rounded-2xl bg-gradient-to-r from-[#e5a962] to-[#b37a3c] text-[#050507] font-bold text-lg hover:shadow-[0_0_30px_rgba(229,169,98,0.4)] transition-all flex items-center justify-center gap-2 hover:scale-105 duration-300">
                  <LayoutDashboard className="w-5 h-5" />
                  Panele Git
                </button>
                <a href="/kayit" className="group w-full sm:w-auto px-8 py-4 rounded-2xl bg-emerald-500/90 hover:bg-emerald-500 text-white font-bold text-lg transition-all flex items-center justify-center gap-2 shadow-[0_0_20px_rgba(16,185,129,0.3)]">
                  7 Gün Ücretsiz Dene
                </a>
                <a href="#features" className="group w-full sm:w-auto px-8 py-4 rounded-2xl bg-white/5 backdrop-blur-md text-white font-bold text-lg hover:bg-white/10 transition-all border border-white/10 flex items-center justify-center gap-2">
                  Özellikler
                  <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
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
                    <h3 className="font-cinzel text-2xl font-bold relative z-10 text-white">SİDEM Cafe</h3>
                    <p className="text-sm text-[#e5a962] font-semibold relative z-10">Özel Lezzetler</p>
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
                  className="absolute -right-12 top-20 bg-[#1a1820] p-4 rounded-2xl border border-[#e5a962]/30 shadow-2xl backdrop-blur-xl flex items-center gap-4"
                  style={{ transform: 'translateZ(50px)' }}
                >
                  <div className="w-10 h-10 rounded-full bg-[#e5a962]/20 flex items-center justify-center">
                    <QrCode className="w-5 h-5 text-[#e5a962]" />
                  </div>
                  <div>
                    <p className="text-xs text-white/60 font-semibold">Masa 12</p>
                    <p className="text-sm text-white font-bold">QR Okutuldu</p>
                  </div>
                </motion.div>

                <motion.div 
                  animate={{ y: [0, 15, 0], rotateZ: [0, -5, 0] }}
                  transition={{ repeat: Infinity, duration: 5, ease: "easeInOut", delay: 1 }}
                  className="absolute -left-16 bottom-32 bg-gradient-to-r from-[#e5a962] to-[#b37a3c] p-4 rounded-2xl shadow-[0_10px_30px_rgba(229,169,98,0.4)] flex items-center gap-3"
                  style={{ transform: 'translateZ(80px)' }}
                >
                  <div className="w-8 h-8 rounded-full bg-black/20 flex items-center justify-center">
                    <Zap className="w-4 h-4 text-white" />
                  </div>
                  <div>
                    <p className="text-sm text-black font-bold leading-tight">Yeni Sipariş</p>
                    <p className="text-xs text-black/70 font-semibold">₺450.00</p>
                  </div>
                </motion.div>
                
              </motion.div>
            </motion.div>
          </div>
        </main>

        {/* Bento Grid Features */}
        <section id="features" className="relative z-20 max-w-7xl mx-auto px-6 py-32">
          <div className="text-center mb-20 space-y-4">
            <span className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-[#e5a962]/10 border border-[#e5a962]/20 text-[#e5a962] text-xs font-bold tracking-widest uppercase">
              <Zap className="w-3.5 h-3.5" /> Neler Sunuyoruz
            </span>
            <h2 className="text-4xl md:text-5xl font-cinzel font-bold text-white">
              Restoranınız İçin <span className="text-[#e5a962]">Eksiksiz Çözüm</span>
            </h2>
            <p className="text-[#a19a93] text-lg max-w-2xl mx-auto">
              Menüden masaya, mutfaktan raporlamaya kadar ihtiyacınız olan her şey tek bir panelde. Kurulum yok, uygulama indirme yok.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="md:col-span-2 group">
              <FeatureCard
                icon={Smartphone}
                title="Müşteri İçin Sıfır Kurulum"
                desc="Müşterileriniz masadaki QR kodu telefon kamerasıyla okutur ve uygulama indirmeden menünüze anında ulaşır. Mobil öncelikli, hızlı ve akıcı bir deneyim — beklemeden sipariş fikri, beklemeden menü."
                large
              />
            </div>
            <FeatureCard
              icon={BarChart3}
              title="Anlık Fiyat & Ürün Güncelleme"
              desc="Fiyat değiştirdiğinizde ya da bir ürünü tükendi olarak işaretlediğinizde masalardaki menü saniyesinde güncellenir. Yeniden baskı, yeniden QR — yok."
            />
            <FeatureCard
              icon={QrCode}
              title="Masa Bazlı QR Kodlar"
              desc="Her masa için ayrı QR kod üretin, PNG olarak indirin veya tek tıkla yazdırın. Masa numarası QR içine gömülür; sipariş ve garson çağrısı hangi masadan geldiği net görünür."
            />
            <FeatureCard
              icon={Bell}
              title="Garson & Hesap Çağrısı"
              desc="Müşteri tek dokunuşla garson veya hesap çağırır. Çağrılar yönetim panelinde masa bilgisiyle anlık olarak düşer; personel işi bitince tek tıkla kapatır."
            />
            <FeatureCard
              icon={Layers}
              title="Kategoriler & Sınırsız Ürün"
              desc="Sıcak içecekler, kahvaltı, tatlı, ana yemek… Kategorilerinizi ve ürünlerinizi dilediğiniz sırayla düzenleyin. Görsel, açıklama, fiyat ve öne çıkan rozetleri (Popüler, Şefin Seçimi, Yeni) yönetin."
            />
            <FeatureCard
              icon={Languages}
              title="Çok Dilli Menü"
              desc="Türkçe, İngilizce ve Kürtçe içerik desteği. Turist müşterileriniz kendi dilinde okur; siz tek panelden tüm dilleri yönetirsiniz."
            />
            <FeatureCard
              icon={Image}
              title="Logo, Kapak & Hikaye"
              desc="Restoranınızın logosu, kapak görseli, galeri fotoğrafları ve 'Hikayemiz / Tarihçe' bölümüyle menünüzü markanıza özel bir dijital vitrine dönüştürün."
            />
            <FeatureCard
              icon={ShieldCheck}
              title="Rol Bazlı Güvenli Erişim"
              desc="Süper yönetici, kurum yöneticisi ve personel için ayrı yetkiler. Kurumlar birbirinin verisini görmez; her kullanıcı yalnızca yetkili olduğu alanlara erişir."
            />
            <FeatureCard
              icon={CreditCard}
              title="Lisans & Abonelik Yönetimi"
              desc="Deneme, aylık ve yıllık paketler; kalan gün takibi ve otomatik süre uyarıları. Süre bitiminde güvenli kilit, tek tıkla WhatsApp üzerinden yenileme talebi."
            />
            <div className="relative group overflow-hidden rounded-[2rem] bg-gradient-to-br from-[#1a1820] to-[#0c0c0e] border border-[#e5a962]/20 p-8 flex flex-col justify-center items-center text-center min-h-[250px] shadow-2xl hover:border-[#e5a962]/60 transition-colors">
              <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(229,169,98,0.15)_0%,transparent_70%)] opacity-0 group-hover:opacity-100 transition-opacity duration-700" />
              <div className="relative z-10 space-y-6">
                <h3 className="text-2xl font-bold text-white font-cinzel">7 Gün Ücretsiz Deneyin</h3>
                <p className="text-sm text-[#a19a93]">Kredi kartı yok, kurulum yok. Dakikalar içinde menünüz yayında.</p>
                <a href="/kayit" className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-[#e5a962] text-black font-bold hover:scale-105 transition-transform shadow-[0_0_20px_rgba(229,169,98,0.3)]">
                  Hemen Başla
                  <ArrowRight className="w-4 h-4" />
                </a>
              </div>
            </div>
          </div>
        </section>

        {/* Footer */}
        <footer className="border-t border-white/10 py-12 relative z-20">
          <div className="max-w-7xl mx-auto px-6 flex flex-col md:flex-row items-center justify-between gap-6">
            <div className="flex items-center gap-2">
              <ChefHat className="w-5 h-5 text-[#e5a962]" />
              <span className="font-cinzel font-bold text-white tracking-widest">Polimersoft</span>
            </div>
            <p className="text-sm text-[#8c847d]">
              &copy; 2026 Polimersoft. {ui.footer.rights}
            </p>
          </div>
          <div className="max-w-7xl mx-auto px-6">
            <LegalFooter lang={lang} />
          </div>
        </footer>
      </div>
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
