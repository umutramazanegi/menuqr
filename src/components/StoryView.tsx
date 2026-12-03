import React from 'react';
import { Language, RestaurantSettings } from '../types';
import { Sparkles, Scroll, Quote, History, MapPin } from 'lucide-react';
import { motion } from 'motion/react';

interface StoryViewProps {
  settings: RestaurantSettings;
  lang: Language;
  onGoToMenu: () => void;
}

export const StoryView: React.FC<StoryViewProps> = ({ settings, lang, onGoToMenu }) => {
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

  const getQuote = () => {
    if (lang === 'EN' && settings.quoteEn) return settings.quoteEn;
    if (lang === 'KU' && settings.quoteKu) return settings.quoteKu;
    return settings.quote;
  };

  return (
    <div className="space-y-8 pb-16">
      {/* Story Banner */}
      <motion.div
        initial={{ opacity: 0, y: 15 }}
        animate={{ opacity: 1, y: 0 }}
        className="relative rounded-2xl overflow-hidden border border-[#2b2938] bg-[#14131b] shadow-2xl"
      >
        <div className="relative h-64 sm:h-80 w-full overflow-hidden">
          <img
            src={settings.storyImage}
            alt={getStoryTitle()}
            referrerPolicy="no-referrer"
            className="w-full h-full object-cover brightness-70"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#14131b] via-[#14131b]/60 to-transparent" />

          <div className="absolute bottom-6 left-6 right-6 space-y-2">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#e5a962]/20 border border-[#e5a962]/40 text-[#f5c278] text-xs font-cinzel font-bold tracking-widest uppercase">
              <History className="w-3.5 h-3.5" />
              {settings.storyYear || 'EST. 1065'}
            </span>
            <h2 className="text-2xl sm:text-3xl font-bold font-serif-luxury text-[#f5e6d3] tracking-wide">
              {getStoryTitle()}
            </h2>
          </div>
        </div>

        <div className="p-6 space-y-6">
          {/* Main Story Narrative */}
          <div className="prose prose-invert text-sm sm:text-base text-[#d1c8be] leading-relaxed space-y-4">
            <p className="first-letter:text-4xl first-letter:font-cinzel first-letter:font-bold first-letter:text-[#e5a962] first-letter:mr-2 first-letter:float-left">
              {getStoryText()}
            </p>
            <p>
              Diyarbakır'ın binlerce yıllık tarihi boyunca Dicle Nehri'nin bereketli kıyılarında yankılanan türküler, demli bir semaver çayının kokusunda ve taptaze bir kahvaltı sofrasının samimiyetinde hayat bulur.
            </p>
          </div>

          {/* Golden Quote Box */}
          <div className="p-5 rounded-xl bg-[#1c1a24] border-l-4 border-[#e5a962] space-y-2">
            <Quote className="w-5 h-5 text-[#e5a962] opacity-75" />
            <p className="text-xs sm:text-sm font-serif-luxury italic text-[#f5e6d3] tracking-wide leading-relaxed">
              "{getQuote()}"
            </p>
          </div>

          {/* Photo Gallery Grid */}
          <div className="space-y-3 pt-2">
            <h3 className="text-sm font-bold font-cinzel text-[#f5e6d3] tracking-wider uppercase">
              Tarihi Atmosfer & Mekanımız
            </h3>
            <div className="grid grid-cols-2 gap-3">
              <div className="h-36 rounded-xl overflow-hidden border border-[#2b2936]">
                <img
                  src={
                    settings.galleryImage1 ||
                    'https://images.unsplash.com/photo-1568084680786-a84f91d1153c?auto=format&fit=crop&w=600&q=80'
                  }
                  alt="Mekan Görseli 1"
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover hover:scale-105 transition duration-500"
                />
              </div>
              <div className="h-36 rounded-xl overflow-hidden border border-[#2b2936]">
                <img
                  src={
                    settings.galleryImage2 ||
                    'https://images.unsplash.com/photo-1576092768241-dec231879fc3?auto=format&fit=crop&w=600&q=80'
                  }
                  alt="Mekan Görseli 2"
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover hover:scale-105 transition duration-500"
                />
              </div>
            </div>
          </div>

          <div className="pt-2 text-center">
            <button
              onClick={onGoToMenu}
              className="w-full py-3 rounded-xl bg-[#e5a962] hover:bg-[#d4944d] text-[#0c0c0e] font-bold text-sm tracking-wide transition shadow-lg shadow-[#e5a962]/20 cursor-pointer"
            >
              Lezzetlerimizi Keşfet →
            </button>
          </div>
        </div>
      </motion.div>
    </div>
  );
};
