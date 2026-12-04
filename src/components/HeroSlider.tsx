import React, { useEffect, useMemo, useRef, useState } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { Category, RestaurantSettings } from '../types';

interface HeroSliderProps {
  settings: RestaurantSettings;
  categories?: Category[];
  /** Yükseklik sınıfları (ör. "h-72 sm:h-96") */
  heightClass?: string;
  /** Overlay içeriği (isim, slogan) */
  children?: React.ReactNode;
  /** Otomatik geçiş süresi (ms) */
  interval?: number;
  className?: string;
}

// Görsel yoksa gösterilecek şık yedek görseller (marka bağımsız, genel)
const FALLBACK_IMAGES = [
  'https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?auto=format&fit=crop&w=1400&q=80',
  'https://images.unsplash.com/photo-1414235077428-338989a2e8c0?auto=format&fit=crop&w=1400&q=80',
  'https://images.unsplash.com/photo-1552566626-52f8b828add9?auto=format&fit=crop&w=1400&q=80',
  'https://images.unsplash.com/photo-1559339352-11d035aa65de?auto=format&fit=crop&w=1400&q=80',
];

export const HeroSlider: React.FC<HeroSliderProps> = ({
  settings,
  categories = [],
  heightClass = 'h-72 sm:h-96',
  children,
  interval = 4500,
  className = '',
}) => {
  const slides = useMemo(() => {
    const list: string[] = [];
    const push = (u?: string) => {
      const v = (u || '').trim();
      if (v && !list.includes(v)) list.push(v);
    };
    push(settings.heroImage);
    push(settings.galleryImage1);
    push(settings.galleryImage2);
    for (const c of categories) push(c.image);
    if (list.length === 0) return FALLBACK_IMAGES;
    // Tek görsel varsa da hareket hissi için yedeklerle zenginleştir
    if (list.length === 1) return [...list, ...FALLBACK_IMAGES.slice(0, 2).filter((x) => x !== list[0])];
    return list;
  }, [settings.heroImage, settings.galleryImage1, settings.galleryImage2, categories]);

  const [index, setIndex] = useState(0);
  const timer = useRef<number | null>(null);

  const go = (i: number) => setIndex(((i % slides.length) + slides.length) % slides.length);
  const next = () => go(index + 1);
  const prev = () => go(index - 1);

  useEffect(() => {
    if (slides.length <= 1) return;
    if (timer.current) window.clearInterval(timer.current);
    timer.current = window.setInterval(() => {
      setIndex((i) => (i + 1) % slides.length);
    }, interval);
    return () => {
      if (timer.current) window.clearInterval(timer.current);
    };
  }, [slides.length, interval]);

  useEffect(() => {
    if (index >= slides.length) setIndex(0);
  }, [slides.length, index]);

  return (
    <div className={`relative overflow-hidden ${heightClass} ${className}`}>
      {/* Slides */}
      {slides.map((src, i) => (
        <img
          key={src + i}
          src={src}
          alt={settings.name || 'Menu'}
          referrerPolicy="no-referrer"
          className={`absolute inset-0 w-full h-full object-cover transition-opacity duration-[1200ms] ease-out ${
            i === index ? 'opacity-100' : 'opacity-0'
          }`}
        />
      ))}

      {/* Overlay gradient */}
      <div className="absolute inset-0 bg-gradient-to-t from-[#0c0c0e] via-[#0c0c0e]/55 to-transparent pointer-events-none" />

      {/* Arrows */}
      {slides.length > 1 && (
        <>
          <button
            type="button"
            onClick={prev}
            aria-label="previous"
            className="absolute left-3 top-1/2 -translate-y-1/2 z-20 w-9 h-9 rounded-full bg-black/35 hover:bg-black/55 backdrop-blur text-white flex items-center justify-center border border-white/15 transition"
          >
            <ChevronLeft className="w-5 h-5 rtl:rotate-180" />
          </button>
          <button
            type="button"
            onClick={next}
            aria-label="next"
            className="absolute right-3 top-1/2 -translate-y-1/2 z-20 w-9 h-9 rounded-full bg-black/35 hover:bg-black/55 backdrop-blur text-white flex items-center justify-center border border-white/15 transition"
          >
            <ChevronRight className="w-5 h-5 rtl:rotate-180" />
          </button>
        </>
      )}

      {/* Dots */}
      {slides.length > 1 && (
        <div className="absolute bottom-3 right-4 z-20 flex items-center gap-1.5">
          {slides.map((_, i) => (
            <button
              key={i}
              onClick={() => go(i)}
              aria-label={`slide ${i + 1}`}
              className={`h-1.5 rounded-full transition-all ${
                i === index ? 'w-6 bg-[#e5a962]' : 'w-1.5 bg-white/50 hover:bg-white/80'
              }`}
            />
          ))}
        </div>
      )}

      {/* Content overlay */}
      <div className="relative z-10 h-full">{children}</div>
    </div>
  );
};
