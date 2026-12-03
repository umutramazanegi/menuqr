import React, { useState } from 'react';
import { MenuItem, Language } from '../types';
import { X, Volume2, Sparkles, Clock, AlertCircle, Check } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

interface ProductDetailModalProps {
  item: MenuItem | null;
  lang: Language;
  onClose: () => void;
  onCallWaiterForItem?: (itemName: string) => void;
}

export const ProductDetailModal: React.FC<ProductDetailModalProps> = ({
  item,
  lang,
  onClose,
  onCallWaiterForItem,
}) => {
  const [isSpeaking, setIsSpeaking] = useState(false);

  if (!item) return null;

  const getItemName = () => {
    if (lang === 'EN' && item.nameEn) return item.nameEn;
    if (lang === 'KU' && item.nameKu) return item.nameKu;
    return item.name;
  };

  const getItemDesc = () => {
    if (lang === 'EN' && item.descriptionEn) return item.descriptionEn;
    if (lang === 'KU' && item.descriptionKu) return item.descriptionKu;
    return item.description;
  };

  const handleSpeak = () => {
    if (!('speechSynthesis' in window)) return;
    window.speechSynthesis.cancel();
    setIsSpeaking(true);

    let text = `${getItemName()}. ${getItemDesc() || ''}. Fiyatı: ${item.price} Türk Lirası.`;
    let voiceLang = 'tr-TR';

    if (lang === 'EN') {
      text = `${getItemName()}. ${getItemDesc() || ''}. Price: ${item.price} Turkish Lira.`;
      voiceLang = 'en-US';
    }

    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = voiceLang;
    utterance.rate = 0.92;

    utterance.onend = () => setIsSpeaking(false);
    utterance.onerror = () => setIsSpeaking(false);

    window.speechSynthesis.speak(utterance);
  };

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
        <motion.div
          initial={{ opacity: 0, scale: 0.95, y: 20 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.95, y: 20 }}
          className="relative w-full max-w-lg rounded-3xl bg-[#14131b] border border-[#2b2938] overflow-hidden shadow-2xl space-y-0"
        >
          {/* Close Button */}
          <button
            onClick={onClose}
            className="absolute top-4 right-4 z-20 p-2 rounded-full bg-[#0c0c0e]/80 text-[#d1c8be] hover:text-white border border-[#2c2a38] transition"
          >
            <X className="w-5 h-5" />
          </button>

          {/* Product Image */}
          <div className="relative h-64 w-full overflow-hidden bg-[#1f1d28]">
            <img
              src={item.image}
              alt={item.name}
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[#14131b] via-transparent to-transparent" />

            {item.badge && (
              <div className="absolute top-4 left-4 px-2.5 py-1 rounded-md bg-[#e5a962] text-[#0c0c0e] text-xs font-black tracking-wider uppercase shadow-lg">
                {item.badge}
              </div>
            )}
          </div>

          {/* Modal Content */}
          <div className="p-6 space-y-5">
            <div className="flex items-start justify-between gap-4">
              <div>
                <h3 className="text-xl font-bold font-serif-luxury text-[#f5e6d3]">
                  {getItemName()}
                </h3>
                {item.nameEn && lang !== 'EN' && (
                  <p className="text-xs text-[#8c847d] italic">{item.nameEn}</p>
                )}
              </div>

              {/* Large Price Display */}
              <div className="text-right flex-shrink-0">
                <span className="text-2xl font-extrabold font-serif-luxury text-[#e5a962]">
                  {item.price}
                </span>
                <span className="text-xs font-semibold text-[#c58940] ml-1">
                  {item.currency || 'TL'}
                </span>
              </div>
            </div>

            {/* Description & Portion info */}
            {getItemDesc() && (
              <div className="p-4 rounded-xl bg-[#191822] border border-[#272534] text-xs sm:text-sm text-[#c8c0b6] leading-relaxed">
                {getItemDesc()}
              </div>
            )}

            {/* Actions: Speak Price / Voice Announce */}
            <div className="flex gap-3 pt-2">
              <button
                onClick={handleSpeak}
                className={`flex-1 flex items-center justify-center gap-2 py-3 px-4 rounded-xl font-bold text-xs sm:text-sm transition ${
                  isSpeaking
                    ? 'bg-[#e5a962] text-[#0c0c0e] animate-pulse'
                    : 'bg-[#22202c] hover:bg-[#2c2938] text-[#e5a962] border border-[#373447]'
                }`}
              >
                <Volume2 className="w-4 h-4" />
                <span>{isSpeaking ? 'Fiyat Okunuyor...' : 'Fiyatı Sesli Dinle'}</span>
              </button>

              <button
                onClick={onClose}
                className="py-3 px-6 rounded-xl bg-[#e5a962] hover:bg-[#d4944d] text-[#0c0c0e] font-bold text-xs sm:text-sm transition shadow-md"
              >
                Kapat
              </button>
            </div>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
};
