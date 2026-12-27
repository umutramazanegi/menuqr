import React, { useState, useEffect } from 'react';
import { Category, MenuItem, RestaurantSettings, TableItem, WaiterCall, Language, LicenseInfo } from './types';
import { Navbar } from './components/Navbar';
import { BottomNav, TabType } from './components/BottomNav';
import { HomeView } from './components/HomeView';
import { MenuView } from './components/MenuView';
import { StoryView } from './components/StoryView';
import { ContactView } from './components/ContactView';
import { AdminView } from './components/AdminView';
import { WaiterCallModal } from './components/WaiterCallModal';
import { LandingView } from './components/LandingView';
import { ProductDetailModal } from './components/ProductDetailModal';
import { CookieConsent } from './components/CookieConsent';
import { HeroSlider } from './components/HeroSlider';
import { LegalView } from './components/LegalView';
import { LegalFooter } from './components/LegalFooter';
import { SiteLang, slugFromPath } from './i18n/site';
import { Loader2 } from 'lucide-react';

const SITE_LANG_KEY = 'polimersoft_lang';
function readSiteLang(): SiteLang {
  try {
    const v = localStorage.getItem(SITE_LANG_KEY);
    if (v === 'TR' || v === 'EN' || v === 'AR' || v === 'DE' || v === 'RU') return v;
  } catch { /* ignore */ }
  return 'TR';
}

