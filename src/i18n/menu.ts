import { Language } from '../types';

export interface MenuUIStrings {
  home: string;
  menu: string;
  story: string;
  contact: string;
  qrMenu: string;
  table: string;
  callWaiter: string;
  adminTitle: string;
  searchPlaceholder: string;
  allCategories: string;
  categories: string;
  categoryCount: (n: number) => string;
  noResults: string;
  noResultsDesc: string;
  addToCart: string;
  garsonCall: string;
  billCall: string;
  storyTitle: string;
  contactTitle: string;
  address: string;
  workingHours: string;
  weekday: string;
  weekend: string;
  directions: string;
  visitUs: string;
  loading: string;
}

export const menuUI: Record<Language, MenuUIStrings> = {
  TR: {
    home: 'Anasayfa',
    menu: 'Menü',
    story: 'Hikaye',
    contact: 'İletişim',
    qrMenu: 'QR Dijital Menü',
    table: 'Masa',
    callWaiter: 'Garson Çağır',
    adminTitle: 'Yönetici Paneli',
    searchPlaceholder: 'Menüde ürün veya lezzet ara (ör. semaver, serpme)...',
    allCategories: 'Tüm Kategoriler',
    categories: 'Kategoriler',
    categoryCount: (n) => `${n} Kategori`,
    noResults: 'Sonuç bulunamadı',
    noResultsDesc: 'Aramanızla eşleşen ürün yok. Farklı bir kelime deneyin.',
    addToCart: 'Detaylar',
    garsonCall: 'Garson Çağır',
    billCall: 'Hesap İste',
    storyTitle: 'Hikayemiz',
    contactTitle: 'İletişim & Konum',
    address: 'Adresimiz',
    workingHours: 'Çalışma Saatleri',
    weekday: 'Hafta İçi',
    weekend: 'Hafta Sonu',
    directions: 'Yol Tarifi Al (Google Maps)',
    visitUs: 'Bizi Ziyaret Edin',
    loading: 'Menü Yükleniyor...',
  },
  EN: {
    home: 'Home',
    menu: 'Menu',
    story: 'Story',
    contact: 'Contact',
    qrMenu: 'QR Digital Menu',
    table: 'Table',
    callWaiter: 'Call Waiter',
    adminTitle: 'Admin Panel',
    searchPlaceholder: 'Search the menu (e.g. tea, coffee, breakfast)...',
    allCategories: 'All Categories',
    categories: 'Categories',
    categoryCount: (n) => `${n} Categories`,
    noResults: 'No results found',
    noResultsDesc: 'No items match your search. Try another keyword.',
    addToCart: 'Details',
    garsonCall: 'Call Waiter',
    billCall: 'Request Bill',
    storyTitle: 'Our Story',
    contactTitle: 'Contact & Location',
    address: 'Our Address',
    workingHours: 'Opening Hours',
    weekday: 'Weekdays',
    weekend: 'Weekend',
    directions: 'Get Directions (Google Maps)',
    visitUs: 'Visit Us',
    loading: 'Loading Menu...',
  },
  KU: {
    home: 'Destpêk',
    menu: 'Menû',
    story: 'Çîrok',
    contact: 'Têkilî',
    qrMenu: 'Menûya Dîjîtal a QR',
    table: 'Mase',
    callWaiter: 'Garson Bang Kir',
    adminTitle: 'Panela Rêvebir',
    searchPlaceholder: 'Li menûyê bigere (mînak çay, qehwe)...',
    allCategories: 'Hemû Kategorî',
    categories: 'Kategorî',
    categoryCount: (n) => `${n} Kategorî`,
    noResults: 'Encam nehat dîtin',
    noResultsDesc: 'Tu berhem bi lêgerîna te re hevûdu nake. Peyveke din biceribîne.',
    addToCart: 'Hûragahî',
    garsonCall: 'Garson Bang Kir',
    billCall: 'Hesab Bixwaze',
    storyTitle: 'Çîroka Me',
    contactTitle: 'Têkilî & Cih',
    address: 'Navnîşana Me',
    workingHours: 'Saetên Kar',
    weekday: 'Rojên Hêfteyê',
    weekend: 'Dawîya Hêfteyê',
    directions: 'Rêyê Nîşan Bide (Google Maps)',
    visitUs: 'Serdana Me Bikin',
    loading: 'Menû Tê Barkirin...',
  },
};
