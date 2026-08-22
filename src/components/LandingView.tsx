import React from 'react';
import { ChefHat, QrCode, Smartphone, BarChart3, Database, ShieldCheck } from 'lucide-react';
import { motion } from 'motion/react';

export const LandingView: React.FC = () => {
  return (
    <div className="min-h-screen bg-[#0c0c0e] text-white selection:bg-[#e5a962] selection:text-black">
      {/* Navbar */}
      <nav className="flex items-center justify-between p-6 max-w-7xl mx-auto">
        <div className="flex items-center gap-2">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-[#e5a962] to-[#b37a3c] flex items-center justify-center shadow-lg shadow-[#e5a962]/20">
            <ChefHat className="w-6 h-6 text-[#0c0c0e]" />
          </div>
          <span className="font-cinzel text-xl font-bold tracking-wider text-[#f5e6d3]">RestoQR</span>
        </div>
        <div className="flex items-center gap-4">
          <a href="/?admin=true" className="px-5 py-2.5 rounded-xl bg-white/5 hover:bg-white/10 text-sm font-semibold transition border border-white/10">
            Yönetici Girişi
          </a>
        </div>
      </nav>

      {/* Hero Section */}
      <main className="max-w-7xl mx-auto px-6 pt-20 pb-32">
        <div className="text-center max-w-3xl mx-auto space-y-6">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-[#e5a962]/10 text-[#e5a962] border border-[#e5a962]/20 text-xs font-semibold uppercase tracking-wider"
          >
            <SparklesIcon className="w-4 h-4" />
            Yeni Nesil Restoran Yönetimi
          </motion.div>
          <motion.h1 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="text-5xl md:text-7xl font-cinzel font-bold text-[#f5e6d3] leading-tight"
          >
            Restoranınızı <br />
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#e5a962] to-[#b37a3c]">Dijitalleştirin</span>
          </motion.h1>
          <motion.p 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="text-[#8c847d] text-lg md:text-xl max-w-2xl mx-auto"
          >
            Saniyeler içinde kendi QR menünüzü oluşturun, siparişlerinizi ve masalarınızı tek bir ekrandan yönetin. Müşterilerinize modern bir deneyim sunun.
          </motion.p>
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
            className="pt-8 flex flex-col sm:flex-row items-center justify-center gap-4"
          >
            <a href="/?admin=true" className="w-full sm:w-auto px-8 py-4 rounded-xl bg-gradient-to-r from-[#e5a962] to-[#b37a3c] text-[#0c0c0e] font-bold text-lg hover:opacity-90 transition shadow-xl shadow-[#e5a962]/20 text-center">
              Hemen Başlayın
            </a>
            <a href="#features" className="w-full sm:w-auto px-8 py-4 rounded-xl bg-[#14131b] text-white font-bold text-lg hover:bg-[#1f1d2a] transition border border-[#2b2938] text-center">
              Özellikleri Keşfedin
            </a>
          </motion.div>
        </div>

        {/* Features Grid */}
        <div id="features" className="mt-40 grid grid-cols-1 md:grid-cols-3 gap-6">
          <FeatureCard 
            icon={QrCode}
            title="Sınırsız QR Menü"
            desc="Saniyeler içinde oluşturduğunuz dijital menünüzü masalarınıza özel QR kodlarla müşterilerinize sunun."
          />
          <FeatureCard 
            icon={Smartphone}
            title="Mobil Uyumlu"
            desc="Müşterileriniz hiçbir uygulama indirmeden kendi telefonlarından menünüze erişip sipariş verebilir."
          />
          <FeatureCard 
            icon={BarChart3}
            title="Gerçek Zamanlı Yönetim"
            desc="Fiyatları, stokları ve kategorileri anında güncelleyin. Garson çağrılarını canlı takip edin."
          />
          <FeatureCard 
            icon={Database}
            title="Bulut Tabanlı"
            desc="Güçlü MSSQL altyapısı ile verileriniz güvenli bulut ortamında barındırılır. Veri kaybı yaşamazsınız."
          />
          <FeatureCard 
            icon={ShieldCheck}
            title="Çoklu Kullanıcı"
            desc="Birden fazla restoran veya şube için bağımsız profiller ve yetkilendirmeler oluşturabilirsiniz."
          />
          <div className="p-8 rounded-3xl bg-gradient-to-br from-[#14131b] to-[#0c0c0e] border border-[#2b2938] flex flex-col justify-center items-center text-center space-y-4">
             <h3 className="text-xl font-bold text-[#f5e6d3]">Daha Fazlası İçin</h3>
             <p className="text-sm text-[#8c847d]">Yönetim panelimizi inceleyin</p>
             <a href="/?admin=true" className="text-[#e5a962] font-semibold hover:underline">Sisteme Giriş Yap &rarr;</a>
          </div>
        </div>
      </main>

      <footer className="border-t border-[#2b2938] py-8 text-center text-sm text-[#8c847d]">
        <p>&copy; 2026 RestoQR Yönetim Sistemleri. Tüm Hakları Saklıdır.</p>
      </footer>
    </div>
  );
};

const FeatureCard = ({ icon: Icon, title, desc }: { icon: any, title: string, desc: string }) => (
  <div className="p-8 rounded-3xl bg-[#14131b] border border-[#2b2938] hover:border-[#e5a962]/50 transition-colors group">
    <div className="w-12 h-12 rounded-xl bg-[#1f1d2a] flex items-center justify-center mb-6 group-hover:scale-110 transition-transform">
      <Icon className="w-6 h-6 text-[#e5a962]" />
    </div>
    <h3 className="text-xl font-bold text-[#f5e6d3] mb-3">{title}</h3>
    <p className="text-sm text-[#8c847d] leading-relaxed">{desc}</p>
  </div>
);

const SparklesIcon = (props: any) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...props}>
    <path d="m12 3-1.912 5.813a2 2 0 0 1-1.275 1.275L3 12l5.813 1.912a2 2 0 0 1 1.275 1.275L12 21l1.912-5.813a2 2 0 0 1 1.275-1.275L21 12l-5.813-1.912a2 2 0 0 1-1.275-1.275L12 3Z" />
    <path d="M5 3v4" />
    <path d="M19 17v4" />
    <path d="M3 5h4" />
    <path d="M17 19h4" />
  </svg>
);