export function App() {
  const urlU = new URLSearchParams(window.location.search).get('u');
  const initialImpToken = new URLSearchParams(window.location.search).get('imp_token');
  const isAdminOpenInit = new URLSearchParams(window.location.search).get('admin') === 'true' || !!initialImpToken;
  const legalSlug = slugFromPath(window.location.pathname);
  const isLandingPage = !urlU && !legalSlug;
  const u = urlU || 'admin-1';
  const [impReady, setImpReady] = useState(!initialImpToken);

  const [siteLang, setSiteLang] = useState<SiteLang>(readSiteLang);
  const handleSelectSiteLang = (l: SiteLang) => {
    setSiteLang(l);
    try { localStorage.setItem(SITE_LANG_KEY, l); } catch { /* ignore */ }
  };

  // State — yeni kurumlar tamamen boş başlar (varsayılan ürün/kategori yok)
  const emptySettings: RestaurantSettings = {
    name: '', slogan: '', quote: '', logo: '', heroImage: '', storyImage: '',
    storyTitle: '', storyYear: '', storyText: '', phone: '', phoneRaw: '',
    email: '', address: '', googleMapsUrl: '', hoursWeekday: '', hoursWeekend: '',
    hoursNote: '', instagramUrl: '', websiteUrl: '', adminPin: '', themeColor: '#e5a962',
  };
  const [settings, setSettings] = useState<RestaurantSettings>(emptySettings);
  const [categories, setCategories] = useState<Category[]>([]);
  const [items, setItems] = useState<MenuItem[]>([]);
  const [tables, setTables] = useState<TableItem[]>([]);
  const [waiterCalls, setWaiterCalls] = useState<WaiterCall[]>([]);
  const [licenseInfo, setLicenseInfo] = useState<LicenseInfo | null>(null);
  const [loading, setLoading] = useState(true);

  // Yönetim isteklerinde oturum jetonu
  const authHeaders = (): Record<string, string> => {
    try {
      const token = sessionStorage.getItem('admin_token');
      return token ? { Authorization: `Bearer ${token}` } : {};
    } catch {
      return {};
    }
  };

  // Navigation & UI State
  const [activeTab, setActiveTab] = useState<TabType>('home');
  const [selectedLang, setSelectedLang] = useState<Language>('TR');

  // Çok dilli müşteri menüsü pakette kapalıysa dili Türkçe'ye sabitle
  useEffect(() => {
    if (licenseInfo && licenseInfo.features && !licenseInfo.features.multilang) {
      setSelectedLang('TR');
    }
  }, [licenseInfo]);
  const [selectedCategoryForMenu, setSelectedCategoryForMenu] = useState<string | undefined>(undefined);
  const [tableNumber, setTableNumber] = useState<string | null>(null);

  // Modals
  const [isAdminOpen, setIsAdminOpen] = useState(isAdminOpenInit);
  const [isWaiterCallOpen, setIsWaiterCallOpen] = useState(false);
  const [selectedDetailItem, setSelectedDetailItem] = useState<MenuItem | null>(null);

  // Süper admin "Kullanıcı Olarak Giriş Yap": URL'deki imp_token'ı oturuma al,
  // kullanıcı bilgisini /api/me'den doğrula, URL'yi temizle ve paneli aç.
  useEffect(() => {
    if (!initialImpToken) return;
    let cancelled = false;
    (async () => {
      try {
        sessionStorage.setItem('admin_token', initialImpToken);
        const res = await fetch('/api/me', { headers: { Authorization: `Bearer ${initialImpToken}` } });
        const d = await res.json().catch(() => ({}));
        if (!res.ok || !d.user) {
          try { sessionStorage.removeItem('admin_token'); sessionStorage.removeItem('admin_user'); } catch (_) {}
          if (!cancelled) { setIsAdminOpen(true); setImpReady(true); }
          return;
        }
        const user = {
          ...d.user,
          mustChangePassword: !!d.mustChangePassword,
          impersonation: d.impersonation || d.user.impersonation || null,
        };
        try { sessionStorage.setItem('admin_user', JSON.stringify(user)); } catch (_) {}
        if (!cancelled) { setIsAdminOpen(true); setImpReady(true); }
        const targetU = user.id || urlU || '';
        const clean = targetU ? `/?u=${encodeURIComponent(targetU)}&admin=true` : '/?admin=true';
        window.history.replaceState({}, '', clean);
      } catch (_) {
        if (!cancelled) { setIsAdminOpen(true); setImpReady(true); }
      }
    })();
    return () => { cancelled = true; };
  }, []);

  // Extract table number from URL query (e.g. ?masa=4 or ?table=4)
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const masa = params.get('masa') || params.get('table');
    if (masa) {
      setTableNumber(masa);
    }
  }, []);

  // Fetch Menu Bundle from Express Backend
  const loadMenuData = async () => {
    try {
      const res = await fetch(`/api/menu?u=${u}`);
      if (res.ok) {
        const data = await res.json();
        if (data.settings) setSettings(data.settings);
        // Boş liste de geçerli: yeni kurumların menüsü boş başlar
        if (Array.isArray(data.categories)) setCategories(data.categories);
        if (Array.isArray(data.items)) setItems(data.items);
        if (Array.isArray(data.tables)) setTables(data.tables);
        if (data.license) setLicenseInfo(data.license as LicenseInfo);
      }
    } catch (err) {
      console.warn('API load failed, using local initial data:', err);
    } finally {
      setLoading(false);
    }
  };

  const loadWaiterCalls = async () => {
    try {
      const res = await fetch(`/api/waiter-calls?u=${u}`);
      if (res.ok) {
        const calls = await res.json();
        setWaiterCalls(calls);
      }
    } catch (_) {}
  };

  useEffect(() => {
    loadMenuData();
    loadWaiterCalls();
    const interval = setInterval(loadWaiterCalls, 10000);
    return () => clearInterval(interval);
  }, []);

  // Admin Actions
  const handleUpdateSettings = async (newSettings: Partial<RestaurantSettings>) => {
    const updated = { ...settings, ...newSettings };
    setSettings(updated);
    try {
      await fetch(`/api/settings?u=${u}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          ...authHeaders(),
        },
        body: JSON.stringify(updated),
      });
    } catch (e) {
      console.error(e);
    }
  };

  const handleSaveCategory = async (cat: Category) => {
    setCategories((prev) => {
      const idx = prev.findIndex((c) => c.id === cat.id);
      if (idx >= 0) {
        const copy = [...prev];
        copy[idx] = cat;
        return copy;
      }
      return [...prev, cat];
    });
    try {
      await fetch(`/api/categories?u=${u}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', ...authHeaders() },
        body: JSON.stringify(cat),
      });
    } catch (e) {
      console.error(e);
    }
  };

  const handleDeleteCategory = async (id: string) => {
    setCategories((prev) => prev.filter((c) => c.id !== id));
    setItems((prev) => prev.filter((i) => i.categoryId !== id));
    try {
      await fetch(`/api/categories/${id}?u=${u}`, { method: 'DELETE', headers: { ...authHeaders() } });
    } catch (e) {
      console.error(e);
    }
  };

  const handleSaveItem = async (item: MenuItem) => {
    setItems((prev) => {
      const idx = prev.findIndex((i) => i.id === item.id);
      if (idx >= 0) {
        const copy = [...prev];
        copy[idx] = item;
        return copy;
      }
      return [...prev, item];
    });
    try {
      await fetch(`/api/items?u=${u}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', ...authHeaders() },
        body: JSON.stringify(item),
      });
    } catch (e) {
      console.error(e);
    }
  };

  const handleUpdateItemPrice = async (id: string, price: number) => {
    setItems((prev) =>
      prev.map((i) => (i.id === id ? { ...i, price } : i))
    );
    try {
      await fetch(`/api/items/${id}/price?u=${u}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json', ...authHeaders() },
        body: JSON.stringify({ price }),
      });
    } catch (e) {
      console.error(e);
    }
  };

  const handleDeleteItem = async (id: string) => {
    setItems((prev) => prev.filter((i) => i.id !== id));
    try {
      await fetch(`/api/items/${id}?u=${u}`, { method: 'DELETE', headers: { ...authHeaders() } });
    } catch (e) {
      console.error(e);
    }
  };

  const handleAddTable = async (table: TableItem) => {
    setTables((prev) => [...prev, table]);
    try {
      await fetch(`/api/tables?u=${u}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', ...authHeaders() },
        body: JSON.stringify(table),
      });
    } catch (e) {
      console.error(e);
    }
  };

  const handleDeleteTable = async (id: string) => {
    setTables((prev) => prev.filter((t) => t.id !== id));
    try {
      await fetch(`/api/tables/${id}?u=${u}`, { method: 'DELETE', headers: { ...authHeaders() } });
    } catch (e) {
      console.error(e);
    }
  };

  const refreshTables = async () => {
    try {
      const res = await fetch(`/api/tables?u=${u}`);
      if (res.ok) setTables(await res.json());
    } catch (_) {}
  };

  const handleUpdateTable = async (table: TableItem) => {
    setTables((prev) => prev.map((t) => (t.id === table.id ? { ...t, ...table } : t)));
    try {
      await fetch(`/api/tables/${table.id}?u=${u}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json', ...authHeaders() },
        body: JSON.stringify(table),
      });
    } catch (e) {
      console.error(e);
    }
  };

  const handleSetTableStatus = async (id: string, status: 'empty' | 'occupied' | 'bill') => {
    setTables((prev) => prev.map((t) => (t.id === id ? { ...t, status } : t)));
    try {
      await fetch(`/api/tables/${id}/status?u=${u}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json', ...authHeaders() },
        body: JSON.stringify({ status }),
      });
    } catch (e) {
      console.error(e);
    }
  };

  const handleMergeTables = async (ids: string[]) => {
    try {
      const res = await fetch(`/api/tables/merge?u=${u}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', ...authHeaders() },
        body: JSON.stringify({ ids }),
      });
      if (res.ok) await refreshTables();
    } catch (e) {
      console.error(e);
    }
  };

  const handleUnmergeTable = async (id: string) => {
    try {
      const res = await fetch(`/api/tables/${id}/unmerge?u=${u}`, {
        method: 'POST',
        headers: { ...authHeaders() },
      });
      if (res.ok) await refreshTables();
    } catch (e) {
      console.error(e);
    }
  };

  const handleSendWaiterCall = async (tableNum: string, type: 'waiter' | 'bill') => {
    try {
      const res = await fetch(`/api/waiter-call?u=${new URLSearchParams(window.location.search).get('u') || 'admin-1'}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', ...authHeaders() },
        body: JSON.stringify({ tableNumber: tableNum, type }),
      });
      if (res.ok) {
        const call = await res.json();
        setWaiterCalls((prev) => [call, ...prev]);
      }
    } catch (e) {
      console.error(e);
    }
  };

  const handleCompleteWaiterCall = async (id: string) => {
    setWaiterCalls((prev) =>
      prev.map((c) => (c.id === id ? { ...c, status: 'completed' } : c))
    );
    try {
      await fetch(`/api/waiter-calls/${id}/complete?u=${u}`, { method: 'PATCH', headers: { ...authHeaders() } });
    } catch (e) {
      console.error(e);
    }
  };

  const pendingCallsCount = waiterCalls.filter((c) => c.status === 'pending').length;

  // Yasal metin sayfaları (tam sayfa)
  if (legalSlug) {
    return (
      <>
        <LegalView
          slug={legalSlug}
          lang={siteLang}
          onBack={() => { window.location.href = '/'; }}
          onSelectLang={handleSelectSiteLang}
        />
        <CookieConsent lang={siteLang} />
      </>
    );
  }

  if (loading || !impReady) {
    return (
      <div className="min-h-screen bg-[#0c0c0e] flex flex-col items-center justify-center text-[#f5e6d3] space-y-4">
        <Loader2 className="w-8 h-8 text-[#e5a962] animate-spin" />
        <p className="text-xs font-cinzel tracking-widest uppercase text-[#8c847d]">
          {settings.name} Menüsü Yükleniyor...
        </p>
      </div>
    );
  }

  return (
    <>
      {isLandingPage ? (
        <LandingView onOpenAdmin={() => setIsAdminOpen(true)} lang={siteLang} onSelectLang={handleSelectSiteLang} />
      ) : (
        <div className="min-h-screen bg-[#0c0c0e] text-[#f3f3f6] flex flex-col selection:bg-[#e5a962]/30 selection:text-[#f5c278]">
      {/* Top Navbar */}
      <Navbar
        settings={settings}
        lang={selectedLang}
        onSelectLang={setSelectedLang}
        tableNumber={tableNumber}
        onOpenAdmin={() => setIsAdminOpen(true)}
        onOpenWaiterCall={() => setIsWaiterCallOpen(true)}
        pendingCallsCount={pendingCallsCount}
        allowMultiLang={licenseInfo ? licenseInfo.features.multilang : true}
        allowWaiter={licenseInfo ? licenseInfo.features.waiter : true}
      />

      {/* Main Tab Views */}
      <main className="flex-1 max-w-5xl w-full mx-auto px-4 pt-4 pb-20">
        {activeTab === 'home' && (
          <HomeView
            settings={settings}
            categories={categories}
            lang={selectedLang}
            onGoToMenu={(catId) => {
              setSelectedCategoryForMenu(catId);
              setActiveTab('menu');
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            onGoToStory={() => {
              setActiveTab('story');
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            onGoToContact={() => {
              setActiveTab('contact');
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
          />
        )}

        {activeTab === 'menu' && (
          <>
            <div className="mb-4 rounded-2xl overflow-hidden border border-[#2c2a36] shadow-lg">
              <HeroSlider settings={settings} categories={categories} heightClass="h-36 sm:h-52" />
            </div>
            <MenuView
              categories={categories}
              items={items}
              lang={selectedLang}
              initialCategoryId={selectedCategoryForMenu}
              onOpenItemDetail={(item) => setSelectedDetailItem(item)}
            />
          </>
        )}

        {activeTab === 'story' && (
          <StoryView
            settings={settings}
            lang={selectedLang}
            onGoToMenu={() => {
              setActiveTab('menu');
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
          />
        )}

        {activeTab === 'contact' && (
          <ContactView settings={settings} lang={selectedLang} />
        )}

        {/* Footer */}
        <div className="mt-12 text-center pb-6">
          <p className="text-[10px] tracking-widest text-[#8c847d] uppercase font-semibold opacity-60">
            &copy; {new Date().getFullYear()} Polimersoft. Tüm hakları saklıdır.
          </p>
          <LegalFooter lang={siteLang} compact />
        </div>
      </main>

      {/* Bottom Tab Navigation */}
      <BottomNav activeTab={activeTab} onChangeTab={setActiveTab} lang={selectedLang} />

      {/* Modals */}
      <ProductDetailModal
        item={selectedDetailItem}
        lang={selectedLang}
        onClose={() => setSelectedDetailItem(null)}
      />

      {isWaiterCallOpen && (
        <WaiterCallModal
          tables={tables}
          currentTable={tableNumber}
          onClose={() => setIsWaiterCallOpen(false)}
          onSendCall={handleSendWaiterCall}
        />
      )}

      </div>
      )}
      
      {isAdminOpen && (
        <AdminView
          settings={settings}
          categories={categories}
          items={items}
          tables={tables}
          waiterCalls={waiterCalls}
          licenseInfo={licenseInfo}
          onUpdateSettings={handleUpdateSettings}
          onSaveCategory={handleSaveCategory}
          onDeleteCategory={handleDeleteCategory}
          onSaveItem={handleSaveItem}
          onUpdateItemPrice={handleUpdateItemPrice}
          onDeleteItem={handleDeleteItem}
          onAddTable={handleAddTable}
          onDeleteTable={handleDeleteTable}
          onUpdateTable={handleUpdateTable}
          onSetTableStatus={handleSetTableStatus}
          onMergeTables={handleMergeTables}
          onUnmergeTable={handleUnmergeTable}
          onCompleteWaiterCall={handleCompleteWaiterCall}
          onClose={() => {
            setIsAdminOpen(false);
            if (!urlU) {
              window.history.replaceState({}, '', '/');
            } else {
              window.history.replaceState({}, '', '/?u=' + urlU);
            }
          }}
        />
      )}

      {/* Çerez onay banner'ı (tüm sitede) */}
      <CookieConsent lang={siteLang} />
    </>
  );
}

export default App;
