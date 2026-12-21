export type SiteLang = 'TR' | 'EN' | 'AR' | 'DE' | 'RU';

export const SITE_LANGS: { code: SiteLang; label: string; flag: string }[] = [
  { code: 'TR', label: 'Türkçe', flag: 'TR' },
  { code: 'EN', label: 'English', flag: 'EN' },
  { code: 'AR', label: 'العربية', flag: 'AR' },
  { code: 'DE', label: 'Deutsch', flag: 'DE' },
  { code: 'RU', label: 'Русский', flag: 'RU' },
];

export type LegalSlug = 'kvkk' | 'cerez-politikasi' | 'gizlilik-politikasi' | 'kullanim-kosullari';

// =======================================================
// Paket özellik/limit üreticileri
// Yalnızca projede GERÇEKTEN var olan modüller kullanılır:
// QR menü, ürün/kategori, tema, salon haritası, garson/hesap çağrısı,
// çok dilli menü (TR/EN/KU) ve destek. KDS/stok/reçete/Excel/rapor YOK.
// =======================================================
export type PlanKey = 'trial' | 'monthly' | 'quarterly' | 'semi_annual' | 'annual';
type FeatKey = 'qr' | 'content' | 'branding' | 'salon' | 'waiter' | 'multilang' | 'support';

const PLAN_RANK: Record<PlanKey, number> = { trial: 0, monthly: 1, quarterly: 2, semi_annual: 3, annual: 4 };
const FEAT_MIN: Record<FeatKey, number> = {
  qr: 0, content: 0, branding: 1, salon: 1, waiter: 3, multilang: 2, support: 2,
};

const FEATURE_LABELS: Record<SiteLang, Record<FeatKey, string>> = {
  TR: {
    qr: 'Dijital QR Menü & Masa QR Kodu',
    content: 'Ürün & Kategori Yönetimi',
    branding: 'Tema & Marka Özelleştirme',
    salon: 'Salon & Masa Haritası',
    waiter: 'Garson & Hesap Çağrısı',
    multilang: 'Çok Dilli Menü (TR/EN/KU)',
    support: 'Öncelikli WhatsApp Destek',
  },
  EN: {
    qr: 'Digital QR Menu & Table QR Code',
    content: 'Item & Category Management',
    branding: 'Theme & Branding',
    salon: 'Floor & Table Map',
    waiter: 'Waiter & Bill Call',
    multilang: 'Multilingual Menu (TR/EN/KU)',
    support: 'Priority WhatsApp Support',
  },
  DE: {
    qr: 'Digitale QR-Karte & Tisch-QR-Code',
    content: 'Artikel- & Kategorienverwaltung',
    branding: 'Theme & Branding',
    salon: 'Saal- & Tischplan',
    waiter: 'Kellner- & Rechnungsruf',
    multilang: 'Mehrsprachige Karte (TR/EN/KU)',
    support: 'Priorisierter WhatsApp-Support',
  },
  RU: {
    qr: 'Цифровое QR-меню и QR стола',
    content: 'Управление позициями и категориями',
    branding: 'Тема и брендинг',
    salon: 'Карта зала и столов',
    waiter: 'Вызов официанта и счёт',
    multilang: 'Многоязычное меню (TR/EN/KU)',
    support: 'Приоритетная поддержка WhatsApp',
  },
  AR: {
    qr: 'قائمة QR الرقمية وQR الطاولة',
    content: 'إدارة الأصناف والفئات',
    branding: 'السمة والعلامة التجارية',
    salon: 'خريطة الصالة والطاولات',
    waiter: 'نداء النادل والفاتورة',
    multilang: 'قائمة متعددة اللغات (TR/EN/KU)',
    support: 'دعم واتساب ذو أولوية',
  },
};

const VIP_LABEL: Record<SiteLang, string> = {
  TR: '7/24 VIP Destek',
  EN: '24/7 VIP Support',
  DE: '24/7 VIP-Support',
  RU: 'VIP-поддержка 24/7',
  AR: 'دعم VIP على مدار الساعة',
};

const PLAN_LIMITS: Record<PlanKey, { items: number | null; categories: number | null; tables: number | null }> = {
  trial: { items: 10, categories: 5, tables: 5 },
  monthly: { items: 60, categories: 15, tables: 20 },
  quarterly: { items: 150, categories: 30, tables: 50 },
  semi_annual: { items: 400, categories: 60, tables: 120 },
  annual: { items: null, categories: null, tables: null },
};

const LIMIT_WORDS: Record<SiteLang, { items: string; categories: string; tables: string; unlimited: string }> = {
  TR: { items: 'ürün', categories: 'kategori', tables: 'masa', unlimited: 'Sınırsız' },
  EN: { items: 'items', categories: 'categories', tables: 'tables', unlimited: 'Unlimited' },
  DE: { items: 'Artikel', categories: 'Kategorien', tables: 'Tische', unlimited: 'Unbegrenzt' },
  RU: { items: 'позиций', categories: 'категорий', tables: 'столов', unlimited: 'Без ограничений' },
  AR: { items: 'أصناف', categories: 'فئات', tables: 'طاولات', unlimited: 'غير محدود' },
};

export function planLimitLabel(lang: SiteLang, plan: PlanKey): string {
  const lim = PLAN_LIMITS[plan];
  const w = LIMIT_WORDS[lang];
  if (lim.items == null) return `${w.unlimited} ${w.items} · ${w.categories} · ${w.tables}`;
  return `${lim.items} ${w.items} · ${lim.categories} ${w.categories} · ${lim.tables} ${w.tables}`;
}

export function planFeatureRows(lang: SiteLang, plan: PlanKey): { label: string; included: boolean }[] {
  const rank = PLAN_RANK[plan];
  const keys: FeatKey[] = ['qr', 'content', 'branding', 'salon', 'waiter', 'multilang', 'support'];
  return keys.map((k) => ({
    label: k === 'support' && plan === 'annual' ? VIP_LABEL[lang] : FEATURE_LABELS[lang][k],
    included: rank >= FEAT_MIN[k],
  }));
}

export const LEGAL_SLUGS: LegalSlug[] = ['kvkk', 'cerez-politikasi', 'gizlilik-politikasi', 'kullanim-kosullari'];

