import React from 'react';
import { Category, Language, RestaurantSettings } from '../types';
import { ChevronRight, Clock, MapPin, Phone, Sparkles, BookOpen } from 'lucide-react';
import { motion } from 'motion/react';

interface HomeViewProps {
  settings: RestaurantSettings;
  categories: Category[];
  lang: Language;
  onGoToMenu: (categoryId?: string) => void;
  onGoToStory: () => void;
  onGoToContact: () => void;
}

export const HomeView: React.FC<HomeViewProps> = ({
  settings,
  categories,
  lang,
  onGoToMenu,
  onGoToStory,
  onGoToContact,
}) => {
  const getSlogan = () => {
    if (lang === 'EN' && settings.sloganEn) return settings.sloganEn;
    if (lang === 'KU' && settings.sloganKu) return settings.sloganKu;
    return settings.slogan;
  };

  const getQuote = () => {
    if (lang === 'EN' && settings.quoteEn) return settings.quoteEn;
    if (lang === 'KU' && settings.quoteKu) return settings.quoteKu;
    return settings.quote;
  };

  const getStoryTitle = () => {
    if (lang === 'EN' && settings.storyTitleEn) return settings.storyTitleEn;
    if (lang === 'KU' && settings.storyTitleKu) return settings.storyTitleKu;
    return settings.storyTitle;
  };

  const getStoryText = () => {
    if (lang === 'EN' && settings.storyTextEn) return settings.storyTextEn;
    if (lang === 'KU' && settings.storyTextKu) return settings.storyTextKu;
    return settings.storyText;
  };

  return (
    <div className="space-y-8 pb-12">
      {/* Hero Visual Card */}
      <motion.section
        initial={{ opacity: 0, y: 15 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="relative rounded-2xl overflow-hidden border border-[#2c2a36] bg-[#14131a] shadow-2xl"
      >
        <div className="relative h-72 sm:h-96 w-full overflow-hidden">
          <img
            src={settings.heroImage}
            alt={settings.name}
            referrerPolicy="no-referrer"
            className="w-full h-full object-cover brightness-75 scale-105 transition duration-700 hover:scale-100"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#0c0c0e] via-[#0c0c0e]/60 to-transparent" />

          {/* Established Tag */}
          <div className="absolute top-4 right-4 bg-[#0c0c0e]/80 backdrop-blur-md px-3 py-1 rounded-full border border-[#d4944d]/30 text-[11px] text-[#e5a962] font-cinzel font-semibold tracking-widest">
            {settings.storyYear || 'EST. 1065'}
          </div>

          {/* Hero Content Overlay */}
          <div className="absolute bottom-6 left-6 right-6 space-y-2">
            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-[#e5a962]/20 border border-[#e5a962]/40 text-[#f5c278] text-xs font-semibold tracking-wider uppercase">
              <Sparkles className="w-3 h-3" />
              {settings.name}
            </span>
            <h2 className="text-2xl sm:text-4xl font-bold font-cinzel text-[#f5e6d3] tracking-wide leading-tight drop-shadow-md">
              {getSlogan()}
            </h2>
          </div>
        </div>

        {/* Historic Quote Section */}
        <div className="p-6 bg-[#131219] border-t border-[#23222d] space-y-4">
          <p className="text-xs sm:text-sm font-serif-luxury italic text-[#d8cfc4] leading-relaxed tracking-wide text-center border-l-2 border-r-2 border-[#e5a962]/40 px-4 py-2">
            "{getQuote()}"
          </p>

          <div className="pt-2 flex flex-col sm:flex-row gap-3">
            <button
              onClick={() => onGoToMenu()}
              className="flex-1 flex items-center justify-center gap-2 py-3 px-6 rounded-xl bg-gradient-to-r from-[#d4944d] to-[#c58940] hover:from-[#e5a962] hover:to-[#d4944d] text-[#0c0c0e] font-bold text-sm tracking-wide shadow-lg shadow-[#d4944d]/20 transition transform active:scale-98 cursor-pointer"
            >
              <BookOpen className="w-4 h-4" />
              <span>Menüyü İncele</span>
              <ChevronRight className="w-4 h-4" />
            </button>
            <button
              onClick={onGoToStory}
              className="px-5 py-3 rounded-xl bg-[#1b1a23] hover:bg-[#242330] border border-[#2f2d3c] text-[#e5a962] text-sm font-medium transition cursor-pointer text-center"
            >
              Tarihçemiz
            </button>
          </div>
        </div>
      </motion.section>

      {/* Featured Categories Carousel / Pills */}
      <section className="space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-lg font-bold font-cinzel text-[#f5e6d3] tracking-wide">
              Öne Çıkan Kategoriler
            </h3>
            <p className="text-xs text-[#8c847d]">Lezzetlerimizi keşfetmeye başlayın</p>
          </div>
          <button
            onClick={() => onGoToMenu()}
            className="text-xs text-[#e5a962] hover:underline flex items-center gap-1 font-medium"
          >
            Tümünü Gör <ChevronRight className="w-3 h-3" />
          </button>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">
          {categories.slice(0, 6).map((cat, idx) => (
            <motion.div
              key={cat.id}
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: idx * 0.05 }}
              onClick={() => onGoToMenu(cat.id)}
              className="group relative rounded-xl overflow-hidden bg-[#16151d] border border-[#262430] hover:border-[#e5a962]/50 transition cursor-pointer aspect-square flex flex-col justify-end p-3 shadow-md"
            >
              <img
                src={cat.image}
                alt={cat.name}
                referrerPolicy="no-referrer"
                className="absolute inset-0 w-full h-full object-cover brightness-60 group-hover:scale-105 group-hover:brightness-75 transition duration-500"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#0c0c0e] via-[#0c0c0e]/40 to-transparent" />
              <div className="relative z-10">
                <span className="text-[10px] text-[#e5a962] uppercase tracking-wider block font-semibold">
                  {cat.subtitle}
                </span>
                <h4 className="text-sm font-bold text-[#f5e6d3] group-hover:text-[#f5c278] transition">
                  {cat.name}
                </h4>
              </div>
            </motion.div>
          ))}
        </div>
      </section>

      {/* Story Teaser Card */}
      <section className="relative rounded-2xl overflow-hidden bg-[#15141c] border border-[#272532] p-6 space-y-4">
        <div className="flex flex-col md:flex-row gap-6 items-center">
          <div className="w-full md:w-48 h-48 rounded-xl overflow-hidden flex-shrink-0 border border-[#d4944d]/30">
            <img
              src={settings.storyImage}
              alt={getStoryTitle()}
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover"
            />
          </div>
          <div className="space-y-2 text-left flex-1">
            <span className="text-xs text-[#e5a962] font-cinzel font-semibold tracking-widest uppercase">
              {settings.storyYear} • HİKAYEMİZ
            </span>
            <h3 className="text-xl font-bold font-serif-luxury text-[#f5e6d3]">
              {getStoryTitle()}
            </h3>
            <p className="text-xs sm:text-sm text-[#a8a098] leading-relaxed line-clamp-3">
              {getStoryText()}
            </p>
            <button
              onClick={onGoToStory}
              className="inline-flex items-center gap-1.5 text-xs text-[#e5a962] font-semibold hover:text-[#f5c278] pt-2"
            >
              Devamını Oku <ChevronRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </section>

      {/* Quick Info & Hours Banner */}
      <section className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div className="p-4 rounded-xl bg-[#14131a] border border-[#24222e] flex items-start gap-3">
          <div className="p-2.5 rounded-lg bg-[#201e28] text-[#e5a962]">
            <Clock className="w-5 h-5" />
          </div>
          <div>
            <h4 className="text-xs font-semibold text-[#8c847d] uppercase tracking-wider">
              Çalışma Saatleri
            </h4>
            <p className="text-sm font-bold text-[#f5e6d3] mt-0.5">
              Hergün {settings.hoursWeekday}
            </p>
            <p className="text-[11px] text-[#a8a098] mt-0.5">{settings.hoursNote}</p>
          </div>
        </div>

        <div
          onClick={onGoToContact}
          className="p-4 rounded-xl bg-[#14131a] border border-[#24222e] hover:border-[#e5a962]/40 transition flex items-start gap-3 cursor-pointer"
        >
          <div className="p-2.5 rounded-lg bg-[#201e28] text-[#e5a962]">
            <MapPin className="w-5 h-5" />
          </div>
          <div>
            <h4 className="text-xs font-semibold text-[#8c847d] uppercase tracking-wider">
              Konum & İletişim
            </h4>
            <p className="text-sm font-bold text-[#f5e6d3] mt-0.5 line-clamp-1">
              {settings.address}
            </p>
            <span className="text-[11px] text-[#e5a962] hover:underline font-medium mt-0.5 inline-block">
              Yol Tarifi Al →
            </span>
          </div>
        </div>
      </section>
    </div>
  );
};
