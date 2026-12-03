import React, { useState } from 'react';
import { X, Image as ImageIcon, Check, Upload, Search, Sparkles } from 'lucide-react';
import { stockImageLibrary } from '../data/regionalPresets';

interface ImagePickerModalProps {
  title?: string;
  currentImage?: string;
  onSelectImage: (url: string) => void;
  onClose: () => void;
}

export const ImagePickerModal: React.FC<ImagePickerModalProps> = ({
  title = 'Görsel Seç / Değiştir',
  currentImage = '',
  onSelectImage,
  onClose,
}) => {
  const [selectedUrl, setSelectedUrl] = useState(currentImage);
  const [customInputUrl, setCustomInputUrl] = useState(currentImage);
  const [activeCategoryIndex, setActiveCategoryIndex] = useState(0);
  const [searchFilter, setSearchFilter] = useState('');

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (file.size > 3 * 1024 * 1024) {
        alert('Görsel boyutu 3MB dan küçük olmalıdır.');
        return;
      }
      const reader = new FileReader();
      reader.onload = (event) => {
        const result = event.target?.result as string;
        if (result) {
          setSelectedUrl(result);
          setCustomInputUrl(result);
        }
      };
      reader.readAsDataURL(file);
    }
  };

  const handleApply = () => {
    if (selectedUrl) {
      onSelectImage(selectedUrl);
      onClose();
    }
  };

  const activeCategory = stockImageLibrary[activeCategoryIndex];
  const filteredImages = activeCategory?.images.filter((img) =>
    img.title.toLowerCase().includes(searchFilter.toLowerCase())
  ) || [];

  return (
    <div className="fixed inset-0 z-[120] bg-black/80 backdrop-blur-md flex items-center justify-center p-4">
      <div className="bg-[#14131b] border border-[#2e2a3c] rounded-2xl w-full max-w-3xl max-h-[90vh] flex flex-col overflow-hidden shadow-2xl animate-in fade-in zoom-in-95 duration-200">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-[#252331] bg-[#1a1824]">
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-xl bg-[#e5a962]/10 text-[#e5a962]">
              <ImageIcon className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base font-bold font-cinzel text-[#f5e6d3]">{title}</h3>
              <p className="text-xs text-[#8c847d]">
                Yöresel stok galerisinden seçin, cihazınızdan yükleyin veya internet URL'si girin.
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 rounded-xl bg-[#252331] text-[#c8c0b6] hover:text-white transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content Body */}
        <div className="flex-1 overflow-y-auto p-6 space-y-6">
          {/* Active Preview & Custom URL Bar */}
          <div className="p-4 rounded-xl bg-[#0e0d13] border border-[#22202c] flex flex-col sm:flex-row items-center gap-4">
            <div className="w-24 h-24 rounded-xl overflow-hidden bg-[#1c1a24] border border-[#333042] shrink-0 flex items-center justify-center">
              {selectedUrl ? (
                <img
                  src={selectedUrl}
                  alt="Önizleme"
                  className="w-full h-full object-cover"
                  referrerPolicy="no-referrer"
                />
              ) : (
                <ImageIcon className="w-8 h-8 text-[#555]" />
              )}
            </div>

            <div className="flex-1 w-full space-y-2">
              <label className="text-xs font-semibold text-[#8c847d] uppercase block">
                Özel Görsel URL'si Girin veya Cihazdan Yükleyin:
              </label>
              <div className="flex flex-col sm:flex-row gap-2">
                <input
                  type="text"
                  placeholder="https://images.unsplash.com/..."
                  value={customInputUrl}
                  onChange={(e) => {
                    setCustomInputUrl(e.target.value);
                    setSelectedUrl(e.target.value);
                  }}
                  className="flex-1 px-3.5 py-2 rounded-xl bg-[#1a1824] border border-[#2e2c3d] text-xs text-white placeholder:text-[#555] focus:outline-none focus:border-[#e5a962]"
                />
                <label className="flex items-center justify-center gap-1.5 px-4 py-2 rounded-xl bg-[#23202e] hover:bg-[#2e2b3c] text-xs font-semibold text-[#f5e6d3] cursor-pointer border border-[#333042] transition shrink-0">
                  <Upload className="w-3.5 h-3.5 text-[#e5a962]" />
                  <span>Dosya Seç</span>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleFileUpload}
                    className="hidden"
                  />
                </label>
              </div>
            </div>
          </div>

          {/* Regional Stock Image Library */}
          <div className="space-y-3">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <div className="flex items-center gap-1.5 text-xs font-bold text-[#e5a962] font-cinzel">
                <Sparkles className="w-4 h-4" />
                <span>Hazır Yöresel ve Menü Görselleri Kütüphanesi</span>
              </div>
              <div className="relative">
                <Search className="w-3.5 h-3.5 absolute left-2.5 top-1/2 -translate-y-1/2 text-[#777]" />
                <input
                  type="text"
                  placeholder="Görsel ara..."
                  value={searchFilter}
                  onChange={(e) => setSearchFilter(e.target.value)}
                  className="pl-8 pr-3 py-1.5 rounded-lg bg-[#1a1824] border border-[#2c293a] text-xs text-white placeholder:text-[#666] focus:outline-none focus:border-[#e5a962]"
                />
              </div>
            </div>

            {/* Category Tabs */}
            <div className="flex items-center gap-2 overflow-x-auto pb-1.5 scrollbar-none">
              {stockImageLibrary.map((cat, idx) => (
                <button
                  key={cat.name}
                  onClick={() => setActiveCategoryIndex(idx)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap transition ${
                    activeCategoryIndex === idx
                      ? 'bg-[#e5a962] text-[#0c0c0e] shadow-sm'
                      : 'bg-[#1b1924] text-[#a8a098] hover:text-white border border-[#272433]'
                  }`}
                >
                  {cat.name}
                </button>
              ))}
            </div>

            {/* Grid of Stock Images */}
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3 max-h-64 overflow-y-auto pr-1">
              {filteredImages.map((img) => {
                const isSelected = selectedUrl === img.url;
                return (
                  <div
                    key={img.title + img.url}
                    onClick={() => {
                      setSelectedUrl(img.url);
                      setCustomInputUrl(img.url);
                    }}
                    className={`group relative rounded-xl overflow-hidden border cursor-pointer transition transform active:scale-95 ${
                      isSelected
                        ? 'border-[#e5a962] ring-2 ring-[#e5a962]/40 shadow-lg'
                        : 'border-[#262432] hover:border-[#423e54]'
                    }`}
                  >
                    <div className="aspect-[4/3] bg-[#161420] overflow-hidden">
                      <img
                        src={img.url}
                        alt={img.title}
                        className="w-full h-full object-cover group-hover:scale-105 transition duration-300"
                        referrerPolicy="no-referrer"
                        loading="lazy"
                      />
                    </div>
                    <div className="p-2 bg-[#121118]/90 backdrop-blur-xs">
                      <p className="text-[11px] font-medium text-[#f5e6d3] truncate">
                        {img.title}
                      </p>
                    </div>

                    {isSelected && (
                      <div className="absolute top-2 right-2 p-1 rounded-full bg-[#e5a962] text-[#0c0c0e] shadow-md">
                        <Check className="w-3.5 h-3.5 stroke-[3]" />
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* Footer Actions */}
        <div className="flex items-center justify-end gap-3 px-6 py-4 border-t border-[#252331] bg-[#1a1824]">
          <button
            onClick={onClose}
            className="px-4 py-2 rounded-xl bg-[#23212f] text-xs font-semibold text-[#c8c0b6] hover:text-white"
          >
            İptal
          </button>
          <button
            onClick={handleApply}
            disabled={!selectedUrl}
            className="flex items-center gap-1.5 px-6 py-2 rounded-xl bg-[#e5a962] hover:bg-[#d4944d] text-[#0c0c0e] font-bold text-xs shadow-md transition disabled:opacity-50"
          >
            <Check className="w-4 h-4" />
            <span>Bu Görseli Seç ve Uygula</span>
          </button>
        </div>
      </div>
    </div>
  );
};