export interface SiteUIStrings {
  brand: string;
  tagline: string;
  nav: { features: string; login: string; register: string; admin: string };
  cookie: {
    title: string;
    desc: string;
    acceptAll: string;
    onlyNecessary: string;
    customize: string;
    save: string;
    necessary: string;
    necessaryDesc: string;
    analytics: string;
    analyticsDesc: string;
    marketing: string;
    marketingDesc: string;
    alwaysActive: string;
    settingsTitle: string;
    saved: string;
  };
  footer: {
    legal: string;
    kvkk: string;
    cookiePolicy: string;
    privacy: string;
    terms: string;
    cookieSettings: string;
    rights: string;
    contact: string;
  };
  consent: { kvkk: string; required: string };
  legalTitles: Record<LegalSlug, string>;
  landing: {
    heroBadge: string;
    heroTitle1: string;
    heroHighlight: string;
    heroDesc: string;
    ctaPanel: string;
    ctaTrial: string;
    ctaFeatures: string;
    mockSpecial: string;
    mockTable: string;
    mockScanned: string;
    mockNewOrder: string;
    featuresBadge: string;
    featuresTitle: string;
    featuresHighlight: string;
    featuresSub: string;
    features: { title: string; desc: string }[];
    ctaCardTitle: string;
    ctaCardDesc: string;
    ctaCardButton: string;
    preFooter: {
      badge: string;
      title: string;
      highlight: string;
      desc: string;
      primary: string;
      secondary: string;
      stats: { value: string; label: string }[];
    };
    siteFooter: {
      about: string;
      product: string;
      features: string;
      register: string;
      admin: string;
      legal: string;
      contact: string;
      contactNote: string;
    };
    pricing: {
      badge: string;
      title: string;
      highlight: string;
      subtitle: string;
      perMonth: string;
      perPeriod: string;
      popular: string;
      free: string;
      contact: string;
      features: string;
      note: string;
      plans: {
        key: string;
        name: string;
        price: string;
        period: string;
        desc: string;
        limits: string;
        features: { label: string; included: boolean }[];
        cta: string;
      }[];
    };
  };
}export const siteUI: Record<SiteLang, SiteUIStrings> = {
  TR: {
    brand: 'Polimersoft',
    tagline: 'Yeni Nesil QR Menü',
    nav: { features: 'Özellikler', login: 'Yönetici Girişi', register: '7 Gün Ücretsiz Dene', admin: 'Yönetim Paneli' },
    cookie: {
      title: 'Çerez Tercihleri',
      desc: 'Size daha iyi bir deneyim sunmak için çerezler kullanıyoruz. Zorunlu çerezler sitenin çalışması için gereklidir; diğerleri tercihinize bağlıdır.',
      acceptAll: 'Tümünü Kabul Et',
      onlyNecessary: 'Sadece Zorunlu Çerezler',
      customize: 'Çerez Ayarları (Özelleştir)',
      save: 'Tercihleri Kaydet',
      necessary: 'Zorunlu Çerezler',
      necessaryDesc: 'Oturum, güvenlik ve temel işlevler için gereklidir. Kapatılamaz.',
      analytics: 'Performans & Analitik Çerezleri',
      analyticsDesc: 'Sitenin nasıl kullanıldığını anlamamıza ve geliştirmemize yardımcı olur.',
      marketing: 'Pazarlama Çerezleri',
      marketingDesc: 'Size daha alakalı içerik ve kampanyalar sunmak için kullanılır.',
      alwaysActive: 'Her zaman aktif',
      settingsTitle: 'Çerez Ayarları',
      saved: 'Tercihleriniz kaydedildi.',
    },
    footer: {
      legal: 'Yasal',
      kvkk: 'KVKK Aydınlatma Metni',
      cookiePolicy: 'Çerez Politikası',
      privacy: 'Gizlilik Politikası',
      terms: 'Kullanım Koşulları',
      cookieSettings: 'Çerez Ayarları',
      rights: 'Tüm hakları saklıdır.',
      contact: 'İletişim',
    },
    consent: {
      kvkk: "KVKK Aydınlatma Metni'ni okudum, aydınlatıldım.",
      required: 'Devam etmek için KVKK onayı gereklidir.',
    },
    legalTitles: {
      kvkk: 'KVKK Aydınlatma Metni',
      'cerez-politikasi': 'Çerez (Cookie) Politikası',
      'gizlilik-politikasi': 'Gizlilik Politikası',
      'kullanim-kosullari': 'Kullanım Koşulları',
    },
    landing: {
      heroBadge: 'Yeni Nesil Deneyim',
      heroTitle1: 'Restoranınızı',
      heroHighlight: 'Geleceğe Taşıyın',
      heroDesc: 'Gelişmiş dijital menü altyapısı, gerçek zamanlı sipariş yönetimi ve kesintisiz müşteri deneyimi ile restoranınızın hizmet kalitesini ve prestijini en üst seviyeye taşıyın.',
      ctaPanel: 'Panele Git',
      ctaTrial: '7 Gün Ücretsiz Dene',
      ctaFeatures: 'Özellikler',
      mockSpecial: 'Özel Lezzetler',
      mockTable: 'Masa 12',
      mockScanned: 'QR Okutuldu',
      mockNewOrder: 'Yeni Sipariş',
      featuresBadge: 'Neler Sunuyoruz',
      featuresTitle: 'Restoranınız İçin',
      featuresHighlight: 'Eksiksiz Çözüm',
      featuresSub: 'Menüden masaya, mutfaktan raporlamaya kadar ihtiyacınız olan her şey tek bir panelde. Kurulum yok, uygulama indirme yok.',
      features: [
        { title: 'Müşteri İçin Sıfır Kurulum', desc: 'Müşterileriniz masadaki QR kodu telefon kamerasıyla okutur ve uygulama indirmeden menünüze anında ulaşır. Mobil öncelikli, hızlı ve akıcı bir deneyim — beklemeden sipariş fikri, beklemeden menü.' },
        { title: 'Anlık Fiyat & Ürün Güncelleme', desc: 'Fiyat değiştirdiğinizde ya da bir ürünü tükendi olarak işaretlediğinizde masalardaki menü saniyesinde güncellenir. Yeniden baskı, yeniden QR — yok.' },
        { title: 'Masa Bazlı QR Kodlar', desc: 'Her masa için ayrı QR kod üretin, PNG olarak indirin veya tek tıkla yazdırın. Masa numarası QR içine gömülür; sipariş ve garson çağrısı hangi masadan geldiği net görünür.' },
        { title: 'Garson & Hesap Çağrısı', desc: 'Müşteri tek dokunuşla garson veya hesap çağırır. Çağrılar yönetim panelinde masa bilgisiyle anlık olarak düşer; personel işi bitince tek tıkla kapatır.' },
        { title: 'Kategoriler & Sınırsız Ürün', desc: 'Sıcak içecekler, kahvaltı, tatlı, ana yemek… Kategorilerinizi ve ürünlerinizi dilediğiniz sırayla düzenleyin. Görsel, açıklama, fiyat ve öne çıkan rozetleri (Popüler, Şefin Seçimi, Yeni) yönetin.' },
        { title: 'Çok Dilli Menü', desc: 'Türkçe, İngilizce ve Kürtçe içerik desteği. Turist müşterileriniz kendi dilinde okur; siz tek panelden tüm dilleri yönetirsiniz.' },
        { title: 'Logo, Kapak & Hikaye', desc: "Restoranınızın logosu, kapak görseli, galeri fotoğrafları ve 'Hikayemiz / Tarihçe' bölümüyle menünüzü markanıza özel bir dijital vitrine dönüştürün." },
        { title: 'Rol Bazlı Güvenli Erişim', desc: 'Süper yönetici, kurum yöneticisi ve personel için ayrı yetkiler. Kurumlar birbirinin verisini görmez; her kullanıcı yalnızca yetkili olduğu alanlara erişir.' },
        { title: 'Lisans & Abonelik Yönetimi', desc: 'Deneme, aylık ve yıllık paketler; kalan gün takibi ve otomatik süre uyarıları. Süre bitiminde güvenli kilit, tek tıkla WhatsApp üzerinden yenileme talebi.' },
      ],
      ctaCardTitle: '7 Gün Ücretsiz Deneyin',
      ctaCardDesc: 'Kredi kartı yok, kurulum yok. Dakikalar içinde menünüz yayında.',
      ctaCardButton: 'Hemen Başla',
      preFooter: {
        badge: 'Polimersoft QR Menü',
        title: 'Restoranınız için',
        highlight: 'tek ihtiyacınız',
        desc: 'Polimersoft; restoran ve cafeler için geliştirilmiş bulut tabanlı bir QR menü ve işletme yönetim platformudur. Menünüzü dakikalar içinde dijitalleştirin; fiyat, masa, QR kod ve garson çağrılarını tek panelden yönetin. Kurulum ve uygulama indirme gerekmez.',
        primary: '7 Gün Ücretsiz Dene',
        secondary: 'Yönetici Girişi',
        stats: [
          { value: '5 Dil', label: 'Çok dilli menü' },
          { value: '7 Gün', label: 'Ücretsiz deneme' },
          { value: 'Tek Panel', label: 'Tüm yönetim' },
        ],
      },
      siteFooter: {
        about: 'Restoran ve cafeler için yeni nesil QR menü ve işletme yönetim platformu.',
        product: 'Ürün',
        features: 'Özellikler',
        register: 'Ücretsiz Kayıt',
        admin: 'Yönetici Girişi',
        legal: 'Yasal',
        contact: 'İletişim',
        contactNote: 'Sorularınız için bize ulaşın.',
      },
      pricing: {
        badge: 'Fiyatlandırma',
        title: 'Size Uygun',
        highlight: 'Paketi Seçin',
        subtitle: 'Gizli ücret yok. İhtiyacınıza göre esnek paketler; satın almak için WhatsApp üzerinden bize ulaşın.',
        perMonth: '/ay',
        perPeriod: '/dönem',
        popular: 'En Popüler',
        free: 'Ücretsiz',
        contact: 'WhatsApp ile İletişime Geç',
        features: 'Neler dahil',
        note: 'Fiyatlar bilgilendirme amaçlıdır. Güncel fiyat ve kampanyalar için WhatsApp üzerinden iletişime geçin.',
        plans: [
          { key: 'trial', name: 'Ücretsiz Deneme', price: '0 ₺', period: '7 gün', desc: 'Temel QR menüyü keşfedin', limits: planLimitLabel('TR', 'trial'), features: planFeatureRows('TR', 'trial'), cta: 'Ücretsiz Denemeyi Başlat' },
          { key: 'monthly', name: 'Aylık', price: 'Bize Sorun', period: '/ay', desc: 'Küçük işletmeler için esnek', limits: planLimitLabel('TR', 'monthly'), features: planFeatureRows('TR', 'monthly'), cta: 'WhatsApp ile İletişime Geç' },
          { key: 'quarterly', name: '3 Aylık', price: 'Bize Sorun', period: '/3 ay', desc: 'Çok dilli menüyle öne çıkın', limits: planLimitLabel('TR', 'quarterly'), features: planFeatureRows('TR', 'quarterly'), cta: 'WhatsApp ile İletişime Geç' },
          { key: 'semi_annual', name: '6 Aylık', price: 'Bize Sorun', period: '/6 ay', desc: 'Operasyonu tam yönetin', limits: planLimitLabel('TR', 'semi_annual'), features: planFeatureRows('TR', 'semi_annual'), cta: 'WhatsApp ile İletişime Geç' },
          { key: 'annual', name: 'Yıllık', price: 'Bize Sorun', period: '/yıl', desc: 'Tüm özellikler, sınırsız', limits: planLimitLabel('TR', 'annual'), features: planFeatureRows('TR', 'annual'), cta: 'WhatsApp ile İletişime Geç' },
        ],
      },
    },
  },
  EN: {
    brand: 'Polimersoft',
    tagline: 'Next-Generation QR Menu',
    nav: { features: 'Features', login: 'Admin Login', register: 'Start 7-Day Free Trial', admin: 'Dashboard' },
    cookie: {
      title: 'Cookie Preferences',
      desc: 'We use cookies to give you a better experience. Essential cookies are required for the site to work; the rest depend on your choice.',
      acceptAll: 'Accept All',
      onlyNecessary: 'Only Essential Cookies',
      customize: 'Cookie Settings (Customize)',
      save: 'Save Preferences',
      necessary: 'Essential Cookies',
      necessaryDesc: 'Required for session, security and core functionality. Cannot be disabled.',
      analytics: 'Performance & Analytics Cookies',
      analyticsDesc: 'Help us understand how the site is used so we can improve it.',
      marketing: 'Marketing Cookies',
      marketingDesc: 'Used to show you more relevant content and campaigns.',
      alwaysActive: 'Always active',
      settingsTitle: 'Cookie Settings',
      saved: 'Your preferences have been saved.',
    },
    footer: {
      legal: 'Legal',
      kvkk: 'KVKK Privacy Notice',
      cookiePolicy: 'Cookie Policy',
      privacy: 'Privacy Policy',
      terms: 'Terms of Use',
      cookieSettings: 'Cookie Settings',
      rights: 'All rights reserved.',
      contact: 'Contact',
    },
    consent: {
      kvkk: 'I have read and been informed by the KVKK Privacy Notice.',
      required: 'KVKK consent is required to continue.',
    },
    legalTitles: {
      kvkk: 'KVKK Privacy Notice',
      'cerez-politikasi': 'Cookie Policy',
      'gizlilik-politikasi': 'Privacy Policy',
      'kullanim-kosullari': 'Terms of Use',
    },
    landing: {
      heroBadge: 'Next-Generation Experience',
      heroTitle1: 'Take Your Restaurant',
      heroHighlight: 'Into the Future',
      heroDesc: 'Elevate your service quality and prestige with an advanced digital menu infrastructure, real-time order management and a seamless customer experience.',
      ctaPanel: 'Go to Dashboard',
      ctaTrial: 'Start 7-Day Free Trial',
      ctaFeatures: 'Features',
      mockSpecial: 'Signature Flavors',
      mockTable: 'Table 12',
      mockScanned: 'QR Scanned',
      mockNewOrder: 'New Order',
      featuresBadge: 'What We Offer',
      featuresTitle: 'The Complete Solution',
      featuresHighlight: 'for Your Restaurant',
      featuresSub: 'Everything you need — from menu to table, from kitchen to reporting — in a single panel. No installation, no app download.',
      features: [
        { title: 'Zero Setup for Guests', desc: 'Guests scan the QR on the table with their phone camera and reach your menu instantly — no app download. Mobile-first, fast and fluid: no waiting to see the menu.' },
        { title: 'Instant Price & Product Updates', desc: 'When you change a price or mark an item as sold out, the menu on every table updates in seconds. No reprints, no re-issued QR codes.' },
        { title: 'Table-Specific QR Codes', desc: 'Generate a separate QR for each table, download as PNG or print in one click. The table number is embedded in the QR, so orders and waiter calls clearly show their table.' },
        { title: 'Waiter & Bill Calls', desc: 'Guests call a waiter or the bill with one tap. Calls appear instantly in the dashboard with table info; staff close them with a single click once handled.' },
        { title: 'Categories & Unlimited Items', desc: 'Hot drinks, breakfast, desserts, main courses… Arrange categories and items in any order. Manage images, descriptions, prices and highlight badges (Popular, Chef’s Choice, New).' },
        { title: 'Multilingual Menu', desc: 'Turkish, English and Kurdish content support. Tourists read in their own language; you manage all languages from a single panel.' },
        { title: 'Logo, Cover & Story', desc: 'With your logo, cover image, gallery photos and a “Our Story / History” section, turn your menu into a digital showcase tailored to your brand.' },
        { title: 'Role-Based Secure Access', desc: 'Separate permissions for super admin, institution admin and staff. Institutions never see each other’s data; each user accesses only what they are authorized for.' },
        { title: 'License & Subscription Management', desc: 'Trial, monthly and annual packages; remaining-day tracking and automatic expiry alerts. Secure lock on expiry and one-tap renewal request via WhatsApp.' },
      ],
      ctaCardTitle: 'Try It Free for 7 Days',
      ctaCardDesc: 'No credit card, no setup. Your menu is live in minutes.',
      ctaCardButton: 'Get Started',
      preFooter: {
        badge: 'Polimersoft QR Menu',
        title: 'Everything your restaurant',
        highlight: 'needs, in one place',
        desc: 'Polimersoft is a cloud-based QR menu and business management platform built for restaurants and cafés. Digitize your menu in minutes and manage prices, tables, QR codes and waiter calls from a single panel. No installation, no app download.',
        primary: 'Start 7-Day Free Trial',
        secondary: 'Admin Login',
        stats: [
          { value: '5 Languages', label: 'Multilingual menu' },
          { value: '7 Days', label: 'Free trial' },
          { value: 'One Panel', label: 'Full management' },
        ],
      },
      siteFooter: {
        about: 'Next-generation QR menu and business management platform for restaurants and cafés.',
        product: 'Product',
        features: 'Features',
        register: 'Free Sign Up',
        admin: 'Admin Login',
        legal: 'Legal',
        contact: 'Contact',
        contactNote: 'Reach out to us with your questions.',
      },
      pricing: {
        badge: 'Pricing',
        title: 'Choose the Plan',
        highlight: 'That Fits You',
        subtitle: 'No hidden fees. Flexible packages for every need; contact us on WhatsApp to purchase.',
        perMonth: '/month',
        perPeriod: '/period',
        popular: 'Most Popular',
        free: 'Free',
        contact: 'Contact via WhatsApp',
        features: 'What’s included',
        note: 'Prices are for information only. Contact us on WhatsApp for current prices and campaigns.',
        plans: [
          { key: 'trial', name: 'Free Trial', price: '0', period: '7 days', desc: 'Explore the basic QR menu', limits: planLimitLabel('EN', 'trial'), features: planFeatureRows('EN', 'trial'), cta: 'Start Free Trial' },
          { key: 'monthly', name: 'Monthly', price: 'Ask us', period: '/month', desc: 'Flexible for small businesses', limits: planLimitLabel('EN', 'monthly'), features: planFeatureRows('EN', 'monthly'), cta: 'Contact via WhatsApp' },
          { key: 'quarterly', name: '3 Months', price: 'Ask us', period: '/3 mo', desc: 'Stand out with a multilingual menu', limits: planLimitLabel('EN', 'quarterly'), features: planFeatureRows('EN', 'quarterly'), cta: 'Contact via WhatsApp' },
          { key: 'semi_annual', name: '6 Months', price: 'Ask us', period: '/6 mo', desc: 'Run the full operation', limits: planLimitLabel('EN', 'semi_annual'), features: planFeatureRows('EN', 'semi_annual'), cta: 'Contact via WhatsApp' },
          { key: 'annual', name: 'Annual', price: 'Ask us', period: '/year', desc: 'All features, unlimited', limits: planLimitLabel('EN', 'annual'), features: planFeatureRows('EN', 'annual'), cta: 'Contact via WhatsApp' },
        ],
      },
    },
  },
  DE: {
    brand: 'Polimersoft',
    tagline: 'QR-Speisekarte der nächsten Generation',
    nav: { features: 'Funktionen', login: 'Admin-Anmeldung', register: '7 Tage kostenlos testen', admin: 'Dashboard' },
    cookie: {
      title: 'Cookie-Einstellungen',
      desc: 'Wir verwenden Cookies, um Ihnen ein besseres Erlebnis zu bieten. Notwendige Cookies sind für den Betrieb erforderlich; die übrigen hängen von Ihrer Wahl ab.',
      acceptAll: 'Alle akzeptieren',
      onlyNecessary: 'Nur notwendige Cookies',
      customize: 'Cookie-Einstellungen (Anpassen)',
      save: 'Einstellungen speichern',
      necessary: 'Notwendige Cookies',
      necessaryDesc: 'Erforderlich für Sitzung, Sicherheit und Kernfunktionen. Nicht deaktivierbar.',
      analytics: 'Performance- & Analyse-Cookies',
      analyticsDesc: 'Helfen uns zu verstehen, wie die Seite genutzt wird, um sie zu verbessern.',
      marketing: 'Marketing-Cookies',
      marketingDesc: 'Werden verwendet, um relevantere Inhalte und Kampagnen anzuzeigen.',
      alwaysActive: 'Immer aktiv',
      settingsTitle: 'Cookie-Einstellungen',
      saved: 'Ihre Einstellungen wurden gespeichert.',
    },
    footer: {
      legal: 'Rechtliches',
      kvkk: 'KVKK-Datenschutzhinweis',
      cookiePolicy: 'Cookie-Richtlinie',
      privacy: 'Datenschutzerklärung',
      terms: 'Nutzungsbedingungen',
      cookieSettings: 'Cookie-Einstellungen',
      rights: 'Alle Rechte vorbehalten.',
      contact: 'Kontakt',
    },
    consent: {
      kvkk: 'Ich habe den KVKK-Datenschutzhinweis gelesen und wurde informiert.',
      required: 'Zur Fortsetzung ist die KVKK-Zustimmung erforderlich.',
    },
    legalTitles: {
      kvkk: 'KVKK-Datenschutzhinweis',
      'cerez-politikasi': 'Cookie-Richtlinie',
      'gizlilik-politikasi': 'Datenschutzerklärung',
      'kullanim-kosullari': 'Nutzungsbedingungen',
    },
    landing: {
      heroBadge: 'Erlebnis der nächsten Generation',
      heroTitle1: 'Bringen Sie Ihr Restaurant',
      heroHighlight: 'in die Zukunft',
      heroDesc: 'Steigern Sie Servicequalität und Prestige Ihres Restaurants mit fortschrittlicher digitaler Menü-Infrastruktur, Echtzeit-Auftragsverwaltung und einem nahtlosen Kundenerlebnis.',
      ctaPanel: 'Zum Dashboard',
      ctaTrial: '7 Tage kostenlos testen',
      ctaFeatures: 'Funktionen',
      mockSpecial: 'Besondere Spezialitäten',
      mockTable: 'Tisch 12',
      mockScanned: 'QR gescannt',
      mockNewOrder: 'Neue Bestellung',
      featuresBadge: 'Was wir bieten',
      featuresTitle: 'Die komplette Lösung',
      featuresHighlight: 'für Ihr Restaurant',
      featuresSub: 'Alles, was Sie brauchen — von der Speisekarte bis zum Tisch, von der Küche bis zum Reporting — in einem einzigen Panel. Keine Installation, kein App-Download.',
      features: [
        { title: 'Keine Einrichtung für Gäste', desc: 'Gäste scannen den QR-Code am Tisch mit der Handykamera und erreichen Ihre Speisekarte sofort — ohne App-Download. Mobil-first, schnell und flüssig.' },
        { title: 'Sofortige Preis- & Produktupdates', desc: 'Wenn Sie einen Preis ändern oder einen Artikel als ausverkauft markieren, aktualisiert sich die Speisekarte an allen Tischen in Sekunden. Kein Neudruck, kein neuer QR-Code.' },
        { title: 'Tischspezifische QR-Codes', desc: 'Erzeugen Sie für jeden Tisch einen eigenen QR-Code, laden Sie ihn als PNG herunter oder drucken Sie ihn mit einem Klick. Die Tischnummer ist im QR enthalten.' },
        { title: 'Kellner- & Rechnungsruf', desc: 'Gäste rufen mit einem Tippen den Kellner oder die Rechnung. Anrufe erscheinen sofort mit Tischinfo im Dashboard; Mitarbeiter schließen sie mit einem Klick.' },
        { title: 'Kategorien & unbegrenzte Artikel', desc: 'Heißgetränke, Frühstück, Desserts, Hauptgerichte… Ordnen Sie Kategorien und Artikel beliebig. Verwalten Sie Bilder, Beschreibungen, Preise und Badges (Beliebt, Chefempfehlung, Neu).' },
        { title: 'Mehrsprachige Speisekarte', desc: 'Unterstützung für Türkisch, Englisch und Kurdisch. Touristen lesen in ihrer Sprache; Sie verwalten alle Sprachen in einem Panel.' },
        { title: 'Logo, Titelbild & Geschichte', desc: 'Mit Logo, Titelbild, Galeriefotos und einem Bereich „Unsere Geschichte / Historie" machen Sie Ihre Speisekarte zu einer markengerechten digitalen Vitrine.' },
        { title: 'Rollenbasierter sicherer Zugriff', desc: 'Getrennte Rechte für Super-Admin, Institutions-Admin und Personal. Institutionen sehen keine Daten anderer; jeder Nutzer greift nur auf autorisierte Bereiche zu.' },
        { title: 'Lizenz- & Aboverwaltung', desc: 'Test-, Monats- und Jahrespakete; Resttage-Tracking und automatische Ablaufwarnungen. Sichere Sperre bei Ablauf und Verlängerungsanfrage per WhatsApp mit einem Klick.' },
      ],
      ctaCardTitle: '7 Tage kostenlos testen',
      ctaCardDesc: 'Keine Kreditkarte, keine Einrichtung. Ihre Speisekarte ist in Minuten online.',
      ctaCardButton: 'Jetzt starten',
      preFooter: {
        badge: 'Polimersoft QR-Menü',
        title: 'Alles, was Ihr Restaurant',
        highlight: 'braucht — an einem Ort',
        desc: 'Polimersoft ist eine cloudbasierte QR-Menü- und Betriebsmanagement-Plattform für Restaurants und Cafés. Digitalisieren Sie Ihre Speisekarte in Minuten und verwalten Sie Preise, Tische, QR-Codes und Kellnerrufe in einem Panel. Keine Installation, kein App-Download.',
        primary: '7 Tage kostenlos testen',
        secondary: 'Admin-Anmeldung',
        stats: [
          { value: '5 Sprachen', label: 'Mehrsprachige Karte' },
          { value: '7 Tage', label: 'Kostenlos testen' },
          { value: 'Ein Panel', label: 'Komplette Verwaltung' },
        ],
      },
      siteFooter: {
        about: 'QR-Menü- und Betriebsmanagement-Plattform der nächsten Generation für Restaurants und Cafés.',
        product: 'Produkt',
        features: 'Funktionen',
        register: 'Kostenlos registrieren',
        admin: 'Admin-Anmeldung',
        legal: 'Rechtliches',
        contact: 'Kontakt',
        contactNote: 'Kontaktieren Sie uns bei Fragen.',
      },
      pricing: {
        badge: 'Preise',
        title: 'Wählen Sie das',
        highlight: 'passende Paket',
        subtitle: 'Keine versteckten Kosten. Flexible Pakete für jeden Bedarf; zum Kauf kontaktieren Sie uns per WhatsApp.',
        perMonth: '/Monat',
        perPeriod: '/Zeitraum',
        popular: 'Am beliebtesten',
        free: 'Kostenlos',
        contact: 'Per WhatsApp kontaktieren',
        features: 'Was ist enthalten',
        note: 'Preise dienen nur zur Information. Kontaktieren Sie uns per WhatsApp für aktuelle Preise und Aktionen.',
        plans: [
          { key: 'trial', name: 'Kostenlos testen', price: '0', period: '7 Tage', desc: 'Die einfache QR-Karte entdecken', limits: planLimitLabel('DE', 'trial'), features: planFeatureRows('DE', 'trial'), cta: 'Kostenlos starten' },
          { key: 'monthly', name: 'Monatlich', price: 'Auf Anfrage', period: '/Monat', desc: 'Flexibel für kleine Betriebe', limits: planLimitLabel('DE', 'monthly'), features: planFeatureRows('DE', 'monthly'), cta: 'Per WhatsApp kontaktieren' },
          { key: 'quarterly', name: '3 Monate', price: 'Auf Anfrage', period: '/3 Mon.', desc: 'Mit mehrsprachiger Karte überzeugen', limits: planLimitLabel('DE', 'quarterly'), features: planFeatureRows('DE', 'quarterly'), cta: 'Per WhatsApp kontaktieren' },
          { key: 'semi_annual', name: '6 Monate', price: 'Auf Anfrage', period: '/6 Mon.', desc: 'Den ganzen Betrieb steuern', limits: planLimitLabel('DE', 'semi_annual'), features: planFeatureRows('DE', 'semi_annual'), cta: 'Per WhatsApp kontaktieren' },
          { key: 'annual', name: 'Jährlich', price: 'Auf Anfrage', period: '/Jahr', desc: 'Alle Funktionen, unbegrenzt', limits: planLimitLabel('DE', 'annual'), features: planFeatureRows('DE', 'annual'), cta: 'Per WhatsApp kontaktieren' },
        ],
      },
    },
  },
  RU: {
    brand: 'Polimersoft',
    tagline: 'QR-меню нового поколения',
    nav: { features: 'Возможности', login: 'Вход для администратора', register: '7 дней бесплатно', admin: 'Панель управления' },
    cookie: {
      title: 'Настройки файлов cookie',
      desc: 'Мы используем файлы cookie для удобства. Обязательные cookie необходимы для работы сайта, остальные — по вашему выбору.',
      acceptAll: 'Принять все',
      onlyNecessary: 'Только обязательные',
      customize: 'Настроить cookie',
      save: 'Сохранить настройки',
      necessary: 'Обязательные cookie',
      necessaryDesc: 'Необходимы для сессии, безопасности и основных функций. Отключить нельзя.',
      analytics: 'Аналитические cookie',
      analyticsDesc: 'Помогают понять, как используется сайт, чтобы улучшать его.',
      marketing: 'Маркетинговые cookie',
      marketingDesc: 'Используются для показа более релевантного контента и кампаний.',
      alwaysActive: 'Всегда активно',
      settingsTitle: 'Настройки cookie',
      saved: 'Ваши настройки сохранены.',
    },
    footer: {
      legal: 'Правовая информация',
      kvkk: 'Уведомление KVKK',
      cookiePolicy: 'Политика cookie',
      privacy: 'Политика конфиденциальности',
      terms: 'Условия использования',
      cookieSettings: 'Настройки cookie',
      rights: 'Все права защищены.',
      contact: 'Контакты',
    },
    consent: {
      kvkk: 'Я прочитал(а) и принимаю Уведомление KVKK.',
      required: 'Для продолжения необходимо согласие KVKK.',
    },
    legalTitles: {
      kvkk: 'Уведомление KVKK',
      'cerez-politikasi': 'Политика cookie',
      'gizlilik-politikasi': 'Политика конфиденциальности',
      'kullanim-kosullari': 'Условия использования',
    },
    landing: {
      heroBadge: 'Опыт нового поколения',
      heroTitle1: 'Выведите ресторан',
      heroHighlight: 'в будущее',
      heroDesc: 'Повысьте качество обслуживания и престиж ресторана с продвинутой инфраструктурой цифрового меню, управлением заказами в реальном времени и безупречным клиентским опытом.',
      ctaPanel: 'В панель',
      ctaTrial: '7 дней бесплатно',
      ctaFeatures: 'Возможности',
      mockSpecial: 'Фирменные блюда',
      mockTable: 'Стол 12',
      mockScanned: 'QR отсканирован',
      mockNewOrder: 'Новый заказ',
      featuresBadge: 'Что мы предлагаем',
      featuresTitle: 'Полное решение',
      featuresHighlight: 'для вашего ресторана',
      featuresSub: 'Всё необходимое — от меню до стола, от кухни до отчётности — в одной панели. Без установки и загрузки приложений.',
      features: [
        { title: 'Без установки для гостей', desc: 'Гости сканируют QR-код на столе камерой телефона и сразу открывают меню — без загрузки приложения. Быстро и удобно на мобильных.' },
        { title: 'Мгновенное обновление цен и блюд', desc: 'При изменении цены или отметке «нет в наличии» меню на всех столах обновляется за секунды. Без перепечатки и новых QR-кодов.' },
        { title: 'QR-коды для каждого стола', desc: 'Создайте отдельный QR для каждого стола, скачайте в PNG или распечатайте в один клик. Номер стола встроен в код.' },
        { title: 'Вызов официанта и счёта', desc: 'Гость одним касанием вызывает официанта или счёт. Вызовы мгновенно появляются в панели с номером стола; сотрудник закрывает их одним кликом.' },
        { title: 'Категории и неограниченные блюда', desc: 'Горячие напитки, завтраки, десерты, основные блюда… Упорядочивайте категории и блюда. Управляйте фото, описаниями, ценами и бейджами (Популярное, Выбор шефа, Новинка).' },
        { title: 'Многоязычное меню', desc: 'Поддержка турецкого, английского и курдского языков. Туристы читают на своём языке; вы управляете всеми языками из одной панели.' },
        { title: 'Логотип, обложка и история', desc: 'С логотипом, обложкой, фотогалереей и разделом «Наша история» превратите меню в цифровую витрину вашего бренда.' },
        { title: 'Безопасный доступ по ролям', desc: 'Отдельные права для супер-админа, админа учреждения и персонала. Учреждения не видят данные друг друга; каждый пользователь имеет доступ только к разрешённому.' },
        { title: 'Управление лицензией и подпиской', desc: 'Пробные, месячные и годовые пакеты; отслеживание оставшихся дней и автонапоминания. Безопасная блокировка при истечении и запрос продления в WhatsApp в один клик.' },
      ],
      ctaCardTitle: 'Попробуйте бесплатно 7 дней',
      ctaCardDesc: 'Без банковской карты и установки. Меню заработает за минуты.',
      ctaCardButton: 'Начать',
      preFooter: {
        badge: 'Polimersoft QR-меню',
        title: 'Всё, что нужно вашему ресторану',
        highlight: 'в одном месте',
        desc: 'Polimersoft — облачная платформа QR-меню и управления бизнесом для ресторанов и кафе. Оцифруйте меню за минуты и управляйте ценами, столами, QR-кодами и вызовами официанта из одной панели. Без установки и загрузки приложений.',
        primary: '7 дней бесплатно',
        secondary: 'Вход для администратора',
        stats: [
          { value: '5 языков', label: 'Многоязычное меню' },
          { value: '7 дней', label: 'Бесплатный период' },
          { value: 'Одна панель', label: 'Полное управление' },
        ],
      },
      siteFooter: {
        about: 'Платформа QR-меню и управления бизнесом нового поколения для ресторанов и кафе.',
        product: 'Продукт',
        features: 'Возможности',
        register: 'Бесплатная регистрация',
        admin: 'Вход для администратора',
        legal: 'Правовая информация',
        contact: 'Контакты',
        contactNote: 'Свяжитесь с нами по вопросам.',
      },
      pricing: {
        badge: 'Цены',
        title: 'Выберите подходящий',
        highlight: 'пакет',
        subtitle: 'Без скрытых платежей. Гибкие пакеты под любые задачи; для покупки свяжитесь с нами в WhatsApp.',
        perMonth: '/мес',
        perPeriod: '/период',
        popular: 'Популярный',
        free: 'Бесплатно',
        contact: 'Связаться в WhatsApp',
        features: 'Что входит',
        note: 'Цены указаны для ознакомления. Актуальные цены и акции — в WhatsApp.',
        plans: [
          { key: 'trial', name: 'Пробный', price: '0', period: '7 дней', desc: 'Познакомьтесь с базовым QR-меню', limits: planLimitLabel('RU', 'trial'), features: planFeatureRows('RU', 'trial'), cta: 'Начать бесплатно' },
          { key: 'monthly', name: 'Месячный', price: 'Уточнить', period: '/мес', desc: 'Гибко для малого бизнеса', limits: planLimitLabel('RU', 'monthly'), features: planFeatureRows('RU', 'monthly'), cta: 'Связаться в WhatsApp' },
          { key: 'quarterly', name: '3 месяца', price: 'Уточнить', period: '/3 мес', desc: 'Выделяйтесь с многоязычным меню', limits: planLimitLabel('RU', 'quarterly'), features: planFeatureRows('RU', 'quarterly'), cta: 'Связаться в WhatsApp' },
          { key: 'semi_annual', name: '6 месяцев', price: 'Уточнить', period: '/6 мес', desc: 'Полный контроль операций', limits: planLimitLabel('RU', 'semi_annual'), features: planFeatureRows('RU', 'semi_annual'), cta: 'Связаться в WhatsApp' },
          { key: 'annual', name: 'Годовой', price: 'Уточнить', period: '/год', desc: 'Все функции, без лимитов', limits: planLimitLabel('RU', 'annual'), features: planFeatureRows('RU', 'annual'), cta: 'Связаться в WhatsApp' },
        ],
      },
    },
  },
  AR: {
    brand: 'Polimersoft',
    tagline: 'قائمة QR من الجيل الجديد',
    nav: { features: 'الميزات', login: 'دخول المسؤول', register: 'تجربة مجانية 7 أيام', admin: 'لوحة التحكم' },
    cookie: {
      title: 'تفضيلات ملفات تعريف الارتباط',
      desc: 'نستخدم ملفات تعريف الارتباط لتقديم تجربة أفضل. الملفات الضرورية مطلوبة لعمل الموقع، والبقية حسب اختيارك.',
      acceptAll: 'قبول الكل',
      onlyNecessary: 'الضرورية فقط',
      customize: 'إعدادات ملفات الارتباط (تخصيص)',
      save: 'حفظ التفضيلات',
      necessary: 'ملفات تعريف الارتباط الضرورية',
      necessaryDesc: 'مطلوبة للجلسة والأمان والوظائف الأساسية. لا يمكن تعطيلها.',
      analytics: 'ملفات الأداء والتحليلات',
      analyticsDesc: 'تساعدنا على فهم كيفية استخدام الموقع لتحسينه.',
      marketing: 'ملفات التسويق',
      marketingDesc: 'تُستخدم لعرض محتوى وحملات أكثر ملاءمة لك.',
      alwaysActive: 'نشط دائمًا',
      settingsTitle: 'إعدادات ملفات الارتباط',
      saved: 'تم حفظ تفضيلاتك.',
    },
    footer: {
      legal: 'قانوني',
      kvkk: 'إشعار الخصوصية KVKK',
      cookiePolicy: 'سياسة ملفات الارتباط',
      privacy: 'سياسة الخصوصية',
      terms: 'شروط الاستخدام',
      cookieSettings: 'إعدادات ملفات الارتباط',
      rights: 'جميع الحقوق محفوظة.',
      contact: 'اتصال',
    },
    consent: {
      kvkk: 'لقد قرأت وأوافق على إشعار الخصوصية KVKK.',
      required: 'الموافقة على KVKK مطلوبة للمتابعة.',
    },
    legalTitles: {
      kvkk: 'إشعار الخصوصية KVKK',
      'cerez-politikasi': 'سياسة ملفات الارتباط',
      'gizlilik-politikasi': 'سياسة الخصوصية',
      'kullanim-kosullari': 'شروط الاستخدام',
    },
    landing: {
      heroBadge: 'تجربة من الجيل الجديد',
      heroTitle1: 'انقل مطعمك',
      heroHighlight: 'إلى المستقبل',
      heroDesc: 'ارتقِ بجودة خدمة مطعمك ومكانته مع بنية قائمة رقمية متقدمة وإدارة طلبات فورية وتجربة عميل سلسة.',
      ctaPanel: 'الذهاب إلى اللوحة',
      ctaTrial: 'تجربة مجانية 7 أيام',
      ctaFeatures: 'الميزات',
      mockSpecial: 'أطباق مميزة',
      mockTable: 'طاولة 12',
      mockScanned: 'تم مسح QR',
      mockNewOrder: 'طلب جديد',
      featuresBadge: 'ما نقدمه',
      featuresTitle: 'الحل الكامل',
      featuresHighlight: 'لمطعمك',
      featuresSub: 'كل ما تحتاجه — من القائمة إلى الطاولة، ومن المطبخ إلى التقارير — في لوحة واحدة. بلا تثبيت وبلا تحميل تطبيقات.',
      features: [
        { title: 'بدون تثبيت للعملاء', desc: 'يمسح العملاء رمز QR على الطاولة بكاميرا الهاتف ويصلون إلى قائمتك فورًا — دون تحميل تطبيق. تجربة سريعة وسلسة أولاً على الجوال.' },
        { title: 'تحديث فوري للأسعار والمنتجات', desc: 'عند تغيير سعر أو تعليم صنف كنفد، تتحدّث القائمة على كل الطاولات في ثوانٍ. لا إعادة طباعة ولا رموز QR جديدة.' },
        { title: 'رموز QR لكل طاولة', desc: 'أنشئ رمز QR منفصلًا لكل طاولة، وحمّله بصيغة PNG أو اطبعه بنقرة واحدة. رقم الطاولة مضمّن في الرمز، فتظهر الطلبات وطلبات النادل بوضوح.' },
        { title: 'نداء النادل والفاتورة', desc: 'ينادي العملاء النادل أو الفاتورة بنقرة واحدة. تظهر النداءات فورًا في اللوحة مع رقم الطاولة، ويغلقها الموظفون بنقرة واحدة.' },
        { title: 'الفئات وأصناف غير محدودة', desc: 'مشروبات ساخنة، فطور، حلويات، أطباق رئيسية… رتّب الفئات والأصناف كما تريد. أدر الصور والأوصاف والأسعار والشارات (شائع، اختيار الشيف، جديد).' },
        { title: 'قائمة متعددة اللغات', desc: 'دعم المحتوى بالتركية والإنجليزية والكردية. يقرأ السياح بلغتهم، وأنت تدير كل اللغات من لوحة واحدة.' },
        { title: 'الشعار والغلاف والحكاية', desc: 'بشعار مطعمك وصورة الغلاف وصور المعرض وقسم «حكايتنا / التاريخ»، حوّل قائمتك إلى واجهة رقمية خاصة بعلامتك.' },
        { title: 'وصول آمن حسب الدور', desc: 'صلاحيات منفصلة للمسؤول الأعلى ومسؤول المؤسسة والموظفين. لا ترى المؤسسات بيانات بعضها، ويصل كل مستخدم فقط إلى ما يُسمح له به.' },
        { title: 'إدارة الترخيص والاشتراك', desc: 'باقات تجريبية وشهرية وسنوية؛ تتبّع الأيام المتبقية وتنبيهات انتهاء تلقائية. قفل آمن عند الانتهاء وطلب تجديد بنقرة عبر واتساب.' },
      ],
      ctaCardTitle: 'جرّبه مجانًا لمدة 7 أيام',
      ctaCardDesc: 'بلا بطاقة ائتمان وبلا تثبيت. قائمتك تعمل خلال دقائق.',
      ctaCardButton: 'ابدأ الآن',
      preFooter: {
        badge: 'Polimersoft قائمة QR',
        title: 'كل ما يحتاجه مطعمك',
        highlight: 'في مكان واحد',
        desc: 'Polimersoft منصة سحابية لقوائم QR وإدارة الأعمال مصممة للمطاعم والمقاهي. حوّل قائمتك إلى رقمية خلال دقائق وأدر الأسعار والطاولات ورموز QR ونداءات النادل من لوحة واحدة. بلا تثبيت وبلا تحميل تطبيقات.',
        primary: 'تجربة مجانية 7 أيام',
        secondary: 'دخول المسؤول',
        stats: [
          { value: '5 لغات', label: 'قائمة متعددة اللغات' },
          { value: '7 أيام', label: 'تجربة مجانية' },
          { value: 'لوحة واحدة', label: 'إدارة كاملة' },
        ],
      },
      siteFooter: {
        about: 'منصة قوائم QR وإدارة أعمال من الجيل الجديد للمطاعم والمقاهي.',
        product: 'المنتج',
        features: 'الميزات',
        register: 'تسجيل مجاني',
        admin: 'دخول المسؤول',
        legal: 'قانوني',
        contact: 'اتصال',
        contactNote: 'تواصل معنا لأي استفسار.',
      },
      pricing: {
        badge: 'الأسعار',
        title: 'اختر الباقة',
        highlight: 'المناسبة لك',
        subtitle: 'بدون رسوم خفية. باقات مرنة لكل احتياج؛ للشراء تواصل معنا عبر واتساب.',
        perMonth: '/شهر',
        perPeriod: '/فترة',
        popular: 'الأكثر شيوعًا',
        free: 'مجانًا',
        contact: 'تواصل عبر واتساب',
        features: 'ماذا يشمل',
        note: 'الأسعار للعلم فقط. تواصل معنا عبر واتساب للحصول على الأسعار والعروض الحالية.',
        plans: [
          { key: 'trial', name: 'تجريبي مجاني', price: '0', period: '7 أيام', desc: 'استكشف قائمة QR الأساسية', limits: planLimitLabel('AR', 'trial'), features: planFeatureRows('AR', 'trial'), cta: 'ابدأ مجانًا' },
          { key: 'monthly', name: 'شهري', price: 'اسألنا', period: '/شهر', desc: 'مرن للأعمال الصغيرة', limits: planLimitLabel('AR', 'monthly'), features: planFeatureRows('AR', 'monthly'), cta: 'تواصل عبر واتساب' },
          { key: 'quarterly', name: '3 أشهر', price: 'اسألنا', period: '/3 أشهر', desc: 'تميّز بقائمة متعددة اللغات', limits: planLimitLabel('AR', 'quarterly'), features: planFeatureRows('AR', 'quarterly'), cta: 'تواصل عبر واتساب' },
          { key: 'semi_annual', name: '6 أشهر', price: 'اسألنا', period: '/6 أشهر', desc: 'أدر العملية بالكامل', limits: planLimitLabel('AR', 'semi_annual'), features: planFeatureRows('AR', 'semi_annual'), cta: 'تواصل عبر واتساب' },
          { key: 'annual', name: 'سنوي', price: 'اسألنا', period: '/سنة', desc: 'كل الميزات بلا حدود', limits: planLimitLabel('AR', 'annual'), features: planFeatureRows('AR', 'annual'), cta: 'تواصل عبر واتساب' },
        ],
      },
    },
  },
};

