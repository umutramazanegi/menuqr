import React, { useState, useMemo } from 'react';
import { Category, MenuItem, Language } from '../types';
import { Search, Volume2, Sparkles, X, ChevronLeft, Check, Flame, Award, Heart } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { menuUI } from '../i18n/menu';

interface MenuViewProps {
  categories: Category[];
  items: MenuItem[];
  lang: Language;
  initialCategoryId?: string | null;
  onOpenItemDetail: (item: MenuItem) => void;
}

export const MenuView: React.FC<MenuViewProps> = ({
  categories,
  items,
  lang,
  initialCategoryId,
  onOpenItemDetail,
}) => {
  const t = menuUI[lang];
  const [selectedCategoryId, setSelectedCategoryId] = useState<string | null>(initialCategoryId || null);
  const [searchQuery, setSearchQuery] = useState('');
  const [speakingItemId, setSpeakingItemId] = useState<string | null>(null);

  // Filtered categories
  const activeCategories = useMemo(() => {
    return categories.filter((c) => c.isActive).sort((a, b) => a.order - b.order);
  }, [categories]);

  // Current category object
  const currentCategory = useMemo(() => {
    if (!selectedCategoryId) return null;
    return activeCategories.find((c) => c.id === selectedCategoryId) || null;
  }, [selectedCategoryId, activeCategories]);

  // Filtered items
  const displayedItems = useMemo(() => {
    let filtered = items.filter((i) => i.isAvailable);

    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase().trim();
      return filtered.filter(
        (i) =>
          i.name.toLowerCase().includes(q) ||
          (i.nameEn && i.nameEn.toLowerCase().includes(q)) ||
          (i.nameKu && i.nameKu.toLowerCase().includes(q)) ||
          (i.description && i.description.toLowerCase().includes(q))
      );
    }

    if (selectedCategoryId) {
      filtered = filtered.filter((i) => i.categoryId === selectedCategoryId);
    }

    return filtered.sort((a, b) => a.order - b.order);
  }, [items, selectedCategoryId, searchQuery]);

  // Multilingual helpers
  const getCatName = (cat: Category) => {
    if (lang === 'EN' && cat.nameEn) return cat.nameEn;
    if (lang === 'KU' && cat.nameKu) return cat.nameKu;
    return cat.name;
  };

  const getCatSubtitle = (cat: Category) => {
    if (lang === 'EN' && cat.subtitleEn) return cat.subtitleEn;
    if (lang === 'KU' && cat.subtitleKu) return cat.subtitleKu;
    return cat.subtitle;
  };

  const getItemName = (item: MenuItem) => {
    if (lang === 'EN' && item.nameEn) return item.nameEn;
    if (lang === 'KU' && item.nameKu) return item.nameKu;
    return item.name;
  };

  const getItemDesc = (item: MenuItem) => {
    if (lang === 'EN' && item.descriptionEn) return item.descriptionEn;
    if (lang === 'KU' && item.descriptionKu) return item.descriptionKu;
    return item.description;
  };

  // Text to Speech (Voice price announce)
  const handleSpeakPrice = (e: React.MouseEvent, item: MenuItem) => {
    e.stopPropagation();
    if (!('speechSynthesis' in window)) return;

    window.speechSynthesis.cancel();
    setSpeakingItemId(item.id);

    let text = `${getItemName(item)}. Fiyatı: ${item.price} Türk Lirası.`;
    let voiceLang = 'tr-TR';

    if (lang === 'EN') {
      text = `${getItemName(item)}. Price: ${item.price} Turkish Lira.`;
      voiceLang = 'en-US';
    }

    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = voiceLang;
    utterance.rate = 0.95;
    utterance.pitch = 1.0;

    utterance.onend = () => {
      setSpeakingItemId(null);
    };
    utterance.onerror = () => {
      setSpeakingItemId(null);
    };

    window.speechSynthesis.speak(utterance);
  };

  return (
    <div className="space-y-6 pb-16">
      {/* Search & Filter Header */}
      <div className="sticky top-14 z-30 bg-[#0c0c0e]/95 backdrop-blur-md pt-2 pb-3 -mx-4 px-4 border-b border-[#1c1b22]">
        <div className="relative">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-[#8c847d]" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder={
              lang === 'EN'
                ? 'Search menu items (e.g. tea, coffee, breakfast)...'
                : lang === 'KU'
                ? 'Lêgerîn li ser menûyê...'
                : 'Menüde ürün veya lezzet ara (ör. semaver, serpme)...'
            }
            className="w-full pl-10 pr-10 py-2.5 rounded-xl bg-[#17161e] border border-[#272532] text-[#f3f3f6] text-xs sm:text-sm placeholder-[#736c65] focus:outline-none focus:border-[#e5a962] focus:ring-1 focus:ring-[#e5a962]/30 transition"
          />
          {searchQuery && (
            <button
              onClick={() => setSearchQuery('')}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-[#8c847d] hover:text-white p-1"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>

        {/* Quick Category Filter Bar */}
        <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pt-3">
          <button
            onClick={() => {
              setSelectedCategoryId(null);
              setSearchQuery('');
            }}
            className={`flex-shrink-0 px-3.5 py-1.5 rounded-full text-xs font-semibold tracking-wide transition ${
              selectedCategoryId === null && !searchQuery
                ? 'bg-[#e5a962] text-[#0c0c0e] shadow-md shadow-[#e5a962]/20'
                : 'bg-[#18171f] text-[#a8a098] hover:text-white border border-[#282633]'
            }`}
          >
            {t.allCategories}
          </button>
          {activeCategories.map((cat) => {
            const isSelected = selectedCategoryId === cat.id && !searchQuery;
            return (
              <button
                key={cat.id}
                onClick={() => {
                  setSelectedCategoryId(cat.id);
                  setSearchQuery('');
                }}
                className={`flex-shrink-0 px-3.5 py-1.5 rounded-full text-xs font-semibold tracking-wide transition ${
                  isSelected
                    ? 'bg-[#e5a962] text-[#0c0c0e] shadow-md shadow-[#e5a962]/20'
                    : 'bg-[#18171f] text-[#a8a098] hover:text-white border border-[#282633]'
                }`}
              >
                {getCatName(cat)}
              </button>
            );
          })}
        </div>
      </div>

      {/* Main Content Area */}
      {/* 1. Category Grid View (When no category selected and not searching) */}
      {!selectedCategoryId && !searchQuery && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="space-y-4"
        >
          <div className="flex items-center justify-between">
            <h2 className="text-base font-bold font-cinzel text-[#f5e6d3] tracking-wider">
              {t.categories}
            </h2>
            <span className="text-xs text-[#8c847d]">{t.categoryCount(activeCategories.length)}</span>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-2 md:grid-cols-3 gap-3.5 sm:gap-4">
            {activeCategories.map((cat, idx) => (
              <motion.div
                key={cat.id}
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: idx * 0.03 }}
                onClick={() => {
                  setSelectedCategoryId(cat.id);
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }}
                className="group relative rounded-2xl overflow-hidden bg-[#16151c] border border-[#292736] hover:border-[#e5a962]/60 shadow-lg transition duration-300 cursor-pointer flex flex-col"
              >
                {/* Arched Top Image (Matching screenshot aesthetic) */}
                <div className="relative w-full aspect-[4/3] overflow-hidden bg-[#1f1d27]">
                  <img
                    src={cat.image}
                    alt={cat.name}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover group-hover:scale-108 transition duration-500 brightness-85"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#16151c] via-transparent to-transparent" />
                </div>

                {/* Card Body */}
                <div className="p-3.5 text-center flex-1 flex flex-col justify-center space-y-1">
                  <span className="text-[10px] text-[#e5a962] font-semibold tracking-wider uppercase line-clamp-1">
                    {getCatSubtitle(cat)}
                  </span>
                  <h3 className="text-sm sm:text-base font-bold font-serif-luxury text-[#f5e6d3] group-hover:text-[#f5c278] transition">
                    {getCatName(cat)}
                  </h3>
                </div>

                {/* Subtle gold accent underline */}
                <div className="h-0.5 w-0 group-hover:w-full bg-[#e5a962] transition-all duration-300" />
              </motion.div>
            ))}
          </div>
        </motion.div>
      )}

      {/* 2. Product Items List View (When category selected or search active) */}
      {(selectedCategoryId || searchQuery) && (
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="space-y-4"
        >
          {/* Header with back button */}
          <div className="flex items-center justify-between pb-1 border-b border-[#22202c]">
            {selectedCategoryId && currentCategory ? (
              <div className="flex items-center gap-2">
                <button
                  onClick={() => setSelectedCategoryId(null)}
                  className="p-1.5 rounded-lg bg-[#18171f] hover:bg-[#25232e] text-[#e5a962] border border-[#2a2835] transition"
                >
                  <ChevronLeft className="w-4 h-4" />
                </button>
                <div>
                  <h2 className="text-base font-bold font-cinzel text-[#f5e6d3]">
                    {getCatName(currentCategory)}
                  </h2>
                  <p className="text-[11px] text-[#8c847d]">
                    {getCatSubtitle(currentCategory)}
                  </p>
                </div>
              </div>
            ) : (
              <div>
                <h2 className="text-base font-bold text-[#f5e6d3]">
                  {lang==="EN"?"Search Results":lang==="KU"?"Encamên Lêgerînê":"Arama Sonuçları"}: "{searchQuery}"
                </h2>
                <p className="text-xs text-[#8c847d]">{lang==="EN"?displayedItems.length+" items found":lang==="KU"?displayedItems.length+" berhem hatin dîtin":displayedItems.length+" ürün bulundu"}</p>
              </div>
            )}

            <span className="text-xs font-semibold text-[#e5a962] bg-[#1d1b24] px-2.5 py-1 rounded-full border border-[#e5a962]/20">
              {displayedItems.length} {lang==="EN"?"Items":lang==="KU"?"Berhem":"Ürün"}
            </span>
          </div>

          {/* Product Items Grid */}
          {displayedItems.length === 0 ? (
            <div className="p-12 text-center bg-[#131219] rounded-2xl border border-[#24222f] space-y-2">
              <p className="text-sm text-[#9a918a]">{lang==="EN"?"No items in this category yet.":lang==="KU"?"Di vê kategoriyê de hîn berhem tune.":"Bu kategoride henüz ürün bulunmuyor."}</p>
              <button
                onClick={() => {
                  setSelectedCategoryId(null);
                  setSearchQuery('');
                }}
                className="text-xs text-[#e5a962] hover:underline"
              >
                {lang==="EN"?"Back to all categories":lang==="KU"?"Vegere hemû kategoriyan":"Tüm kategorilere dön"}
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4">
              {displayedItems.map((item, idx) => {
                const isSpeaking = speakingItemId === item.id;

                return (
                  <motion.div
                    key={item.id}
                    initial={{ opacity: 0, y: 15 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: idx * 0.02 }}
                    onClick={() => onOpenItemDetail(item)}
                    className="group relative rounded-2xl bg-[#15141c] border border-[#272533] hover:border-[#e5a962]/50 p-3.5 flex gap-3.5 items-center transition duration-200 shadow-md cursor-pointer"
                  >
                    {/* Item Image */}
                    <div className="relative w-24 h-24 sm:w-28 sm:h-28 rounded-xl overflow-hidden flex-shrink-0 bg-[#1d1b26] border border-[#302e3d]">
                      <img
                        src={item.image}
                        alt={item.name}
                        referrerPolicy="no-referrer"
                        className="w-full h-full object-cover group-hover:scale-105 transition duration-300"
                      />
                      {item.badge && (
                        <div className="absolute top-1.5 left-1.5 px-1.5 py-0.5 rounded bg-[#e5a962] text-[#0c0c0e] text-[9px] font-extrabold tracking-wider uppercase shadow">
                          {item.badge}
                        </div>
                      )}
                    </div>

                    {/* Item Info */}
                    <div className="flex-1 min-w-0 flex flex-col justify-between h-full space-y-1.5">
                      <div>
                        <h4 className="text-sm sm:text-base font-bold text-[#f5e6d3] group-hover:text-[#f5c278] transition line-clamp-1">
                          {getItemName(item)}
                        </h4>
                        {getItemDesc(item) && (
                          <p className="text-xs text-[#9a918a] line-clamp-2 mt-0.5 leading-relaxed">
                            {getItemDesc(item)}
                          </p>
                        )}
                      </div>

                      {/* Price & Voice Action */}
                      <div className="flex items-center justify-between pt-1">
                        <div className="flex items-baseline gap-1">
                          <span className="text-base sm:text-lg font-extrabold font-serif-luxury text-[#e5a962]">
                            {item.price}
                          </span>
                          <span className="text-xs font-semibold text-[#c58940]">
                            {item.currency || 'TL'}
                          </span>
                        </div>

                        {/* Voice Button */}
                        <button
                          onClick={(e) => handleSpeakPrice(e, item)}
                          title="Fiyatı Sesli Dinle"
                          className={`p-2 rounded-full border transition flex items-center justify-center ${
                            isSpeaking
                              ? 'bg-[#e5a962] text-[#0c0c0e] border-[#e5a962] animate-pulse scale-110'
                              : 'bg-[#1e1c25] hover:bg-[#2b2836] text-[#8c847d] hover:text-[#e5a962] border-[#2f2d3a]'
                          }`}
                        >
                          <Volume2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  </motion.div>
                );
              })}
            </div>
          )}
        </motion.div>
      )}
    </div>
  );
};
