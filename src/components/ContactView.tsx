import React, { useState } from 'react';
import { Language, RestaurantSettings } from '../types';
import { Phone, Mail, MapPin, Clock, Instagram, Globe, Share2, Navigation, Check, QrCode, Send, ShieldCheck } from 'lucide-react';
import { motion } from 'motion/react';
import { menuUI } from '../i18n/menu';

interface ContactViewProps {
  settings: RestaurantSettings;
  lang: Language;
}

export const ContactView: React.FC<ContactViewProps> = ({ settings, lang }) => {
  const t = menuUI[lang];
  const [copied, setCopied] = useState(false);
  const [showQrModal, setShowQrModal] = useState(false);
  const [formName, setFormName] = useState('');
  const [formMessage, setFormMessage] = useState('');
  const [formKvkk, setFormKvkk] = useState(false);
  const [formError, setFormError] = useState('');
  const [formSent, setFormSent] = useState(false);

  // Google Maps: kullanıcı link girdiyse onu, yoksa açık adresten otomatik oluştur
  const hasLocation = !!(settings.googleMapsUrl || settings.address);
  const mapEmbedSrc = settings.googleMapsUrl && /output=embed/.test(settings.googleMapsUrl)
    ? settings.googleMapsUrl
    : settings.address
      ? `https://www.google.com/maps?q=${encodeURIComponent(settings.address)}&output=embed`
      : settings.googleMapsUrl
        ? settings.googleMapsUrl
        : '';
  const mapLink = settings.googleMapsUrl
    || (settings.address ? `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(settings.address)}` : 'https://maps.google.com');

  const handleContactSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setFormError('');
    if (!formKvkk) {
      setFormError("Devam etmek için KVKK Aydınlatma Metni onayı gereklidir.");
      return;
    }
    if (!formMessage.trim()) {
      setFormError('Lütfen mesajınızı yazın.');
      return;
    }
    const to = settings.email || '';
    const subject = encodeURIComponent(`İletişim Formu - ${settings.name || 'QR Menü'}`);
    const body = encodeURIComponent(`Ad: ${formName || '-'}\n\nMesaj:\n${formMessage}`);
    window.location.href = `mailto:${to}?subject=${subject}&body=${body}`;
    setFormSent(true);
    setFormName('');
    setFormMessage('');
    setFormKvkk(false);
  };

  const handleShare = async () => {
    if (navigator.share) {
      try {
        await navigator.share({
          title: settings.name,
          text: `${settings.name} QR Dijital Menü`,
          url: window.location.href,
        });
      } catch (_) {}
    } else {
      navigator.clipboard.writeText(window.location.href);
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    }
  };

  return (
    <div className="space-y-6 pb-16">
      {/* Title Header */}
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        className="text-center space-y-1"
      >
        <span className="text-xs text-[#e5a962] font-cinzel font-semibold tracking-widest uppercase">
          Bize Ulaşın
        </span>
        <h2 className="text-2xl font-bold font-serif-luxury text-[#f5e6d3]">
          İletişim & Konum
        </h2>
        <p className="text-xs text-[#8c847d]">Dicle Nehri'nin eşsiz manzarası eşliğinde sizleri bekliyoruz</p>
      </motion.div>

      {/* Main Info Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* Phone Card */}
        <a
          href={`tel:${settings.phoneRaw || settings.phone}`}
          className="p-5 rounded-2xl bg-[#15141c] border border-[#272533] hover:border-[#e5a962]/60 transition flex items-center gap-4 group shadow-md"
        >
          <div className="p-3.5 rounded-xl bg-[#201e28] text-[#e5a962] group-hover:scale-110 transition">
            <Phone className="w-5 h-5" />
          </div>
          <div className="flex-1 min-w-0">
            <span className="text-xs text-[#8c847d] font-semibold uppercase tracking-wider block">
              Rezervasyon & Sipariş
            </span>
            <span className="text-base sm:text-lg font-bold text-[#f5e6d3] group-hover:text-[#e5a962] transition">
              {settings.phone}
            </span>
          </div>
        </a>

        {/* Email Card */}
        <a
          href={`mailto:${settings.email}`}
          className="p-5 rounded-2xl bg-[#15141c] border border-[#272533] hover:border-[#e5a962]/60 transition flex items-center gap-4 group shadow-md"
        >
          <div className="p-3.5 rounded-xl bg-[#201e28] text-[#e5a962] group-hover:scale-110 transition">
            <Mail className="w-5 h-5" />
          </div>
          <div className="flex-1 min-w-0">
            <span className="text-xs text-[#8c847d] font-semibold uppercase tracking-wider block">
              E-Posta
            </span>
            <span className="text-sm sm:text-base font-bold text-[#f5e6d3] truncate block group-hover:text-[#e5a962] transition">
              {settings.email}
            </span>
          </div>
        </a>
      </div>

      {/* Address & Navigation Card */}
      <div className="p-6 rounded-2xl bg-[#15141c] border border-[#272533] space-y-4 shadow-lg">
        <div className="flex items-start gap-3.5">
          <div className="p-3 rounded-xl bg-[#201e28] text-[#e5a962] flex-shrink-0 mt-0.5">
            <MapPin className="w-5 h-5" />
          </div>
          <div className="flex-1">
            <span className="text-xs text-[#8c847d] font-semibold uppercase tracking-wider block">
              Adresimiz
            </span>
            <p className="text-sm font-medium text-[#f5e6d3] mt-1 leading-relaxed">
              {settings.address}
            </p>
          </div>
        </div>

        {hasLocation && (
          <div className="rounded-xl overflow-hidden border border-[#2c2a38]">
            <iframe
              title="Google Maps"
              src={mapEmbedSrc}
              className="w-full h-56 sm:h-64"
              style={{ border: 0 }}
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
              allowFullScreen
            />
          </div>
        )}

        <div className="pt-2">
          <a
            href={mapLink}
            target="_blank"
            rel="noopener noreferrer"
            className="w-full flex items-center justify-center gap-2 py-3 px-4 rounded-xl bg-gradient-to-r from-[#d4944d] to-[#c58940] hover:from-[#e5a962] hover:to-[#d4944d] text-[#0c0c0e] font-bold text-sm tracking-wide shadow-md transition"
          >
            <Navigation className="w-4 h-4" />
            <span>{t.directions}</span>
          </a>
        </div>
      </div>

      {/* Working Hours Card */}
      <div className="p-6 rounded-2xl bg-[#15141c] border border-[#272533] space-y-4 shadow-lg">
        <div className="flex items-center gap-3">
          <div className="p-3 rounded-xl bg-[#201e28] text-[#e5a962]">
            <Clock className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-sm font-bold font-cinzel text-[#f5e6d3] tracking-wide uppercase">
              Çalışma Saatleri
            </h3>
            <p className="text-xs text-[#8c847d]">{settings.hoursNote}</p>
          </div>
        </div>

        <div className="space-y-2.5 pt-2 border-t border-[#23212c]">
          <div className="flex items-center justify-between text-xs sm:text-sm py-1">
            <span className="text-[#a8a098] font-medium">Hafta İçi (Pzt - Cuma)</span>
            <span className="text-[#f5e6d3] font-bold">{settings.hoursWeekday}</span>
          </div>
          <div className="flex items-center justify-between text-xs sm:text-sm py-1 border-t border-[#23212c]/60">
            <span className="text-[#a8a098] font-medium">Hafta Sonu (Cmt - Pazar)</span>
            <span className="text-[#e5a962] font-bold">{settings.hoursWeekend}</span>
          </div>
        </div>
      </div>

      {/* Social & Sharing Links */}
      <div className="grid grid-cols-3 gap-3">
        {settings.instagramUrl && (
          <a
            href={settings.instagramUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="p-3.5 rounded-xl bg-[#181720] border border-[#282633] hover:border-[#e5a962] text-[#f5e6d3] flex flex-col items-center justify-center gap-1.5 transition group"
          >
            <Instagram className="w-5 h-5 text-[#e5a962] group-hover:scale-110 transition" />
            <span className="text-[11px] font-semibold">Instagram</span>
          </a>
        )}

        {settings.websiteUrl && (
          <a
            href={settings.websiteUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="p-3.5 rounded-xl bg-[#181720] border border-[#282633] hover:border-[#e5a962] text-[#f5e6d3] flex flex-col items-center justify-center gap-1.5 transition group"
          >
            <Globe className="w-5 h-5 text-[#e5a962] group-hover:scale-110 transition" />
            <span className="text-[11px] font-semibold">Web Sitesi</span>
          </a>
        )}

        <button
          onClick={handleShare}
          className="p-3.5 rounded-xl bg-[#181720] border border-[#282633] hover:border-[#e5a962] text-[#f5e6d3] flex flex-col items-center justify-center gap-1.5 transition group cursor-pointer"
        >
          {copied ? (
            <>
              <Check className="w-5 h-5 text-green-400" />
              <span className="text-[11px] font-semibold text-green-400">Kopyalandı!</span>
            </>
          ) : (
            <>
              <Share2 className="w-5 h-5 text-[#e5a962] group-hover:scale-110 transition" />
              <span className="text-[11px] font-semibold">Menüyü Paylaş</span>
            </>
          )}
        </button>
      </div>

      {/* İletişim Formu (KVKK onaylı) */}
      <div className="rounded-2xl bg-[#15141c] border border-[#272533] p-5">
        <div className="flex items-center gap-2 mb-3">
          <Send className="w-4 h-4 text-[#e5a962]" />
          <h3 className="text-sm font-bold text-[#f5e6d3]">Bize Mesaj Gönderin</h3>
        </div>
        <form onSubmit={handleContactSubmit} className="space-y-3">
          <input
            type="text"
            value={formName}
            onChange={(e) => setFormName(e.target.value)}
            placeholder="Adınız (opsiyonel)"
            className="w-full px-3.5 py-2.5 rounded-xl bg-[#1d1b26] border border-[#2e2c3d] text-xs text-white focus:outline-none focus:border-[#e5a962]"
          />
          <textarea
            rows={3}
            value={formMessage}
            onChange={(e) => setFormMessage(e.target.value)}
            placeholder="Mesajınız *"
            className="w-full px-3.5 py-2.5 rounded-xl bg-[#1d1b26] border border-[#2e2c3d] text-xs text-white focus:outline-none focus:border-[#e5a962]"
          />
          <label className="flex items-start gap-2 text-[11px] leading-relaxed text-[#9a938c] cursor-pointer">
            <input
              type="checkbox"
              checked={formKvkk}
              onChange={(e) => setFormKvkk(e.target.checked)}
              className="mt-0.5 w-4 h-4 accent-[#e5a962] shrink-0"
            />
            <span>
              <a href="/kvkk" target="_blank" rel="noreferrer" className="text-[#e5a962] underline">KVKK Aydınlatma Metni</a>
              'ni okudum, onaylıyorum. <span className="text-red-400">*</span>
            </span>
          </label>
          {formError && <p className="text-[11px] text-red-400">{formError}</p>}
          {formSent && <p className="text-[11px] text-green-400 inline-flex items-center gap-1"><ShieldCheck className="w-3.5 h-3.5" /> Talebiniz e-posta uygulamanıza aktarıldı.</p>}
          <button
            type="submit"
            className="inline-flex items-center justify-center gap-1.5 px-5 py-2.5 rounded-xl bg-[#e5a962] hover:bg-[#d4944d] text-[#0c0c0e] font-bold text-xs transition"
          >
            <Send className="w-3.5 h-3.5" />
            Gönder
          </button>
        </form>
      </div>

      {/* KVKK / Gizlilik bilgilendirmesi */}
      <div className="pt-2 text-center">
        <p className="text-[11px] leading-relaxed text-[#7d766f]">
          İletişim ve kişisel verileriniz hakkında bilgi almak için{' '}
          <a href="/kvkk" className="text-[#e5a962] underline hover:text-[#f5c278]">KVKK Aydınlatma Metni</a>
          {' '}ve{' '}
          <a href="/gizlilik-politikasi" className="text-[#e5a962] underline hover:text-[#f5c278]">Gizlilik Politikası</a>
          {' '}sayfalarımızı inceleyebilirsiniz.
        </p>
      </div>
    </div>
  );
};