interface LegalDoc { title: string; updated: string; sections: { h: string; p: string }[] }
export type LegalDefaults = Record<SiteLang, Record<LegalSlug, LegalDoc>>;

const ENTITY = 'Polimersoft';

export const legalDefaults: LegalDefaults = {
  TR: {
    kvkk: {
      title: 'KVKK Aydınlatma Metni',
      updated: 'Son güncelleme: 01.01.2026',
      sections: [
        { h: '1. Veri Sorumlusu', p: `6698 sayılı Kişisel Verilerin Korunması Kanunu ("KVKK") kapsamında kişisel verileriniz, veri sorumlusu sıfatıyla ${ENTITY} tarafından aşağıda açıklanan kapsamda işlenmektedir.` },
        { h: '2. İşlenen Kişisel Veriler', p: 'Kimlik (ad, soyad), iletişim (e-posta, telefon), kurum/restoran bilgileri, kullanıcı hesabı ve oturum bilgileri, lisans ve abonelik bilgileri, işlem güvenliği ile site kullanımına ilişkin teknik veriler (IP, tarayıcı, cihaz) işlenebilmektedir.' },
        { h: '3. İşleme Amaçları', p: 'Hizmetin sunulması ve sürdürülmesi, hesap ve lisans yönetimi, kimlik doğrulama ve güvenlik, müşteri desteği, yasal yükümlülüklerin yerine getirilmesi, hizmet kalitesinin ölçülmesi ve iyileştirilmesi amaçlarıyla işlenir.' },
        { h: '4. Hukuki Sebepler', p: 'Veriler; sözleşmenin kurulması/ifası, hukuki yükümlülüklerin yerine getirilmesi, meşru menfaat ve açık rıza hukuki sebeplerine dayanılarak KVKK m.5 ve m.6 kapsamında işlenir.' },
        { h: '5. Kişisel Verilerin Aktarılması', p: 'Veriler, hizmetin gerektirdiği ölçüde barındırma ve altyapı sağlayıcıları ile yetkili kamu kurumlarına, KVKK’nın 8 ve 9. maddelerine uygun olarak aktarılabilir. Site güvenliği için Cloudflare Turnstile (CAPTCHA) ve iletişim için WhatsApp kullanılması halinde ilgili veriler yurt dışındaki bu hizmet sağlayıcılarına aktarılabilir; bu aktarımlar için Kanun’un öngördüğü güvenceler sağlanır.' },
        { h: '6. Veri Güvenliği', p: 'Veriler; erişim yetkilendirmesi, şifreleme, izleme ve düzenli yedekleme gibi idari ve teknik tedbirlerle korunur. Kurumlar arası veri izolasyonu sağlanır; her kurum yalnızca kendi verisine erişebilir.' },
        { h: '7. Saklama Yeri ve Süresi', p: 'Kişisel veriler, Türkiye\'de bulunan hizmet aldığımız sunucu altyapısında saklanır. Veriler işleme amacının gerektirdiği süre ve ilgili mevzuatta öngörülen azami süreler boyunca (hesap ve işletme verileri üyelik süresi ve sonrasında en fazla 2 yıl, pazarlama izni kayıtları izin geri alınana kadar) saklanır; süre sonunda silinir, yok edilir veya anonim hale getirilir.' },
        { h: '8. İlgili Kişinin Hakları (KVKK m.11)', p: 'Kişisel verilerinizin işlenip işlenmediğini öğrenme, işlenmişse buna ilişkin bilgi talep etme, işlenme amacını öğrenme, eksik/yanlış işlenmişse düzeltilmesini isteme, silinmesini/yok edilmesini isteme, aktarıldığı üçüncü kişileri öğrenme, otomatik sistemlerle analiz sonucu aleyhinize çıkan sonuca itiraz etme ve zararın giderilmesini talep etme haklarına sahipsiniz.' },
        { h: '9. Başvuru', p: `Haklarınıza ilişkin taleplerinizi ${ENTITY} iletişim kanalları veya info@polimersoft.com adresi üzerinden yazılı olarak iletebilirsiniz. Başvurular en kısa sürede ve en geç 30 gün içinde yanıtlanır.` },
        { h: '10. Ön Bilgilendirme ve Abonelik Koşulları', p: 'Paket fiyatları KDV dahildir ve Türk lirası cinsindendir. Hizmet dijitaldir; ödeme onaylandığında lisans hesabınıza elektronik olarak tanımlanır ve panel erişiminiz açılır. 6502 sayılı Kanun m.15/1-ğ ve Mesafeli Sözleşmeler Yönetmeliği uyarınca dijital hizmetin ifasına başlandığı anda cayma hakkı kullanılamaz; ifaya başlanmamışsa 14 gün içinde iade edilir. Abonelik süre sonunda otomatik yenilenmez; süre bitiminde yenileme talebiniz üzerine uzatılır.' },
      ],
    },
    'cerez-politikasi': {
      title: 'Çerez (Cookie) Politikası',
      updated: 'Son güncelleme: 01.01.2026',
      sections: [
        { h: '1. Çerez Nedir?', p: 'Çerezler, ziyaret ettiğiniz web siteleri tarafından tarayıcınıza kaydedilen küçük metin dosyalarıdır. Deneyiminizi geliştirmek ve siteyi güvenli biçimde çalıştırmak için kullanılır.' },
        { h: '2. Kullandığımız Çerez Türleri', p: 'Zorunlu çerezler (oturum, güvenlik, dil tercihi), performans/analitik çerezleri (kullanım istatistikleri) ve pazarlama çerezleri (ilgi alanına yönelik içerik) kullanılmaktadır.' },
        { h: '3. Saklama Süreleri', p: 'Oturum çerezleri tarayıcı kapatılınca silinir. Dil tercihi ve onay kaydı gibi kalıcı çerezler, amaca göre makul sürelerle (ör. 12 aya kadar) saklanır.' },
        { h: '4. Tercihlerinizi Yönetme', p: 'Çerez bildirimi üzerinden "Tümünü Kabul Et", "Sadece Zorunlu Çerezler" veya "Çerez Ayarları" seçenekleriyle tercihlerinizi belirleyebilirsiniz. Tercihiniz tarayıcınızda saklanır.' },
        { h: '5. Tarayıcıdan Silme', p: 'Çerezleri tarayıcınızın ayarlarından silebilir veya engelleyebilirsiniz. Zorunlu çerezlerin engellenmesi halinde sitenin bazı bölümleri düzgün çalışmayabilir.' },
        { h: '6. Değişiklikler', p: `${ENTITY} bu politikayı güncelleme hakkını saklı tutar. Güncel sürüm bu sayfada yayımlanır.` },
      ],
    },
    'gizlilik-politikasi': {
      title: 'Gizlilik Politikası',
      updated: 'Son güncelleme: 01.01.2026',
      sections: [
        { h: '1. Genel', p: `${ENTITY}, kullanıcılarının ve kurumlarının gizliliğine önem verir. Bu politika, hangi verilerin toplandığını, nasıl kullanıldığını ve korunduğunu açıklar.` },
        { h: '2. Kurumlar Arası Veri İzolasyonu', p: 'Platform çok kiracılı (multi-tenant) bir mimariyle çalışır. Her restoran/cafe işletmesinin menü, ürün, kategori, masa ve müşteri verileri diğer kurumlardan izole edilir; bir kurum başka bir kurumun verisine erişemez.' },
        { h: '3. Toplanan Veriler', p: 'Hesap bilgileri, kurum bilgileri, menü ve işletme içerikleri, lisans bilgileri ve hizmetin sunulması için gerekli teknik kayıtlar toplanır.' },
        { h: '4. Verilerin Kullanımı', p: 'Veriler yalnızca hizmetin sunulması, güvenliğin sağlanması, destek verilmesi ve yasal yükümlülüklerin yerine getirilmesi amacıyla kullanılır; pazarlama amacıyla satılmaz veya kiralanmaz.' },
        { h: '5. Güvenlik', p: 'Yetkilendirme, şifreleme, erişim kontrolü, izleme ve yedekleme ile veriler korunur. Yetkisiz erişim tespitinde gerekli tedbirler alınır.' },
        { h: '6. İletişim', p: `Gizlilik ile ilgili taleplerinizi ${ENTITY} iletişim kanalları üzerinden iletebilirsiniz.` },
      ],
    },
    'kullanim-kosullari': {
      title: 'Kullanım Koşulları',
      updated: 'Son güncelleme: 01.01.2026',
      sections: [
        { h: '1. Taraflar ve Kabul', p: `Bu koşullar, ${ENTITY} tarafından sunulan QR menü ve restoran yönetim yazılımının (SaaS) kullanımını düzenler. Hizmete kayıt olarak bu koşulları kabul etmiş sayılırsınız.` },
        { h: '2. Lisans ve Abonelik', p: 'Hizmet, seçilen paket kapsamında süreli lisans ile sunulur. Deneme, aylık, 3 aylık, 6 aylık ve yıllık paketler mevcuttur. Lisans süresi sonunda erişim kilitlenebilir.' },
        { h: '3. Kullanıcı Yükümlülükleri', p: 'Kurumun sağladığı bilgilerin doğruluğundan, hesap güvenliğinden ve hukuka uygun kullanımdan kullanıcı sorumludur. Yetkisiz erişim, kötüye kullanım ve yasa dışı içerik yasaktır.' },
        { h: '4. Fikri Mülkiyet', p: `${ENTITY} markası, yazılımı ve içerikleri korunmaktadır. İzinsiz kopyalama, dağıtım veya tersine mühendislik yapılamaz.` },
        { h: '5. Hizmet Sürekliliği ve Sorumluluk', p: 'Hizmet, makul çaba ile kesintisiz sunulmaya çalışılır. Mücbir sebepler, altyapı sağlayıcılarından kaynaklanan kesintiler ve kullanıcı kaynaklı sorunlardan doğan zararlar bakımından sorumluluk sınırlıdır.' },
        { h: '6. Değişiklikler ve İletişim', p: `Koşullar zaman zaman güncellenebilir; güncel sürüm bu sayfada yayımlanır. Sorularınız için ${ENTITY} iletişim kanallarını kullanabilirsiniz.` },
      ],
    },
  },
  EN: {
    kvkk: {
      title: 'KVKK Privacy Notice',
      updated: 'Last updated: 01.01.2026',
      sections: [
        { h: '1. Data Controller', p: `Your personal data is processed by ${ENTITY} as the data controller within the scope explained below under Law No. 6698 on the Protection of Personal Data ("KVKK").` },
        { h: '2. Data Processed', p: 'Identity (name, surname), contact (email, phone), business/restaurant details, account and session data, license and subscription data, and technical data (IP, browser, device) may be processed.' },
        { h: '3. Purposes', p: 'Providing and maintaining the service, account and license management, authentication and security, customer support, legal compliance, and measuring and improving service quality.' },
        { h: '4. Legal Grounds', p: 'Processing relies on the performance of a contract, legal obligations, legitimate interest and explicit consent under KVKK Articles 5 and 6.' },
        { h: '5. Transfers', p: 'Data may be transferred to hosting/infrastructure providers and competent public authorities as required, in line with Articles 8 and 9 of the KVKK. Where Cloudflare Turnstile (CAPTCHA) is used for site security or WhatsApp for contact, relevant data may be transferred to these providers abroad, with appropriate safeguards under the KVKK.' },
        { h: '6. Security', p: 'Data is protected by administrative and technical measures such as authorization, encryption, monitoring and regular backups. Data is isolated between institutions.' },
        { h: '7. Retention', p: 'Personal data is retained for the period required by the processing purpose and legal maximum periods, then deleted, destroyed or anonymized.' },
        { h: '8. Your Rights (Article 11)', p: 'You have the right to learn whether your data is processed, request information, learn the purpose, request correction, request deletion/destruction, learn recipients, object to automated analysis results and claim compensation for damages.' },
        { h: '9. Contact', p: `You may submit requests through ${ENTITY} contact channels. Requests are answered within 30 days at the latest.` },
      ],
    },
    'cerez-politikasi': {
      title: 'Cookie Policy',
      updated: 'Last updated: 01.01.2026',
      sections: [
        { h: '1. What Are Cookies?', p: 'Cookies are small text files stored in your browser by the websites you visit, used to improve your experience and run the site securely.' },
        { h: '2. Types We Use', p: 'Essential cookies (session, security, language preference), performance/analytics cookies (usage statistics) and marketing cookies (interest-based content).' },
        { h: '3. Retention', p: 'Session cookies are deleted when you close the browser. Persistent cookies such as language preference and consent record are kept for reasonable periods (e.g., up to 12 months).' },
        { h: '4. Managing Preferences', p: 'You can choose "Accept All", "Only Essential Cookies" or "Cookie Settings" in the banner. Your choice is stored in your browser.' },
        { h: '5. Deleting Cookies', p: 'You can delete or block cookies in your browser settings. Blocking essential cookies may affect some parts of the site.' },
        { h: '6. Changes', p: `${ENTITY} reserves the right to update this policy. The current version is published on this page.` },
      ],
    },
    'gizlilik-politikasi': {
      title: 'Privacy Policy',
      updated: 'Last updated: 01.01.2026',
      sections: [
        { h: '1. General', p: `${ENTITY} values the privacy of its users and institutions. This policy explains what data is collected, how it is used and protected.` },
        { h: '2. Data Isolation', p: 'The platform uses a multi-tenant architecture. Each restaurant/cafe menu, product, category, table and customer data is isolated; one institution cannot access another’s data.' },
        { h: '3. Data Collected', p: 'Account details, institution details, menu and business content, license data and technical logs required to deliver the service.' },
        { h: '4. Use of Data', p: 'Data is used only to provide the service, ensure security, offer support and meet legal obligations; it is not sold or rented for marketing.' },
        { h: '5. Security', p: 'Data is protected through authorization, encryption, access control, monitoring and backups. Necessary measures are taken upon detection of unauthorized access.' },
        { h: '6. Contact', p: `You may submit privacy requests through ${ENTITY} contact channels.` },
      ],
    },
    'kullanim-kosullari': {
      title: 'Terms of Use',
      updated: 'Last updated: 01.01.2026',
      sections: [
        { h: '1. Parties and Acceptance', p: `These terms govern the use of the QR menu and restaurant management software (SaaS) provided by ${ENTITY}. By registering you accept these terms.` },
        { h: '2. License and Subscription', p: 'The service is provided under a time-based license according to the selected package. Trial, monthly, quarterly, semi-annual and annual packages are available. Access may be locked when the license expires.' },
        { h: '3. User Obligations', p: 'The user is responsible for the accuracy of information, account security and lawful use. Unauthorized access, abuse and illegal content are prohibited.' },
        { h: '4. Intellectual Property', p: `${ENTITY} brand, software and content are protected. Unauthorized copying, distribution or reverse engineering is prohibited.` },
        { h: '5. Availability and Liability', p: 'The service aims to be continuous with reasonable effort. Liability is limited for force majeure, infrastructure outages and user-caused issues.' },
        { h: '6. Changes and Contact', p: `Terms may be updated; the current version is published here. For questions, use ${ENTITY} contact channels.` },
      ],
    },
  },
  DE: {
    kvkk: {
      title: 'KVKK-Datenschutzhinweis',
      updated: 'Zuletzt aktualisiert: 01.01.2026',
      sections: [
        { h: '1. Verantwortlicher', p: `Ihre personenbezogenen Daten werden von ${ENTITY} als Verantwortlichem im unten erläuterten Rahmen gemäß dem türkischen Datenschutzgesetz Nr. 6698 („KVKK") verarbeitet.` },
        { h: '2. Verarbeitete Daten', p: 'Identitätsdaten (Vor-/Nachname), Kontakt (E-Mail, Telefon), Betriebs-/Restaurantinformationen, Konto- und Sitzungsdaten, Lizenz- und Abodaten sowie technische Daten (IP, Browser, Gerät).' },
        { h: '3. Zwecke', p: 'Erbringung und Aufrechterhaltung des Dienstes, Konto- und Lizenzverwaltung, Authentifizierung und Sicherheit, Kundensupport, gesetzliche Pflichten sowie Messung und Verbesserung der Dienstqualität.' },
        { h: '4. Rechtsgrundlagen', p: 'Die Verarbeitung stützt sich auf Vertragserfüllung, gesetzliche Pflichten, berechtigtes Interesse und ausdrückliche Einwilligung gemäß Art. 5 und 6 KVKK.' },
        { h: '5. Weitergabe', p: 'Daten können an Hosting-/Infrastrukturanbieter und zuständige Behörden übermittelt werden, im Einklang mit Art. 8 und 9 KVKK und mit geeigneten Garantien. Bei Nutzung von Cloudflare Turnstile (CAPTCHA) oder WhatsApp können relevante Daten an diese Anbieter im Ausland übermittelt werden.' },
        { h: '6. Sicherheit', p: 'Daten werden durch Berechtigungen, Verschlüsselung, Überwachung und regelmäßige Backups geschützt. Daten sind zwischen Institutionen isoliert.' },
        { h: '7. Speicherdauer', p: 'Daten werden für den erforderlichen Zeitraum und gesetzliche Höchstfristen gespeichert, danach gelöscht, vernichtet oder anonymisiert.' },
        { h: '8. Ihre Rechte (Art. 11)', p: 'Sie haben das Recht auf Auskunft, Berichtigung, Löschung/Vernichtung, Information über Empfänger, Widerspruch gegen automatisierte Ergebnisse und Schadensersatz.' },
        { h: '9. Kontakt', p: `Anfragen können über die Kontaktkanäle von ${ENTITY} gestellt werden; Antwort innerhalb von 30 Tagen.` },
      ],
    },
    'cerez-politikasi': {
      title: 'Cookie-Richtlinie',
      updated: 'Zuletzt aktualisiert: 01.01.2026',
      sections: [
        { h: '1. Was sind Cookies?', p: 'Cookies sind kleine Textdateien, die von besuchten Websites im Browser gespeichert werden, um das Erlebnis zu verbessern und die Seite sicher zu betreiben.' },
        { h: '2. Verwendete Arten', p: 'Notwendige Cookies (Sitzung, Sicherheit, Spracheinstellung), Performance-/Analyse-Cookies (Nutzungsstatistiken) und Marketing-Cookies (interessenbezogene Inhalte).' },
        { h: '3. Speicherdauer', p: 'Sitzungscookies werden beim Schließen des Browsers gelöscht. Dauerhafte Cookies wie Spracheinstellung und Einwilligung werden für angemessene Zeiträume (z. B. bis zu 12 Monate) gespeichert.' },
        { h: '4. Einstellungen verwalten', p: 'Im Banner können Sie „Alle akzeptieren", „Nur notwendige" oder „Cookie-Einstellungen" wählen. Ihre Wahl wird im Browser gespeichert.' },
        { h: '5. Cookies löschen', p: 'Sie können Cookies in den Browsereinstellungen löschen oder blockieren. Das Blockieren notwendiger Cookies kann Teile der Seite beeinträchtigen.' },
        { h: '6. Änderungen', p: `${ENTITY} behält sich das Recht vor, diese Richtlinie zu aktualisieren. Die aktuelle Version wird hier veröffentlicht.` },
      ],
    },
    'gizlilik-politikasi': {
      title: 'Datenschutzerklärung',
      updated: 'Zuletzt aktualisiert: 01.01.2026',
      sections: [
        { h: '1. Allgemeines', p: `${ENTITY} legt Wert auf die Privatsphäre seiner Nutzer und Institutionen. Diese Erklärung beschreibt, welche Daten erhoben, genutzt und geschützt werden.` },
        { h: '2. Datenisolierung', p: 'Die Plattform nutzt eine Multi-Tenant-Architektur. Menü-, Produkt-, Kategorie-, Tisch- und Kundendaten jeder Institution sind isoliert; eine Institution kann nicht auf Daten einer anderen zugreifen.' },
        { h: '3. Erhobene Daten', p: 'Kontodaten, Institutionsdaten, Menü- und Betriebsinhalte, Lizenzdaten und technische Protokolle zur Diensterbringung.' },
        { h: '4. Verwendung', p: 'Daten werden nur zur Diensterbringung, Sicherheit, Unterstützung und Erfüllung gesetzlicher Pflichten verwendet; kein Verkauf oder Vermietung zu Marketingzwecken.' },
        { h: '5. Sicherheit', p: 'Schutz durch Berechtigungen, Verschlüsselung, Zugriffskontrolle, Überwachung und Backups. Bei unbefugtem Zugriff werden Maßnahmen ergriffen.' },
        { h: '6. Kontakt', p: `Datenschutzanfragen über die Kontaktkanäle von ${ENTITY}.` },
      ],
    },
    'kullanim-kosullari': {
      title: 'Nutzungsbedingungen',
      updated: 'Zuletzt aktualisiert: 01.01.2026',
      sections: [
        { h: '1. Parteien und Annahme', p: `Diese Bedingungen regeln die Nutzung der von ${ENTITY} bereitgestellten QR-Menü- und Restaurantmanagement-Software (SaaS). Mit der Registrierung akzeptieren Sie diese Bedingungen.` },
        { h: '2. Lizenz und Abonnement', p: 'Der Dienst wird als zeitlich begrenzte Lizenz gemäß dem gewählten Paket bereitgestellt. Test-, Monats-, Quartals-, Halbjahres- und Jahrespakete sind verfügbar. Nach Ablauf kann der Zugang gesperrt werden.' },
        { h: '3. Pflichten des Nutzers', p: 'Der Nutzer ist für die Richtigkeit der Angaben, die Kontosicherheit und die rechtmäßige Nutzung verantwortlich. Unbefugter Zugriff, Missbrauch und illegale Inhalte sind untersagt.' },
        { h: '4. Geistiges Eigentum', p: `Marke, Software und Inhalte von ${ENTITY} sind geschützt. Unerlaubtes Kopieren, Verbreiten oder Reverse Engineering ist untersagt.` },
        { h: '5. Verfügbarkeit und Haftung', p: 'Der Dienst wird mit zumutbarem Aufwand kontinuierlich angeboten. Die Haftung ist bei höherer Gewalt, Infrastrukturausfällen und nutzerbedingten Problemen begrenzt.' },
        { h: '6. Änderungen und Kontakt', p: `Bedingungen können aktualisiert werden; die aktuelle Version wird hier veröffentlicht. Fragen über die Kontaktkanäle von ${ENTITY}.` },
      ],
    },
  },
  RU: {
    kvkk: {
      title: 'Уведомление KVKK',
      updated: 'Последнее обновление: 01.01.2026',
      sections: [
        { h: '1. Ответственный за данные', p: `Ваши персональные данные обрабатываются ${ENTITY} как ответственным за обработку в объёме, описанном ниже, в соответствии с Законом № 6698 («KVKK»).` },
        { h: '2. Обрабатываемые данные', p: 'Идентификационные (имя, фамилия), контактные (e-mail, телефон), данные заведения/ресторана, учётные данные и данные сессии, лицензии и подписки, а также технические данные (IP, браузер, устройство).' },
        { h: '3. Цели', p: 'Предоставление и поддержка сервиса, управление учётной записью и лицензией, аутентификация и безопасность, поддержка, выполнение требований закона, измерение и улучшение качества.' },
        { h: '4. Правовые основания', p: 'Обработка основана на исполнении договора, юридических обязанностях, законном интересе и явном согласии согласно ст. 5 и 6 KVKK.' },
        { h: '5. Передача', p: 'Данные могут передаваться провайдерам хостинга/инфраструктуры и уполномоченным органам в соответствии со ст. 8 и 9 KVKK с надлежащими гарантиями.' },
        { h: '6. Безопасность', p: 'Данные защищаются авторизацией, шифрованием, мониторингом и резервным копированием. Данные изолированы между организациями.' },
        { h: '7. Хранение', p: 'Данные хранятся в течение необходимого срока и максимальных сроков по закону, затем удаляются, уничтожаются или анонимизируются.' },
        { h: '8. Ваши права (ст. 11)', p: 'Вы вправе узнать об обработке, запросить информацию, узнать цель, требовать исправления, удаления/уничтожения, узнать получателей, возражать против автоматизированных результатов и требовать возмещения ущерба.' },
        { h: '9. Контакты', p: `Запросы направляйте через каналы связи ${ENTITY}; ответ в течение не более 30 дней.` },
      ],
    },
    'cerez-politikasi': {
      title: 'Политика cookie',
      updated: 'Последнее обновление: 01.01.2026',
      sections: [
        { h: '1. Что такое cookie?', p: 'Cookie — небольшие текстовые файлы, сохраняемые сайтами в браузере для улучшения работы и безопасности.' },
        { h: '2. Используемые типы', p: 'Обязательные (сессия, безопасность, язык), аналитические (статистика использования) и маркетинговые (релевантный контент).' },
        { h: '3. Сроки хранения', p: 'Сессионные cookie удаляются при закрытии браузера. Постоянные (язык, согласие) хранятся разумный срок (например, до 12 месяцев).' },
        { h: '4. Управление', p: 'В баннере выберите «Принять все», «Только обязательные» или «Настроить». Выбор сохраняется в браузере.' },
        { h: '5. Удаление', p: 'Cookie можно удалить или заблокировать в настройках браузера. Блокировка обязательных может нарушить работу сайта.' },
        { h: '6. Изменения', p: `${ENTITY} вправе обновлять политику; актуальная версия публикуется здесь.` },
      ],
    },
    'gizlilik-politikasi': {
      title: 'Политика конфиденциальности',
      updated: 'Последнее обновление: 01.01.2026',
      sections: [
        { h: '1. Общие положения', p: `${ENTITY} ценит конфиденциальность пользователей и организаций. Настоящая политика объясняет, какие данные собираются, как используются и защищаются.` },
        { h: '2. Изоляция данных', p: 'Платформа использует мультитенантную архитектуру. Данные меню, товаров, категорий, столов и клиентов каждой организации изолированы.' },
        { h: '3. Собираемые данные', p: 'Данные учётной записи, организации, контент меню и бизнеса, лицензии и технические журналы.' },
        { h: '4. Использование', p: 'Данные используются только для предоставления сервиса, безопасности, поддержки и выполнения закона; не продаются и не сдаются в аренду.' },
        { h: '5. Безопасность', p: 'Защита через авторизацию, шифрование, контроль доступа, мониторинг и резервное копирование.' },
        { h: '6. Контакты', p: `Запросы по конфиденциальности через каналы связи ${ENTITY}.` },
      ],
    },
    'kullanim-kosullari': {
      title: 'Условия использования',
      updated: 'Последнее обновление: 01.01.2026',
      sections: [
        { h: '1. Стороны и принятие', p: `Настоящие условия регулируют использование QR-меню и ПО управления рестораном (SaaS), предоставляемых ${ENTITY}. Регистрируясь, вы принимаете условия.` },
        { h: '2. Лицензия и подписка', p: 'Сервис предоставляется по срочной лицензии согласно выбранному пакету. Доступны пробный, месячный, квартальный, полугодовой и годовой пакеты. По окончании доступ может быть заблокирован.' },
        { h: '3. Обязанности пользователя', p: 'Пользователь отвечает за достоверность данных, безопасность аккаунта и законное использование. Несанкционированный доступ, злоупотребление и незаконный контент запрещены.' },
        { h: '4. Интеллектуальная собственность', p: `Бренд, ПО и контент ${ENTITY} защищены. Копирование, распространение и обратная разработка запрещены.` },
        { h: '5. Доступность и ответственность', p: 'Сервис стремится работать непрерывно. Ответственность ограничена при форс-мажоре, сбоях инфраструктуры и проблемах пользователя.' },
        { h: '6. Изменения и контакты', p: `Условия могут обновляться; актуальная версия публикуется здесь. Вопросы — через каналы связи ${ENTITY}.` },
      ],
    },
  },
  AR: {
    kvkk: {
      title: 'إشعار الخصوصية KVKK',
      updated: 'آخر تحديث: 01.01.2026',
      sections: [
        { h: '1. المسؤول عن البيانات', p: `تتم معالجة بياناتك الشخصية بواسطة ${ENTITY} بصفته المسؤول عن معالجة البيانات ضمن النطاق الموضح أدناه وفقًا للقانون رقم 6698 ("KVKK").` },
        { h: '2. البيانات المعالجة', p: 'بيانات الهوية (الاسم، اللقب)، بيانات الاتصال (البريد، الهاتف)، بيانات المؤسسة/المطعم، بيانات الحساب والجلسة، بيانات الترخيص والاشتراك، والبيانات التقنية (IP، المتصفح، الجهاز).' },
        { h: '3. الأغراض', p: 'تقديم الخدمة واستمرارها، إدارة الحساب والترخيص، المصادقة والأمان، دعم العملاء، الالتزام القانوني، وقياس جودة الخدمة وتحسينها.' },
        { h: '4. الأسس القانونية', p: 'تستند المعالجة إلى تنفيذ العقد، والالتزامات القانونية، والمصلحة المشروعة، والموافقة الصريحة وفقًا للمادتين 5 و6 من KVKK.' },
        { h: '5. نقل البيانات', p: 'قد تُنقل البيانات إلى مزودي الاستضافة/البنية التحتية والجهات المختصة وفقًا للمادتين 8 و9 من KVKK مع ضمانات مناسبة.' },
        { h: '6. الأمان', p: 'تُحمى البيانات عبر التفويض والتشفير والمراقبة والنسخ الاحتياطي، وتُعزل البيانات بين المؤسسات.' },
        { h: '7. مدة الاحتفاظ', p: 'تُحفظ البيانات للمدة اللازمة والمدد القصوى القانونية ثم تُحذف أو تُتلف أو تُجهَّل.' },
        { h: '8. حقوقك (المادة 11)', p: 'يحق لك معرفة ما إذا كانت بياناتك تُعالَج وطلب المعلومات ومعرفة الغرض وطلب التصحيح والحذف/الإتلاف ومعرفة المستلمين والاعتراض على النتائج الآلية والمطالبة بالتعويض.' },
        { h: '9. التواصل', p: `يمكنك تقديم الطلبات عبر قنوات التواصل الخاصة بـ ${ENTITY}، ويتم الرد خلال 30 يومًا كحد أقصى.` },
      ],
    },
    'cerez-politikasi': {
      title: 'سياسة ملفات الارتباط',
      updated: 'آخر تحديث: 01.01.2026',
      sections: [
        { h: '1. ما هي ملفات الارتباط؟', p: 'ملفات نصية صغيرة يخزّنها الموقع في متصفحك لتحسين التجربة وتشغيل الموقع بأمان.' },
        { h: '2. الأنواع المستخدمة', p: 'ملفات ضرورية (الجلسة، الأمان، اللغة)، ملفات أداء/تحليلات (إحصاءات الاستخدام)، وملفات تسويق (محتوى ملائم).' },
        { h: '3. مدد الاحتفاظ', p: 'تُحذف ملفات الجلسة عند إغلاق المتصفح. تُحفظ الملفات الدائمة مثل اللغة والموافقة لمدة معقولة (حتى 12 شهرًا).' },
        { h: '4. إدارة التفضيلات', p: 'اختر "قبول الكل" أو "الضرورية فقط" أو "تخصيص" في الشريط. يُحفظ اختيارك في المتصفح.' },
        { h: '5. الحذف', p: 'يمكنك حذف أو حظر ملفات الارتباط من إعدادات المتصفح. قد يؤثر حظر الملفات الضرورية على أجزاء من الموقع.' },
        { h: '6. التغييرات', p: `${ENTITY} تحتفظ بحق تحديث هذه السياسة؛ تُنشر النسخة الحالية هنا.` },
      ],
    },
    'gizlilik-politikasi': {
      title: 'سياسة الخصوصية',
      updated: 'آخر تحديث: 01.01.2026',
      sections: [
        { h: '1. عام', p: `${ENTITY} تهتم بخصوصية مستخدميها ومؤسساتها. توضح هذه السياسة البيانات التي تُجمع وكيفية استخدامها وحمايتها.` },
        { h: '2. عزل البيانات', p: 'تعمل المنصة بمعمارية متعددة المستأجرين. بيانات القائمة والمنتجات والفئات والطاولات والعملاء لكل مؤسسة معزولة عن غيرها.' },
        { h: '3. البيانات المجمعة', p: 'بيانات الحساب والمؤسسة ومحتوى القائمة والأعمال وبيانات الترخيص والسجلات التقنية.' },
        { h: '4. الاستخدام', p: 'تُستخدم البيانات فقط لتقديم الخدمة والأمان والدعم والالتزام القانوني، ولا تُباع أو تُؤجَّر للتسويق.' },
        { h: '5. الأمان', p: 'الحماية عبر التفويض والتشفير والتحكم بالوصول والمراقبة والنسخ الاحتياطي.' },
        { h: '6. التواصل', p: `طلبات الخصوصية عبر قنوات التواصل الخاصة بـ ${ENTITY}.` },
      ],
    },
    'kullanim-kosullari': {
      title: 'شروط الاستخدام',
      updated: 'آخر تحديث: 01.01.2026',
      sections: [
        { h: '1. الأطراف والقبول', p: `تنظّم هذه الشروط استخدام قائمة QR وبرنامج إدارة المطاعم (SaaS) المقدم من ${ENTITY}. بالتسجيل فإنك تقبل هذه الشروط.` },
        { h: '2. الترخيص والاشتراك', p: 'تُقدَّم الخدمة بترخيص مؤقت وفق الباقة المختارة. تتوفر باقات تجريبية وشهرية وربع سنوية ونصف سنوية وسنوية. قد يُقفل الوصول عند انتهاء الترخيص.' },
        { h: '3. التزامات المستخدم', p: 'المستخدم مسؤول عن دقة المعلومات وأمان الحساب والاستخدام القانوني. يُحظر الوصول غير المصرح به وإساءة الاستخدام والمحتوى غير القانوني.' },
        { h: '4. الملكية الفكرية', p: `علامة ${ENTITY} وبرمجياتها ومحتواها محمية. يُحظر النسخ أو التوزيع أو الهندسة العكسية دون إذن.` },
        { h: '5. الاستمرارية والمسؤولية', p: 'تُقدَّم الخدمة بجهد معقول للاستمرارية. المسؤولية محدودة في حالات القوة القاهرة وانقطاع البنية التحتية ومشاكل المستخدم.' },
        { h: '6. التغييرات والتواصل', p: `قد تُحدَّث الشروط؛ تُنشر النسخة الحالية هنا. للأسئلة استخدم قنوات التواصل الخاصة بـ ${ENTITY}.` },
      ],
    },
  },
};

export function getLegalPath(slug: LegalSlug): string {
  return '/' + slug;
}

export function slugFromPath(pathname: string): LegalSlug | null {
  const clean = pathname.replace(/\/+$/, '').replace(/^\//, '');
  const found = LEGAL_SLUGS.find((s) => s === clean);
  return found ?? null;
}
