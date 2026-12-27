import React, { useState, useEffect } from 'react';
import {
  Category,
  MenuItem,
  RestaurantSettings,
  TableItem,
  WaiterCall,
  DbStatus,
  LicenseInfo,
} from '../types';
import {
  Shield,
  Settings,
  Utensils,
  Layers,
  QrCode,
  Database,
  Bell,
  Plus,
  Edit2,
  Trash2,
  Save,
  Check,
  RefreshCw,
  Copy,
  ExternalLink,
  Lock,
  Unlock,
  Printer,
  Download,
  AlertTriangle,
  Server,
  ArrowUpDown,
  Image as ImageIcon,
  Sparkles,
  MapPin,
  CheckCircle2,
  Mail,
  CreditCard,
  CalendarDays,
  User,
  Eye,
  EyeOff,
  Loader2,
  ChefHat,
  ArrowRight,
  LayoutGrid,
  Combine,
  Ungroup,
  ShieldCheck,
  KeyRound,
  Smartphone,
} from 'lucide-react';
import { motion } from 'motion/react';
import { regionalPresets, RegionalPreset } from '../data/regionalPresets';
import { ImagePickerModal } from './ImagePickerModal';
import CaptchaBox, { CaptchaValue } from './CaptchaBox';

interface AdminViewProps {
  settings: RestaurantSettings;
  categories: Category[];
  items: MenuItem[];
  tables: TableItem[];
  waiterCalls: WaiterCall[];
  licenseInfo?: LicenseInfo | null;
  onUpdateSettings: (newSettings: Partial<RestaurantSettings>) => Promise<void>;
  onSaveCategory: (category: Category) => Promise<void>;
  onDeleteCategory: (id: string) => Promise<void>;
  onSaveItem: (item: MenuItem) => Promise<void>;
  onUpdateItemPrice: (id: string, price: number) => Promise<void>;
  onDeleteItem: (id: string) => Promise<void>;
  onAddTable: (table: TableItem) => Promise<void>;
  onDeleteTable: (id: string) => Promise<void>;
  onUpdateTable: (table: TableItem) => Promise<void>;
  onSetTableStatus: (id: string, status: 'empty' | 'occupied' | 'bill') => Promise<void>;
  onMergeTables: (ids: string[]) => Promise<void>;
  onUnmergeTable: (id: string) => Promise<void>;
  onCompleteWaiterCall: (id: string) => Promise<void>;
  onClose: () => void;
}

const GOOGLE_OAUTH_ERRORS: Record<string, string> = {
  disabled: 'Google ile giriş şu anda kullanılamıyor.',
  denied: 'Google ile giriş iptal edildi.',
  state: 'Google oturumu doğrulanamadı. Lütfen tekrar deneyin.',
  token: 'Google ile bağlantı kurulamadı. Lütfen tekrar deneyin.',
  email: 'Google hesabınızın e-posta adresi doğrulanmamış.',
  inactive: 'Hesabınız pasif veya askıda olabilir.',
  signup: 'Google hesabıyla kayıt oluşturulamadı.',
};

function oauthErrorMessage(code: string | null): string | null {
  if (!code) return null;
  return GOOGLE_OAUTH_ERRORS[code] || 'Google ile giriş yapılamadı. Lütfen tekrar deneyin.';
}

const GoogleMark: React.FC<{ className?: string }> = ({ className }) => (
  <svg className={className || 'w-[18px] h-[18px]'} viewBox="0 0 48 48" aria-hidden="true">
    <path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z" />
    <path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z" />
    <path fill="#FBBC05" d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z" />
    <path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z" />
  </svg>
);

const WhatsAppIcon: React.FC<{ className?: string }> = ({ className }) => (
  <svg viewBox="0 0 24 24" className={className} fill="currentColor" aria-hidden="true">
    <path d="M12 2C6.48 2 2 6.48 2 12c0 1.77.46 3.44 1.28 4.9L2 22l5.25-1.38A9.94 9.94 0 0 0 12 22c5.52 0 10-4.48 10-10S17.52 2 12 2zm0 18.2c-1.55 0-3-.45-4.22-1.23l-.3-.18-3.12.82.83-3.04-.2-.31A8.16 8.16 0 0 1 3.8 12C3.8 7.48 7.48 3.8 12 3.8S20.2 7.48 20.2 12 16.52 20.2 12 20.2z" />
    <path d="M16.4 14.2c-.2-.1-1.3-.6-1.5-.7-.2-.1-.4-.1-.5.1-.2.2-.6.7-.7.9-.1.2-.3.2-.5.1-.2-.1-1-.4-1.9-1.1-.7-.6-1.2-1.4-1.3-1.6-.1-.2 0-.4.1-.5.1-.1.2-.3.4-.4.1-.2.2-.3.3-.5.1-.2 0-.4 0-.5-.1-.1-.5-1.3-.7-1.7-.2-.4-.4-.4-.5-.4h-.4c-.2 0-.4.1-.6.3-.2.2-.8.8-.8 1.9s.8 2.2.9 2.4c.1.2 1.6 2.5 3.9 3.4.5.2 1 .4 1.3.5.5.2 1 .1 1.4.1.4-.1 1.3-.5 1.5-1.1.2-.5.2-1 .1-1.1-.1-.1-.2-.2-.4-.3z" />
  </svg>
);

// İçerik önerileri (Hoşgeldin sloganı, atmosferik alıntı, çalışma saatleri)
const SLOGAN_SUGGESTIONS = [
  'Hoş Geldiniz',
  'Hoşgeldiniz',
  'Lezzetin Adresi',
  'Afiyet Olsun',
  'Sıcak Bir Karşılama',
  'Damak Tadınızın Buluşma Noktası',
  'Her Lokmada Mutluluk',
  'Geleneksel Lezzetler',
];
const QUOTE_SUGGESTIONS = [
  'Her lokmada bir hikâye, her tabakta bir anı.',
  'Lezzet, sevgiyle hazırlanır.',
  'Sizi evinizde hissettiren sıcaklık.',
  'Geleneğin kokusu, bugünün sofrası.',
  'En güzel sohbetler, en taze lezzetlerle başlar.',
  'Bir fincan çay, bin bir sohbet.',
];
const HOURS_SUGGESTIONS = [
  '09:00 - 23:00',
  '10:00 - 22:00',
  '08:00 - 00:00',
  '11:00 - 23:00',
  '07:00 - 22:00',
  '09:00 - 02:00',
  '24 Saat Açık',
];

const SuggestChips: React.FC<{ items: string[]; current: string; onPick: (v: string) => void; label?: string }> = ({ items, current, onPick, label }) => (
  <div className="mt-1.5">
    {label && <span className="text-[10px] text-[#8c847d] block mb-1">{label}</span>}
    <div className="flex flex-wrap gap-1.5">
      {items.map((s) => {
        const active = current === s;
        return (
          <button
            key={s}
            type="button"
            onClick={() => onPick(s)}
            className={`px-2.5 py-1 rounded-lg text-[11px] font-medium border transition ${
              active
                ? 'bg-[#e5a962]/20 border-[#e5a962]/50 text-[#f5c278]'
                : 'bg-[#1d1b26] border-[#2e2c3d] text-[#a8a098] hover:text-white hover:border-[#4a4560]'
            }`}
          >
            {s}
          </button>
        );
      })}
    </div>
  </div>
);

// Pakette kapalı olan modüller için kilit paneli
const LockedPanel: React.FC<{ title: string; feature: string; packageName?: string | null; waNumber?: string | null }> = ({ title, feature, packageName, waNumber }) => {
  const num = (waNumber || '').replace(/\D/g, '');
  const msg = encodeURIComponent(`Merhaba, Polimersoft QR Menü sistemi için paket yükseltmek istiyorum. Kapalı özellik: ${feature}`);
  return (
    <div className="max-w-xl mx-auto my-10 rounded-3xl border border-[#e5a962]/25 bg-[#14131b] p-8 text-center space-y-4 shadow-xl">
      <div className="w-16 h-16 mx-auto rounded-2xl bg-[#e5a962]/15 border border-[#e5a962]/40 text-[#e5a962] flex items-center justify-center">
        <Lock className="w-8 h-8" />
      </div>
      <div>
        <h2 className="text-lg font-bold font-cinzel text-[#f5e6d3]">🔒 {title} — Paket Yükseltmesi Gerekli</h2>
        <p className="text-xs text-[#8c847d] mt-2 leading-relaxed">
          Bu özellik mevcut paketinizde{packageName ? ` (${packageName})` : ''} kapalı. Paket yükseltmek için bizimle iletişime geçin.
        </p>
      </div>
      {num && (
        <a
          href={`https://wa.me/${num}?text=${msg}`}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-[#25D366] hover:bg-[#1fbe5a] text-white text-sm font-bold transition"
        >
          <WhatsAppIcon className="w-4 h-4" /> WhatsApp ile Paketi Yükselt
        </a>
      )}
    </div>
  );
};

// Paket limit göstergesi
const LimitBar: React.FC<{ label: string; current: number; max?: number | null }> = ({ label, current, max }) => {
  if (max == null) return null;
  const full = current >= max;
  const pct = Math.min(100, Math.round((current / Math.max(1, max)) * 100));
  return (
    <div className={`rounded-xl border p-3 ${full ? 'border-red-500/40 bg-red-500/5' : 'border-[#2e2c3d] bg-[#14131b]'}`}>
      <div className="flex items-center justify-between text-[11px] font-semibold">
        <span className={full ? 'text-red-300' : 'text-[#a8a098]'}>{label}: {current} / {max}</span>
        {full && <span className="text-red-300">🔒 Paket limiti doldu — üst pakete geçin</span>}
      </div>
      <div className="mt-1.5 h-1.5 rounded-full bg-[#242230] overflow-hidden">
        <div className={`h-full ${full ? 'bg-red-400' : 'bg-[#e5a962]'}`} style={{ width: `${pct}%` }} />
      </div>
    </div>
  );
};

export const AdminView: React.FC<AdminViewProps> = ({
  settings,
  categories,
  items,
  tables,
  waiterCalls,
  licenseInfo,
  onUpdateSettings,
  onSaveCategory,
  onDeleteCategory,
  onSaveItem,
  onUpdateItemPrice,
  onDeleteItem,
  onAddTable,
  onDeleteTable,
  onUpdateTable,
  onSetTableStatus,
  onMergeTables,
  onUnmergeTable,
  onCompleteWaiterCall,
  onClose,
}) => {
  // Authentication State
  type ImpersonationInfo = { adminId?: string; adminEmail: string; targetName: string; targetEmail: string | null; expiresAt: string };
  const [currentUser, setCurrentUser] = useState<{ id: string; username: string; role: string; email?: string | null; mustChangePassword?: boolean; impersonation?: ImpersonationInfo | null } | null>(() => {
    try {
      const saved = sessionStorage.getItem('admin_user');
      return saved ? JSON.parse(saved) : null;
    } catch (e) {
      return null;
    }
  });
  const isAuthenticated = currentUser !== null;
  const isSuperAdmin = currentUser?.role === 'superadmin';
  const impersonation: ImpersonationInfo | null = currentUser?.impersonation || null;
  const mustChangePassword = !!currentUser?.mustChangePassword && !impersonation;

  // Paket özellikleri (süper admin için her şey açık)
  const feat = licenseInfo?.features;
  // Geçici tam erişim (VIP Demo): haklar ve limitler anlık sınırsız kabul edilir.
  const tempActiveNow = (() => {
    const raw = licenseInfo?.temp_full_access_until;
    if (!raw) return false;
    const t = Date.parse(raw);
    return Number.isFinite(t) && t > Date.now();
  })();
  const canMultiLang = isSuperAdmin || tempActiveNow || !licenseInfo ? true : !!feat?.multilang;
  const canSalon = isSuperAdmin || tempActiveNow || !licenseInfo ? true : !!feat?.salon;
  const canWaiter = isSuperAdmin || tempActiveNow || !licenseInfo ? true : !!feat?.waiter;
  const canBranding = isSuperAdmin || tempActiveNow || !licenseInfo ? true : !!feat?.branding;
  const limitInfo = licenseInfo; // { maxItems, maxCategories, maxTables, counts }
  const hasFullAccessNow = isSuperAdmin || tempActiveNow || !!licenseInfo?.hasFullAccess;
  const limitReached = (kind: 'items' | 'categories' | 'tables') => {
    if (hasFullAccessNow || !limitInfo) return false;
    const max = kind === 'items' ? limitInfo.maxItems : kind === 'categories' ? limitInfo.maxCategories : limitInfo.maxTables;
    if (max == null) return false;
    const cur = kind === 'items' ? items.length : kind === 'categories' ? categories.length : tables.length;
    return cur >= max;
  };

  const [usernameInput, setUsernameInput] = useState('');
  const [pinInput, setPinInput] = useState('');
  const [pinError, setPinError] = useState(false);
  const [oauthError] = useState<string | null>(() => {
    try { return new URLSearchParams(window.location.search).get('oauth_error'); } catch { return null; }
  });
  const [showPassword, setShowPassword] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Zorunlu şifre değiştirme + impersonation durumları
  const [forcedPass, setForcedPass] = useState('');
  const [forcedPass2, setForcedPass2] = useState('');
  const [forcedBusy, setForcedBusy] = useState(false);
  const [forcedError, setForcedError] = useState<string | null>(null);
  const [forcedShowPass, setForcedShowPass] = useState(false);
  const [impStopBusy, setImpStopBusy] = useState(false);

  // Güvenlik doğrulaması (Turnstile veya SVG) durumu
  const [captcha, setCaptcha] = useState<CaptchaValue>({ id: '', answer: '', token: '' });
  const [captchaReset, setCaptchaReset] = useState(0);
  const [mathError, setMathError] = useState(false);

  // İki adımlı doğrulama (2FA) adımı
  const [twoFactor, setTwoFactor] = useState<{ token: string } | null>(null);
  const [twoFactorCode, setTwoFactorCode] = useState('');
  const [twoFactorError, setTwoFactorError] = useState(false);
  const [twoFactorBusy, setTwoFactorBusy] = useState(false);

  const resetCaptcha = () => setCaptchaReset((n) => n + 1);

  // Active Admin Tab
  const [activeTab, setActiveTab] = useState<
    'branding' | 'items' | 'categories' | 'qr' | 'mssql' | 'calls' | 'users' | 'story' | 'license' | 'salon' | 'account'
  >('items');

  // Image Picker Modal state
  const [imagePickerConfig, setImagePickerConfig] = useState<{
    isOpen: boolean;
    title: string;
    currentUrl: string;
    onSelect: (url: string) => void;
  } | null>(null);

  // Users State
  const [users, setUsers] = useState<any[]>([]);
  const [editingUser, setEditingUser] = useState<any | null>(null);
  const [isUserModalOpen, setIsUserModalOpen] = useState(false);
  const [userToDelete, setUserToDelete] = useState<any | null>(null);

  // Lisans durumu (bant + kilit ekranı)
  const [license, setLicense] = useState<any | null>(null);
  const [licenseRequests, setLicenseRequests] = useState<any[]>([]);
  const [licenseRequestMsg, setLicenseRequestMsg] = useState('');
  const [licenseRequestBusy, setLicenseRequestBusy] = useState(false);
  const [licenseRequestDone, setLicenseRequestDone] = useState(false);
  const [whatsapp, setWhatsapp] = useState<{ number: string; message: string; enabled: boolean } | null>(null);

  // Form States
  const [settingsForm, setSettingsForm] = useState<RestaurantSettings>({ ...settings });
  const [editingItem, setEditingItem] = useState<MenuItem | null>(null);
  const [isItemModalOpen, setIsItemModalOpen] = useState(false);
  const [editingCategory, setEditingCategory] = useState<Category | null>(null);
  const [isCatModalOpen, setIsCatModalOpen] = useState(false);

  // Quick Price Edit state
  const [editingPriceId, setEditingPriceId] = useState<string | null>(null);
  const [tempPriceValue, setTempPriceValue] = useState<string>('');

  // QR Code generator state
  const [selectedQrTable, setSelectedQrTable] = useState<string>('all');
  const [qrCodeDataUrl, setQrCodeDataUrl] = useState<string>('');

  // MSSQL Status state
  const [dbStatus, setDbStatus] = useState<DbStatus | null>(null);
  const [isMigrating, setIsMigrating] = useState(false);
  const [migrationResult, setMigrationResult] = useState<string | null>(null);
  const [rawSql, setRawSql] = useState<string>('');
  const [sqlCopied, setSqlCopied] = useState(false);

  // Filter items in admin by category
  const [selectedAdminCategory, setSelectedAdminCategory] = useState<string>('all');

  // Salon & masa haritası
  const [selectedSection, setSelectedSection] = useState<string>('all');
  const [mergeMode, setMergeMode] = useState(false);
  const [selectedTableIds, setSelectedTableIds] = useState<string[]>([]);
  const sections = Array.from(new Set(tables.map((t) => t.section || 'Salon')));
  const tableStatusMeta: Record<string, { label: string; dot: string; card: string }> = {
    empty: { label: 'Boş', dot: 'bg-emerald-400', card: 'border-emerald-500/40 bg-emerald-500/5 text-emerald-200' },
    occupied: { label: 'Dolu', dot: 'bg-rose-400', card: 'border-rose-500/40 bg-rose-500/5 text-rose-200' },
    bill: { label: 'Hesap İstendi', dot: 'bg-amber-400', card: 'border-amber-500/40 bg-amber-500/5 text-amber-200' },
  };
  const cycleStatus = (s?: string): 'empty' | 'occupied' | 'bill' =>
    s === 'empty' || !s ? 'occupied' : s === 'occupied' ? 'bill' : 'empty';

  // Load DB status & Schema SQL
  const fetchDbStatus = async () => {
    try {
      const res = await fetch('/api/db/status', {
        headers: { ...(authToken() ? { Authorization: `Bearer ${authToken()}` } : {}) },
      });
      const data = await res.json();
      setDbStatus(data);
    } catch (e) {
      console.error(e);
    }
  };

  const fetchRawSql = async () => {
    try {
      const res = await fetch('/api/db/schema-sql', {
        headers: { ...(authToken() ? { Authorization: `Bearer ${authToken()}` } : {}) },
      });
      const data = await res.json();
      setRawSql(data.sql || '');
    } catch (e) {
      console.error(e);
    }
  };

  const fetchUsers = async () => {
    try {
      const res = await fetch('/api/users', {
        headers: { ...(authToken() ? { Authorization: `Bearer ${authToken()}` } : {}) },
      });
      const data = await res.json();
      setUsers(data);
    } catch (e) {
      console.error(e);
    }
  };

  const authToken = () => {
    try { return sessionStorage.getItem('admin_token'); } catch (_) { return null; }
  };

  // Oturum bilgisini sunucudan tazele (mustChangePassword + impersonation dâhil)
  useEffect(() => {
    if (!isAuthenticated) return;
    const token = authToken();
    if (!token) return;
    let cancelled = false;
    (async () => {
      try {
        const res = await fetch('/api/me', { headers: { Authorization: `Bearer ${token}` } });
        if (res.status === 401) {
          try { sessionStorage.removeItem('admin_user'); sessionStorage.removeItem('admin_token'); } catch (_) {}
          if (!cancelled) setCurrentUser(null);
          return;
        }
        if (res.ok) {
          const d = await res.json().catch(() => ({}));
          if (!cancelled && d && d.user) {
            const next = {
              ...d.user,
              mustChangePassword: !!d.mustChangePassword,
              impersonation: d.impersonation || d.user.impersonation || null,
            };
            setCurrentUser(next);
            try { sessionStorage.setItem('admin_user', JSON.stringify(next)); } catch (_) {}
          }
        }
      } catch (_) {}
    })();
    return () => { cancelled = true; };
  }, [isAuthenticated]);

  // ---- Hesap & Güvenlik ----
  const [sec, setSec] = useState<{ username: string; role: string; email: string | null; totpEnabled: boolean } | null>(null);
  const [newUsername, setNewUsername] = useState('');
  const [curPass, setCurPass] = useState('');
  const [newPass, setNewPass] = useState('');
  const [newPass2, setNewPass2] = useState('');
  const [accBusy, setAccBusy] = useState(false);
  const [accMsg, setAccMsg] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);
  const [twoFaSetup, setTwoFaSetup] = useState<{ secret: string; qr: string; otpauth: string } | null>(null);
  const [twoFaCode, setTwoFaCode] = useState('');
  const [twoFaDisablePass, setTwoFaDisablePass] = useState('');
  const [twoFaDisableCode, setTwoFaDisableCode] = useState('');

  const loadSecurity = async () => {
    const token = authToken();
    if (!token) return;
    try {
      const res = await fetch('/api/account/security', { headers: { Authorization: `Bearer ${token}` } });
      if (res.ok) {
        const d = await res.json();
        setSec({ username: d.username, role: d.role, email: d.email, totpEnabled: !!d.totpEnabled });
        setNewUsername(d.username || '');
      }
    } catch (_) {}
  };
  useEffect(() => {
    if (activeTab === 'account' && isAuthenticated) loadSecurity();
  }, [activeTab, isAuthenticated]);

  const handleChangeUsername = async (e: React.FormEvent) => {
    e.preventDefault();
    const token = authToken();
    if (!token) return;
    setAccBusy(true); setAccMsg(null);
    try {
      const res = await fetch('/api/account/username', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify({ username: newUsername }),
      });
      const d = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(d.error || 'Kullanıcı adı güncellenemedi');
      setAccMsg({ type: 'ok', text: 'Kullanıcı adı güncellendi.' });
      setCurrentUser((u) => (u ? { ...u, username: d.username } : u));
      loadSecurity();
    } catch (err: any) {
      setAccMsg({ type: 'err', text: err.message });
    } finally { setAccBusy(false); }
  };

  const handleChangePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    if (newPass !== newPass2) { setAccMsg({ type: 'err', text: 'Yeni şifreler eşleşmiyor.' }); return; }
    const token = authToken();
    if (!token) return;
    setAccBusy(true); setAccMsg(null);
    try {
      const res = await fetch('/api/account/password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify({ currentPassword: curPass, newPassword: newPass }),
      });
      const d = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(d.error || 'Şifre güncellenemedi');
      if (d.token) { try { sessionStorage.setItem('admin_token', d.token); } catch (_) {} }
      setAccMsg({ type: 'ok', text: d.message || 'Şifreniz güncellendi.' });
      setCurPass(''); setNewPass(''); setNewPass2('');
    } catch (err: any) {
      setAccMsg({ type: 'err', text: err.message });
    } finally { setAccBusy(false); }
  };

  const handleSetup2FA = async () => {
    const token = authToken();
    if (!token) return;
    setAccBusy(true); setAccMsg(null);
    try {
      const res = await fetch('/api/account/2fa/setup', { method: 'POST', headers: { Authorization: `Bearer ${token}` } });
      const d = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(d.error || 'Kurulum başlatılamadı');
      setTwoFaSetup({ secret: d.secret, qr: d.qr, otpauth: d.otpauth });
    } catch (err: any) {
      setAccMsg({ type: 'err', text: err.message });
    } finally { setAccBusy(false); }
  };

  const handleEnable2FA = async (e: React.FormEvent) => {
    e.preventDefault();
    const token = authToken();
    if (!token) return;
    setAccBusy(true); setAccMsg(null);
    try {
      const res = await fetch('/api/account/2fa/enable', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify({ code: twoFaCode.trim() }),
      });
      const d = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(d.error || 'Doğrulama başarısız');
      setAccMsg({ type: 'ok', text: d.message || '2FA etkinleştirildi.' });
      setTwoFaSetup(null); setTwoFaCode('');
      loadSecurity();
    } catch (err: any) {
      setAccMsg({ type: 'err', text: err.message });
    } finally { setAccBusy(false); }
  };

  const handleDisable2FA = async (e: React.FormEvent) => {
    e.preventDefault();
    const token = authToken();
    if (!token) return;
    setAccBusy(true); setAccMsg(null);
    try {
      const res = await fetch('/api/account/2fa/disable', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify({ password: twoFaDisablePass, code: twoFaDisableCode.trim() }),
      });
      const d = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(d.error || 'Kapatılamadı');
      setAccMsg({ type: 'ok', text: d.message || '2FA kapatıldı.' });
      setTwoFaDisablePass(''); setTwoFaDisableCode('');
      loadSecurity();
    } catch (err: any) {
      setAccMsg({ type: 'err', text: err.message });
    } finally { setAccBusy(false); }
  };

  const fetchLicenseRequests = async () => {
    const token = authToken();
    if (!token) return;
    try {
      const res = await fetch('/api/license/requests', {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (res.ok) {
        const data = await res.json();
        setLicenseRequests(Array.isArray(data.requests) ? data.requests : []);
      }
    } catch (_) {}
  };

  const sendLicenseRequest = async () => {
    const token = authToken();
    if (!token) return;
    setLicenseRequestBusy(true);
    setLicenseRequestDone(false);
    try {
      const res = await fetch('/api/license/request', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify({ message: licenseRequestMsg }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error || 'Talep gönderilemedi');
      setLicenseRequestDone(true);
      setLicenseRequestMsg('');
      fetchLicenseRequests();
    } catch (e: any) {
      alert('Hata: ' + e.message);
    } finally {
      setLicenseRequestBusy(false);
    }
  };

  useEffect(() => {
    if (isAuthenticated) {
      fetchDbStatus();
      fetchRawSql();
      fetchLicenseRequests();
      fetch('/api/whatsapp').then((r) => r.json()).then((d) => setWhatsapp(d)).catch(() => {});
      if (isSuperAdmin) {
        fetchUsers();
      }
    }
  }, [isAuthenticated, isSuperAdmin]);

  // Lisans durumunu yükle (geçici erişim bitişini yakalamak için periyodik yenile)
  useEffect(() => {
    if (!isAuthenticated || !currentUser) return;
    let cancelled = false;
    const loadLicense = () => {
      fetch(`/api/license?u=${encodeURIComponent(currentUser.id)}`)
        .then((r) => r.json())
        .then((d) => { if (!cancelled) setLicense(d); })
        .catch(() => {});
    };
    loadLicense();
    const iv = setInterval(loadLicense, 60000);
    return () => { cancelled = true; clearInterval(iv); };
  }, [isAuthenticated, currentUser]);

  // Geçici erişim bandı için canlı saat
  const [tempNow, setTempNow] = useState(() => Date.now());
  useEffect(() => {
    const iv = setInterval(() => setTempNow(Date.now()), 30000);
    return () => clearInterval(iv);
  }, []);
  const tempUntilRaw: string | null =
    (license && typeof license.temp_full_access_until === 'string' && license.temp_full_access_until) ||
    (licenseInfo && typeof licenseInfo.temp_full_access_until === 'string' && licenseInfo.temp_full_access_until) ||
    null;
  const tempUntilMs = tempUntilRaw ? Date.parse(tempUntilRaw) : NaN;
  const tempAccessActive = Number.isFinite(tempUntilMs) && tempUntilMs > tempNow;
  const tempRemainingMs = tempAccessActive ? tempUntilMs - tempNow : 0;
  const tempRemainingHours = Math.floor(tempRemainingMs / 3600000);
  const tempRemainingMins = Math.floor((tempRemainingMs % 3600000) / 60000);

  // Generate Master QR
  useEffect(() => {
    const baseUrl = currentUser ? `${window.location.origin}?u=${currentUser.id}` : window.location.origin;
    const url =
      selectedQrTable === 'all'
        ? baseUrl
        : `${baseUrl}${baseUrl.includes('?') ? '&' : '?'}masa=${selectedQrTable}`;
    fetch(`/api/qr?text=${encodeURIComponent(url)}`)
      .then((r) => r.json())
      .then((data) => setQrCodeDataUrl(data.qrDataUrl))
      .catch((e) => console.error(e));
  }, [selectedQrTable, currentUser]);

  // Handle PIN Login
  // Giriş başarılı olduktan sonra oturumu tamamla
  const finishLogin = (data: any) => {
    sessionStorage.setItem('admin_user', JSON.stringify(data.user));
    if (data.token) {
      try { sessionStorage.setItem('admin_token', data.token); } catch (_) {}
    }
    const urlU = new URLSearchParams(window.location.search).get('u');
    if (data.user.role !== 'superadmin' && urlU !== data.user.id) {
      window.location.href = '/?u=' + data.user.id + '&admin=true';
      return;
    }
    setCurrentUser(data.user);
    setPinError(false);
    setTwoFactor(null);
    setTwoFactorCode('');
    if (data.user.role === 'superadmin') {
      setActiveTab('branding');
    } else {
      setActiveTab('items');
    }
  };

  const handlePinSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    const captchaReady = !!captcha.token || (!!captcha.id && !!captcha.answer.trim());
    if (!captchaReady) {
      setMathError(true);
      setPinError(false);
      return;
    }

    setMathError(false);
    setIsSubmitting(true);

    try {
      const res = await fetch('/api/admin/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          username: usernameInput,
          pin: pinInput,
          captchaId: captcha.id,
          captchaAnswer: captcha.answer.trim(),
          turnstileToken: captcha.token,
        }),
      });

      const data = await res.json().catch(() => ({}));

      // 2FA gerekiyorsa kod adımına geç
      if (data.requires2fa && data.twoFactorToken) {
        setTwoFactor({ token: data.twoFactorToken });
        setTwoFactorCode('');
        setTwoFactorError(false);
        setPinError(false);
        setPinInput('');
        resetCaptcha();
        return;
      }

      if (res.ok && data.success) {
        finishLogin(data);
      } else {
        if (data.code === 'EMAIL_NOT_VERIFIED' && data.userId) {
          window.location.href = '/kayit?verify=' + encodeURIComponent(data.userId) + '&email=' + encodeURIComponent(data.email || '');
          return;
        }
        setPinError(true);
        resetCaptcha();
      }
    } catch (err) {
      console.error(err);
      setPinError(true);
      resetCaptcha();
    } finally {
      setIsSubmitting(false);
    }
  };

  // 2FA kodunu doğrula
  const handleTwoFactorSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!twoFactor) return;
    setTwoFactorBusy(true);
    setTwoFactorError(false);
    try {
      const res = await fetch('/api/admin/2fa', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ twoFactorToken: twoFactor.token, code: twoFactorCode.trim() }),
      });
      const data = await res.json().catch(() => ({}));
      if (res.ok && data.success) {
        finishLogin(data);
      } else {
        if (data.code === 'TWOFA_EXPIRED' || data.code === 'TWOFA_LOCKED') {
          setTwoFactor(null);
          setPinError(true);
          resetCaptcha();
        }
        setTwoFactorError(true);
        setTwoFactorCode('');
      }
    } catch (err) {
      console.error(err);
      setTwoFactorError(true);
    } finally {
      setTwoFactorBusy(false);
    }
  };

  // Trigger MSSQL Migration
  const handleMigrateMssql = async () => {
    setIsMigrating(true);
    setMigrationResult(null);
    try {
      const res = await fetch('/api/db/migrate', { method: 'POST' });
      const data = await res.json();
      setMigrationResult(data.message);
      fetchDbStatus();
    } catch (e: any) {
      setMigrationResult('MSSQL migration hatası: ' + e.message);
    } finally {
      setIsMigrating(false);
    }
  };

  // Reconnect MSSQL
  const handleReconnectMssql = async () => {
    try {
      const res = await fetch('/api/db/reconnect', { method: 'POST' });
      const data = await res.json();
      setDbStatus(data.status);
    } catch (e) {
      console.error(e);
    }
  };

  const handleForcedChangePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setForcedError(null);
    if (forcedPass.length < 8) { setForcedError('Yeni şifre en az 8 karakter olmalı.'); return; }
    if (forcedPass !== forcedPass2) { setForcedError('Şifreler eşleşmiyor.'); return; }
    const token = authToken();
    if (!token) { setForcedError('Oturum bulunamadı. Lütfen tekrar giriş yapın.'); return; }
    setForcedBusy(true);
    try {
      const res = await fetch('/api/change-password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify({ newPassword: forcedPass }),
      });
      const d = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(d.error || 'Şifre güncellenemedi');
      const updated = { ...(currentUser as any), mustChangePassword: false };
      try { sessionStorage.setItem('admin_user', JSON.stringify(updated)); } catch (_) {}
      setCurrentUser(updated);
      setForcedPass(''); setForcedPass2('');
      window.location.reload();
    } catch (err: any) {
      setForcedError(err?.message || 'Şifre güncellenemedi');
    } finally {
      setForcedBusy(false);
    }
  };

  const handleForcedLogout = async () => {
    const token = authToken();
    try {
      await fetch('/api/logout', { method: 'POST', headers: token ? { Authorization: `Bearer ${token}` } : {} });
    } catch (_) {}
    try { sessionStorage.removeItem('admin_user'); sessionStorage.removeItem('admin_token'); } catch (_) {}
    setCurrentUser(null);
  };

  const handleStopImpersonation = async () => {
    const token = authToken();
    if (!token) { window.location.href = '/super-admin'; return; }
    setImpStopBusy(true);
    try {
      const res = await fetch('/api/impersonation/stop', { method: 'POST', headers: { Authorization: `Bearer ${token}` } });
      const d = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(d.error || 'İşlem tamamlanamadı');
      if (d.token) { try { localStorage.setItem('qr_sa_token', d.token); } catch (_) {} }
      try { sessionStorage.removeItem('admin_token'); sessionStorage.removeItem('admin_user'); } catch (_) {}
      window.location.href = d.redirect || '/super-admin';
    } catch (err: any) {
      setImpStopBusy(false);
      alert('Hata: ' + (err?.message || 'İşlem tamamlanamadı'));
    }
  };

  // PIN Login Gate
  if (!isAuthenticated) {
    return (
      <div className="fixed inset-0 z-50 overflow-y-auto bg-[#07070a] text-white">
        {/* Ambient glows */}
        <div className="pointer-events-none fixed inset-0">
          <div className="absolute -top-32 -left-24 w-[42rem] h-[42rem] rounded-full bg-[#e5a962]/10 blur-[140px]" />
          <div className="absolute -bottom-40 -right-24 w-[38rem] h-[38rem] rounded-full bg-[#b37a3c]/10 blur-[150px]" />
          <div className="absolute inset-0 opacity-[0.04] [background-image:linear-gradient(#fff_1px,transparent_1px),linear-gradient(90deg,#fff_1px,transparent_1px)] [background-size:44px_44px]" />
        </div>

        <div className="relative z-10 min-h-full flex items-center justify-center p-4 sm:p-6">
          <motion.div
            initial={{ opacity: 0, y: 18, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            transition={{ duration: 0.45, ease: 'easeOut' }}
            className="w-full max-w-4xl rounded-[28px] overflow-hidden border border-white/10 bg-white/[0.03] backdrop-blur-2xl shadow-[0_30px_120px_rgba(0,0,0,0.75)] grid lg:grid-cols-2"
          >
            {/* Left brand panel */}
            <div className="relative hidden lg:flex flex-col justify-between p-9 bg-gradient-to-br from-[#15130f] via-[#120f0c] to-[#0b0a08] border-r border-white/10">
              <div className="absolute inset-0 opacity-60 [background:radial-gradient(circle_at_25%_15%,rgba(229,169,98,0.22),transparent_55%)]" />
              <div className="relative">
                <div className="flex items-center gap-3">
                  <div className="w-11 h-11 rounded-2xl bg-gradient-to-br from-[#e5a962] to-[#b37a3c] flex items-center justify-center shadow-[0_0_28px_rgba(229,169,98,0.45)]">
                    <ChefHat className="w-6 h-6 text-[#0b0a08]" />
                  </div>
                  <div className="leading-tight">
                    <div className="font-cinzel text-2xl font-bold tracking-wide text-transparent bg-clip-text bg-gradient-to-r from-[#f7e9d6] to-[#d4c3af]">Polimersoft</div>
                    <div className="text-[10px] uppercase tracking-[0.22em] text-[#e5a962] font-semibold">Yeni Nesil QR Menü</div>
                  </div>
                </div>

                <h2 className="mt-12 text-3xl font-cinzel font-bold leading-tight text-[#f5e6d3]">
                  Restoranınızı<br />
                  <span className="text-[#e5a962]">tek panelden</span> yönetin
                </h2>
                <p className="mt-3 text-sm text-[#a29a92] leading-relaxed max-w-xs">
                  Menü, fiyat, masa, QR kod ve garson çağrılarınız — hepsi güvenli yönetim panelinde.
                </p>

                <ul className="mt-8 space-y-3">
                  {[
                    'Anlık menü & fiyat güncelleme',
                    'Masa bazlı QR kod yönetimi',
                    'Canlı garson & hesap çağrıları',
                  ].map((f) => (
                    <li key={f} className="flex items-center gap-2.5 text-sm text-[#d5cec6]">
                      <span className="w-5 h-5 rounded-full bg-[#e5a962]/15 border border-[#e5a962]/35 text-[#e5a962] flex items-center justify-center shrink-0">
                        <Check className="w-3 h-3" />
                      </span>
                      {f}
                    </li>
                  ))}
                </ul>
              </div>
              <p className="relative text-[11px] text-[#6f6862] pt-8">© {new Date().getFullYear()} Polimersoft. Tüm hakları saklıdır.</p>
            </div>

            {/* Right form panel */}
            <div className="p-6 sm:p-9">
              {/* Mobile brand */}
              <div className="lg:hidden flex items-center gap-3 mb-7">
                <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-[#e5a962] to-[#b37a3c] flex items-center justify-center">
                  <ChefHat className="w-5 h-5 text-[#0b0a08]" />
                </div>
                <div className="leading-tight">
                  <div className="font-cinzel text-lg font-bold text-[#f5e6d3]">Polimersoft</div>
                  <div className="text-[9px] uppercase tracking-[0.2em] text-[#e5a962] font-semibold">Yeni Nesil QR Menü</div>
                </div>
              </div>

              <div className="mb-7">
                <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#e5a962]/10 border border-[#e5a962]/25 text-[#e5a962] text-[11px] font-bold tracking-wide uppercase mb-4">
                  <Lock className="w-3.5 h-3.5" />
                  Güvenli Giriş
                </div>
                <h3 className="text-2xl font-bold text-[#f5e6d3]">
                  {twoFactor ? 'İki Adımlı Doğrulama' : 'Yönetici Paneli Girişi'}
                </h3>
                <p className="text-sm text-[#8c847d] mt-1">
                  {twoFactor
                    ? 'Authenticator uygulamanızdaki 6 haneli kodu girin.'
                    : 'Devam etmek için hesap bilgilerinizi girin.'}
                </p>
              </div>

              {oauthErrorMessage(oauthError) && (
                <div className="mb-4 flex items-start gap-2 rounded-xl border border-red-500/30 bg-red-500/10 px-3.5 py-3 text-xs text-red-300">
                  <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
                  <span>{oauthErrorMessage(oauthError)}</span>
                </div>
              )}

              {twoFactor && (
                <form onSubmit={handleTwoFactorSubmit} className="space-y-4">
                  <div className="space-y-1.5">
                    <label className="text-[11px] font-semibold text-[#9a938c] uppercase tracking-wider block">
                      Doğrulama Kodu
                    </label>
                    <div className="relative group">
                      <Shield className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-[#6f6862] group-focus-within:text-[#e5a962] transition" />
                      <input
                        type="text"
                        inputMode="numeric"
                        autoFocus
                        maxLength={6}
                        value={twoFactorCode}
                        onChange={(e) => setTwoFactorCode(e.target.value.replace(/\D/g, ''))}
                        placeholder="000000"
                        className="w-full pl-10 pr-3.5 py-3 rounded-xl bg-[#0e0d13]/80 border border-[#2e2c3d] text-lg tracking-[0.4em] text-center text-white placeholder:tracking-normal placeholder:text-[#5f5952] focus:outline-none focus:border-[#e5a962] focus:ring-2 focus:ring-[#e5a962]/20 transition"
                        required
                      />
                    </div>
                    {twoFactorError && (
                      <p className="text-xs text-red-400 font-medium mt-1 inline-flex items-center gap-1.5">
                        <AlertTriangle className="w-3.5 h-3.5" />
                        Doğrulama kodu hatalı veya süresi doldu.
                      </p>
                    )}
                  </div>
                  <div className="flex gap-2.5 pt-2">
                    <button
                      type="button"
                      onClick={() => { setTwoFactor(null); setTwoFactorCode(''); resetCaptcha(); }}
                      className="flex-1 py-3 rounded-xl bg-white/[0.04] hover:bg-white/[0.08] border border-white/10 text-[#c8c0b6] text-sm font-semibold transition"
                    >
                      Geri
                    </button>
                    <button
                      type="submit"
                      disabled={twoFactorBusy || twoFactorCode.length !== 6}
                      className="flex-[1.4] py-3 rounded-xl bg-gradient-to-r from-[#e5a962] to-[#c98f4b] hover:from-[#f0b877] hover:to-[#d69a55] disabled:opacity-70 disabled:cursor-not-allowed text-[#0c0c0e] font-bold text-sm shadow-[0_10px_30px_rgba(229,169,98,0.25)] transition inline-flex items-center justify-center gap-2"
                    >
                      {twoFactorBusy ? (<><Loader2 className="w-4 h-4 animate-spin" /> Doğrulanıyor…</>) : (<>Doğrula <ArrowRight className="w-4 h-4" /></>)}
                    </button>
                  </div>
                </form>
              )}

              <form onSubmit={handlePinSubmit} className={`space-y-4 ${twoFactor ? 'hidden' : ''}`}>
                {/* Username */}
                <div className="space-y-1.5">
                  <label className="text-[11px] font-semibold text-[#9a938c] uppercase tracking-wider block">
                    Kullanıcı Adı
                  </label>
                  <div className="relative group">
                    <User className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-[#6f6862] group-focus-within:text-[#e5a962] transition" />
                    <input
                      type="text"
                      value={usernameInput}
                      onChange={(e) => setUsernameInput(e.target.value)}
                      placeholder="Kullanıcı adınız"
                      autoComplete="username"
                      className="w-full pl-10 pr-3.5 py-3 rounded-xl bg-[#0e0d13]/80 border border-[#2e2c3d] text-sm text-white placeholder:text-[#5f5952] focus:outline-none focus:border-[#e5a962] focus:ring-2 focus:ring-[#e5a962]/20 transition"
                      required
                    />
                  </div>
                </div>

                {/* Password */}
                <div className="space-y-1.5">
                  <label className="text-[11px] font-semibold text-[#9a938c] uppercase tracking-wider block">
                    Şifre
                  </label>
                  <div className="relative group">
                    <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-[#6f6862] group-focus-within:text-[#e5a962] transition" />
                    <input
                      type={showPassword ? 'text' : 'password'}
                      maxLength={128}
                      value={pinInput}
                      onChange={(e) => setPinInput(e.target.value)}
                      placeholder="••••••••"
                      autoComplete="current-password"
                      className="w-full pl-10 pr-11 py-3 rounded-xl bg-[#0e0d13]/80 border border-[#2e2c3d] text-sm tracking-widest text-white placeholder:tracking-normal placeholder:text-[#5f5952] focus:outline-none focus:border-[#e5a962] focus:ring-2 focus:ring-[#e5a962]/20 transition"
                      required
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword((v) => !v)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 p-1 rounded-md text-[#6f6862] hover:text-[#e5a962] transition"
                      aria-label={showPassword ? 'Şifreyi gizle' : 'Şifreyi göster'}
                    >
                      {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                  {pinError && (
                    <motion.p
                      initial={{ opacity: 0, x: -6 }}
                      animate={{ opacity: 1, x: 0 }}
                      className="text-xs text-red-400 font-medium mt-1 inline-flex items-center gap-1.5"
                    >
                      <AlertTriangle className="w-3.5 h-3.5" />
                      Hatalı kullanıcı adı veya şifre. Lütfen tekrar deneyin.
                    </motion.p>
                  )}
                </div>

                {/* Güvenlik doğrulaması (Turnstile / SVG) */}
                <CaptchaBox onChange={(v) => setCaptcha(v)} resetSignal={captchaReset} />
                {mathError && <p className="text-xs text-red-400 font-medium mt-1">Lütfen güvenlik doğrulamasını tamamlayın.</p>}

                <div className="flex gap-2.5 pt-2">
                  <button
                    type="button"
                    onClick={onClose}
                    className="flex-1 py-3 rounded-xl bg-white/[0.04] hover:bg-white/[0.08] border border-white/10 text-[#c8c0b6] text-sm font-semibold transition"
                  >
                    İptal
                  </button>
                  <button
                    type="submit"
                    disabled={isSubmitting}
                    className="flex-[1.4] py-3 rounded-xl bg-gradient-to-r from-[#e5a962] to-[#c98f4b] hover:from-[#f0b877] hover:to-[#d69a55] disabled:opacity-70 disabled:cursor-not-allowed text-[#0c0c0e] font-bold text-sm shadow-[0_10px_30px_rgba(229,169,98,0.25)] transition inline-flex items-center justify-center gap-2"
                  >
                    {isSubmitting ? (
                      <>
                        <Loader2 className="w-4 h-4 animate-spin" />
                        Giriş yapılıyor…
                      </>
                    ) : (
                      <>
                        Giriş Yap
                        <ArrowRight className="w-4 h-4" />
                      </>
                    )}
                  </button>
                </div>
              </form>

              {!twoFactor && (
                <>
                  <div className="my-5 flex items-center gap-3 text-[11px] uppercase tracking-wider text-[#6f6862]">
                    <span className="h-px flex-1 bg-white/10" />
                    <span>veya</span>
                    <span className="h-px flex-1 bg-white/10" />
                  </div>

                  <a
                    href="/api/auth/google"
                    className="w-full py-3 rounded-xl bg-white hover:bg-[#f1f1f1] text-[#1b1b1f] font-semibold text-sm transition inline-flex items-center justify-center gap-2.5 border border-white/20"
                  >
                    <GoogleMark className="w-[18px] h-[18px]" />
                    Google ile devam et
                  </a>
                </>
              )}

              <div className="mt-7 pt-5 border-t border-white/10 flex flex-wrap items-center justify-center gap-x-4 gap-y-1.5 text-[11px] text-[#6f6862]">
                <a href="/kvkk" className="hover:text-[#e5a962] transition">KVKK</a>
                <a href="/gizlilik-politikasi" className="hover:text-[#e5a962] transition">Gizlilik</a>
                <a href="/cerez-politikasi" className="hover:text-[#e5a962] transition">Çerez Politikası</a>
                <span className="text-[#4f4a45]">·</span>
                <span>Polimersoft</span>
              </div>
            </div>
          </motion.div>
        </div>
      </div>
    );
  }

  // Zorunlu şifre değiştirme ekranı (ilk giriş / süper admin sıfırlaması sonrası)
  if (isAuthenticated && mustChangePassword) {
    return (
      <div className="fixed inset-0 z-50 overflow-y-auto bg-[#07070a] text-white">
        <div className="pointer-events-none fixed inset-0">
          <div className="absolute -top-32 -left-24 w-[42rem] h-[42rem] rounded-full bg-[#e5a962]/10 blur-[140px]" />
          <div className="absolute -bottom-40 -right-24 w-[38rem] h-[38rem] rounded-full bg-[#b37a3c]/10 blur-[150px]" />
          <div className="absolute inset-0 opacity-[0.04] [background-image:linear-gradient(#fff_1px,transparent_1px),linear-gradient(90deg,#fff_1px,transparent_1px)] [background-size:44px_44px]" />
        </div>
        <div className="relative z-10 min-h-full flex items-center justify-center p-4 sm:p-6">
          <motion.div
            initial={{ opacity: 0, y: 18, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            transition={{ duration: 0.4, ease: 'easeOut' }}
            className="w-full max-w-md rounded-[28px] border border-white/10 bg-white/[0.03] backdrop-blur-2xl shadow-[0_30px_120px_rgba(0,0,0,0.75)] p-6 sm:p-8"
          >
            <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-[#e5a962] to-[#b37a3c] flex items-center justify-center mb-5 shadow-[0_0_28px_rgba(229,169,98,0.4)]">
              <KeyRound className="w-7 h-7 text-[#0b0a08]" />
            </div>
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#e5a962]/10 border border-[#e5a962]/25 text-[#e5a962] text-[11px] font-bold tracking-wide uppercase mb-3">
              <Lock className="w-3.5 h-3.5" />
              Güvenlik Adımı
            </div>
            <h2 className="text-2xl font-bold text-[#f5e6d3]">Yeni Şifreni Belirle</h2>
            <p className="text-sm text-[#8c847d] mt-1.5 leading-relaxed">
              Geçici şifrenizle giriş yaptınız. Panele devam etmek için kendinize yeni bir şifre belirleyin.
            </p>

            {forcedError && (
              <div className="mt-4 flex items-start gap-2 rounded-xl border border-red-500/30 bg-red-500/10 px-3.5 py-3 text-xs text-red-300">
                <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
                <span>{forcedError}</span>
              </div>
            )}

            <form onSubmit={handleForcedChangePassword} className="mt-5 space-y-4">
              <div className="space-y-1.5">
                <label className="text-[11px] font-semibold text-[#9a938c] uppercase tracking-wider block">Yeni Şifre</label>
                <div className="relative group">
                  <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-[#6f6862] group-focus-within:text-[#e5a962] transition" />
                  <input
                    type={forcedShowPass ? 'text' : 'password'}
                    maxLength={128}
                    autoFocus
                    value={forcedPass}
                    onChange={(e) => setForcedPass(e.target.value)}
                    placeholder="En az 8 karakter"
                    autoComplete="new-password"
                    className="w-full pl-10 pr-11 py-3 rounded-xl bg-[#0e0d13]/80 border border-[#2e2c3d] text-sm text-white placeholder:text-[#5f5952] focus:outline-none focus:border-[#e5a962] focus:ring-2 focus:ring-[#e5a962]/20 transition"
                    required
                  />
                  <button
                    type="button"
                    onClick={() => setForcedShowPass((v) => !v)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 p-1 rounded-md text-[#6f6862] hover:text-[#e5a962] transition"
                    aria-label={forcedShowPass ? 'Şifreyi gizle' : 'Şifreyi göster'}
                  >
                    {forcedShowPass ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>
              <div className="space-y-1.5">
                <label className="text-[11px] font-semibold text-[#9a938c] uppercase tracking-wider block">Yeni Şifre (Tekrar)</label>
                <div className="relative group">
                  <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-[#6f6862] group-focus-within:text-[#e5a962] transition" />
                  <input
                    type={forcedShowPass ? 'text' : 'password'}
                    maxLength={128}
                    value={forcedPass2}
                    onChange={(e) => setForcedPass2(e.target.value)}
                    placeholder="Yeni şifrenizi tekrar girin"
                    autoComplete="new-password"
                    className="w-full pl-10 pr-3.5 py-3 rounded-xl bg-[#0e0d13]/80 border border-[#2e2c3d] text-sm text-white placeholder:text-[#5f5952] focus:outline-none focus:border-[#e5a962] focus:ring-2 focus:ring-[#e5a962]/20 transition"
                    required
                  />
                </div>
              </div>
              <p className="text-[11px] text-[#6f6862]">Şifreniz en az 8 karakter olmalıdır. Harf, rakam ve sembol kullanmanız önerilir.</p>
              <button
                type="submit"
                disabled={forcedBusy || !forcedPass || !forcedPass2}
                className="w-full py-3 rounded-xl bg-gradient-to-r from-[#e5a962] to-[#c98f4b] hover:from-[#f0b877] hover:to-[#d69a55] disabled:opacity-60 disabled:cursor-not-allowed text-[#0c0c0e] font-bold text-sm shadow-[0_10px_30px_rgba(229,169,98,0.25)] transition inline-flex items-center justify-center gap-2"
              >
                {forcedBusy ? (<><Loader2 className="w-4 h-4 animate-spin" /> Kaydediliyor…</>) : (<>Şifreyi Kaydet ve Panele Geç <ArrowRight className="w-4 h-4" /></>)}
              </button>
            </form>
            <button
              type="button"
              onClick={handleForcedLogout}
              className="mt-4 w-full text-center text-[11px] text-[#8c847d] hover:text-[#c8c0b6] transition"
            >
              Çıkış Yap
            </button>
          </motion.div>
        </div>
      </div>
    );
  }

  // Filtered items for management
  const displayedAdminItems =
    selectedAdminCategory === 'all'
      ? items
      : items.filter((i) => i.categoryId === selectedAdminCategory);

  // Lisans kilit ekranı (süresi dolmuş / askıya alınmış kurumlar)
  const licenseLocked =
    currentUser &&
    currentUser.role !== 'superadmin' &&
    !impersonation &&
    !tempAccessActive &&
    license &&
    license.hasInstitution &&
    (license.expired || license.suspended);

  if (licenseLocked) {
    const inst = license.institution || {};
    const email = inst.email || '-';
    const code = inst.code || '-';
    const contact = 'info@polimersoft.com';
    const subject = encodeURIComponent('Lisans Yenileme / Paket Yükseltme Talebi - ' + (inst.name || code));
    const mailBody = encodeURIComponent(
      `Kurum: ${inst.name || ''}\nKurum Kodu: ${code}\nKayıtlı E-posta: ${email}\n\nLisans yenileme / paket yükseltme talep ediyorum.`
    );
    const mailto = `mailto:${contact}?subject=${subject}&body=${mailBody}`;
    return (
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#0b0b0f]">
        <div className="w-full max-w-md rounded-3xl bg-[#14131b] border border-[#2b2938] p-7 text-center space-y-5 shadow-2xl">
          <div className="w-16 h-16 mx-auto rounded-2xl bg-red-500/15 border border-red-500/40 text-red-400 flex items-center justify-center">
            <Lock className="w-8 h-8" />
          </div>
          <div>
            <h2 className="text-xl font-bold font-cinzel text-[#f5e6d3]">
              {license.suspended ? 'Kurum Hesabı Askıya Alındı' : 'Lisans Süreniz Doldu'}
            </h2>
            <p className="text-xs text-[#8c847d] mt-2 leading-relaxed">
              Lisans yenileme ve paket yükseltme için kayıtlı mail adresiniz üzerinden bizimle iletişime geçin.
            </p>
          </div>
          <div className="text-left space-y-2 p-4 rounded-2xl bg-[#1b1924] border border-[#2c293a] text-xs">
            <div className="flex justify-between gap-3">
              <span className="text-[#8c847d]">Kurum Kodu</span>
              <span className="font-mono font-bold text-[#e5a962]">{code}</span>
            </div>
            <div className="flex justify-between gap-3">
              <span className="text-[#8c847d]">Kayıtlı E-posta</span>
              <span className="font-semibold text-[#f5e6d3] break-all text-right">{email}</span>
            </div>
            <div className="flex justify-between gap-3">
              <span className="text-[#8c847d]">İletişim</span>
              <span className="font-semibold text-[#f5e6d3]">{contact}</span>
            </div>
            {typeof license.daysLeft === 'number' && license.daysLeft < 0 && (
              <div className="flex justify-between gap-3">
                <span className="text-[#8c847d]">Bitiş</span>
                <span className="font-semibold text-red-400">{Math.abs(license.daysLeft)} gün önce</span>
              </div>
            )}
          </div>
          <a
            href={mailto}
            className="flex items-center justify-center gap-2 w-full py-3 rounded-xl bg-[#e5a962] hover:bg-[#d4944d] text-[#0c0c0e] font-bold text-sm transition"
          >
            <Mail className="w-4 h-4" />
            E-posta ile İletişime Geç
          </a>
          <button
            onClick={() => {
              sessionStorage.removeItem('admin_user');
              try { sessionStorage.removeItem('admin_token'); } catch (_) {}
              setCurrentUser(null);
            }}
            className="text-[11px] text-[#8c847d] hover:text-[#c8c0b6]"
          >
            Çıkış Yap
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="fixed inset-0 z-50 flex flex-col bg-[#0c0c0e] text-[#f3f3f6] overflow-hidden">
      {impersonation && (
        <div className="flex-shrink-0 bg-gradient-to-r from-[#7c3aed]/30 via-[#e5a962]/20 to-[#7c3aed]/30 border-b-2 border-[#e5a962]/60 text-[#f5e6d3] px-4 py-2.5 text-xs sm:text-sm font-semibold flex flex-wrap items-center justify-center gap-2 sm:gap-3 text-center">
          <span className="inline-flex items-center gap-2">
            <Shield className="w-4 h-4 text-[#f5c278] flex-shrink-0" />
            <span>
              Süper Admin olarak <strong className="text-[#f5c278]">{impersonation.targetName}</strong>
              {impersonation.targetEmail ? ` (${impersonation.targetEmail})` : ''} hesabını görüntülüyorsunuz.
            </span>
          </span>
          <button
            type="button"
            onClick={handleStopImpersonation}
            disabled={impStopBusy}
            className="px-3 py-1.5 rounded-lg bg-[#e5a962] hover:bg-[#d4944d] disabled:opacity-60 text-[#0c0c0e] text-xs font-bold transition inline-flex items-center gap-1.5"
          >
            {impStopBusy ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <ArrowRight className="w-3.5 h-3.5 rotate-180" />}
            Süper Admin Paneline Dön
          </button>
        </div>
      )}
      {tempAccessActive && currentUser?.role !== 'superadmin' && (
        <div className="flex-shrink-0 bg-gradient-to-r from-[#e5a962]/20 via-[#f5c278]/15 to-[#e5a962]/20 border-b border-[#e5a962]/40 text-[#f5e6d3] px-4 py-2.5 text-xs font-semibold flex items-center justify-center gap-2 text-center">
          <Sparkles className="w-4 h-4 text-[#f5c278] flex-shrink-0" />
          <span>
            Tüm özellikler sizin için geçici olarak açılmıştır — Kalan süre:{' '}
            <strong className="text-[#f5c278]">{tempRemainingHours} saat {tempRemainingMins} dk</strong>.
          </span>
        </div>
      )}
      {license && license.hasInstitution && license.level === 'warn' && !tempAccessActive && currentUser?.role !== 'superadmin' && typeof license.daysLeft === 'number' && license.daysLeft >= 0 && (
        <div className="flex-shrink-0 bg-amber-500/15 border-b border-amber-500/40 text-amber-200 px-4 py-2 text-xs font-semibold flex items-center justify-center gap-2">
          <AlertTriangle className="w-4 h-4" />
          Lisans sürenizin dolmasına {license.daysLeft} gün kaldı. Kesintisiz kullanım için bizimle iletişime geçin.
        </div>
      )}
      {/* Top Admin Header */}
      <header className="flex-shrink-0 bg-[#121118] border-b border-[#23212c] px-4 py-3 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="p-2 rounded-xl bg-[#e5a962]/20 text-[#e5a962] border border-[#e5a962]/30">
            <Shield className="w-5 h-5" />
          </div>
          <div>
            <h1 className="text-base font-bold font-cinzel text-[#f5e6d3] flex items-center gap-2">
              {settings.name} <span className="text-xs text-[#e5a962] font-sans font-normal">Yönetim Paneli</span>
            </h1>
            <p className="text-[11px] text-[#8c847d]">Restoran Yönetim Sistemi</p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          {!isSuperAdmin && license?.hasInstitution && (
            <button
              onClick={() => setActiveTab('license')}
              className={`flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold border transition ${
                license.suspended || license.expired
                  ? 'bg-red-950/60 border-red-700/50 text-red-400'
                  : license.level === 'warn'
                    ? 'bg-amber-950/60 border-amber-700/50 text-amber-300'
                    : 'bg-green-950/60 border-green-700/50 text-green-400'
              }`}
            >
              <CreditCard className="w-3.5 h-3.5" />
              <span>
                {tempAccessActive
                  ? 'VIP Demo aktif'
                  : license.suspended
                    ? 'Askıda'
                    : license.expired
                      ? 'Lisans doldu'
                      : `Lisans: ${license.daysLeft} gün`}
              </span>
            </button>
          )}
          {isSuperAdmin && (
            <a
              href="/super-admin"
              target="_blank"
              rel="noreferrer"
              className="hidden sm:flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold border bg-[#e5a962]/15 border-[#e5a962]/40 text-[#e5a962] hover:bg-[#e5a962]/25"
            >
              <Shield className="w-3.5 h-3.5" />
              <span>Süper Admin</span>
            </a>
          )}
          {/* Veritabanı durum rozeti */}
          {isSuperAdmin && (
            <div
              onClick={() => setActiveTab('mssql')}
              className={`hidden sm:flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold border cursor-pointer ${
                dbStatus?.connected
                  ? 'bg-green-950/60 border-green-700/50 text-green-400'
                  : 'bg-amber-950/60 border-amber-700/50 text-amber-300'
              }`}
            >
              <Database className="w-3.5 h-3.5" />
              <span>
                {dbStatus?.connected ? `SQLite Aktif (${dbStatus.latencyMs}ms)` : 'SQLite Modu'}
              </span>
            </div>
          )}

          <div className="flex gap-2">
            <button
              onClick={() => {
                sessionStorage.removeItem('admin_user');
              try { sessionStorage.removeItem('admin_token'); } catch (_) {}
                setCurrentUser(null);
                
                // If they are a tenant, they should probably be kicked out to landing, but let's just close modal for now
                // Actually, if we logout we should just reset to the current menu or landing page.
                // Resetting currentUser is enough, it will show the login screen again.
              }}
              className="px-3.5 py-1.5 rounded-xl bg-red-500/10 hover:bg-red-500/20 text-xs font-semibold text-red-400 transition"
            >
              Çıkış Yap
            </button>
            <button
              onClick={onClose}
              className="px-3.5 py-1.5 rounded-xl bg-[#1f1d29] hover:bg-[#2c293a] text-xs font-semibold text-[#c8c0b6] transition"
            >
              Menüye Dön
            </button>
          </div>
        </div>
      </header>

      {/* Admin Nav Tabs */}
      <div className="flex-shrink-0 bg-[#15141d] border-b border-[#24222f] px-4 overflow-x-auto no-scrollbar flex gap-1 pt-2">
        {[
          { id: 'items', label: 'Ürünler & Fiyatlar', icon: Utensils, count: items.length },
          { id: 'categories', label: 'Kategoriler', icon: Layers, count: categories.length },
          { id: 'salon', label: 'Salon & Masalar', icon: LayoutGrid, count: tables.length },
          { id: 'story', label: 'Hikayemiz & İletişim', icon: MapPin },
          ...(isSuperAdmin ? [{ id: 'branding', label: 'Restoran & Marka', icon: Settings }] : []),
          { id: 'qr', label: 'Masa & QR Kodlar', icon: QrCode, count: tables.length },
          { id: 'license', label: 'Lisansım', icon: CreditCard },
          { id: 'account', label: 'Hesabım & Güvenlik', icon: ShieldCheck },
          ...(isSuperAdmin ? [{ id: 'mssql', label: 'Veritabanı (SQLite) & Dokploy', icon: Database }] : []),
          ...(isSuperAdmin ? [{ id: 'users', label: 'Kullanıcılar', icon: Shield }] : []),
          {
            id: 'calls',
            label: 'Çağrılar / Sipariş',
            icon: Bell,
            count: waiterCalls.filter((c) => c.status === 'pending').length,
          },
        ].map((tab) => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as any)}
              className={`flex items-center gap-2 px-4 py-2.5 rounded-t-xl text-xs font-bold transition whitespace-nowrap border-b-2 ${
                isActive
                  ? 'bg-[#0c0c0e] text-[#e5a962] border-[#e5a962]'
                  : 'text-[#8c847d] hover:text-[#c8c0b6] border-transparent'
              }`}
            >
              <Icon className="w-4 h-4" />
              <span>{tab.label}</span>
              {tab.count !== undefined && (
                <span
                  className={`px-1.5 py-0.2 rounded-full text-[10px] ${
                    isActive ? 'bg-[#e5a962] text-[#0c0c0e]' : 'bg-[#22202c] text-[#8c847d]'
                  }`}
                >
                  {tab.count}
                </span>
              )}
            </button>
          );
        })}
      </div>

      {/* Main Tab Content */}
      <div className="flex-1 overflow-y-auto p-4 sm:p-6 max-w-6xl w-full mx-auto space-y-6">
        {/* ========================================================= */}
        {/* TAB 1: ÜRÜNLER & FİYATLAR (INLINE FAST EDIT)              */}
        {/* ========================================================= */}
        {activeTab === 'salon' && (canSalon ? (
          <div className="space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="text-lg font-bold font-cinzel text-[#f5e6d3]">Canlı Salon & Masa Haritası</h2>
                <p className="text-xs text-[#8c847d] mt-1">Masaya tıklayarak durumu değiştirin: Boş → Dolu → Hesap İstendi.</p>
              </div>
              <div className="flex flex-wrap gap-2">
                <button
                  onClick={() => { setMergeMode((v) => !v); setSelectedTableIds([]); }}
                  className={`px-3.5 py-2 rounded-xl text-xs font-bold border transition inline-flex items-center gap-1.5 ${
                    mergeMode ? 'bg-[#e5a962] text-[#0c0c0e] border-[#e5a962]' : 'bg-[#1d1b26] text-[#c8c0b6] border-[#2e2c3d] hover:border-[#4a4560]'
                  }`}
                >
                  <Combine className="w-3.5 h-3.5" /> {mergeMode ? 'Birleştirme Modu Açık' : 'Masa Birleştir'}
                </button>
                <button
                  onClick={() => {
                    const nextNum = tables.length + 1;
                    onAddTable({ id: String(Date.now()), number: nextNum, name: `Masa ${nextNum}`, section: selectedSection === 'all' ? 'Salon' : selectedSection, status: 'empty' });
                  }}
                  className="px-3.5 py-2 rounded-xl text-xs font-bold bg-[#1d1b26] text-[#c8c0b6] border border-[#2e2c3d] hover:border-[#4a4560] inline-flex items-center gap-1.5"
                >
                  <Plus className="w-3.5 h-3.5" /> Masa Ekle
                </button>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              {['all', ...sections].map((s) => (
                <button
                  key={s}
                  onClick={() => setSelectedSection(s)}
                  className={`px-3 py-1.5 rounded-lg text-[11px] font-semibold border transition ${
                    selectedSection === s ? 'bg-[#e5a962]/20 border-[#e5a962]/50 text-[#f5c278]' : 'bg-[#1d1b26] border-[#2e2c3d] text-[#a8a098] hover:text-white'
                  }`}
                >
                  {s === 'all' ? 'Tüm Salonlar' : s}
                </button>
              ))}
              <div className="ml-auto flex items-center gap-3 text-[11px] text-[#a8a098]">
                <span className="inline-flex items-center gap-1.5"><span className="w-2 h-2 rounded-full bg-emerald-400" /> Boş</span>
                <span className="inline-flex items-center gap-1.5"><span className="w-2 h-2 rounded-full bg-rose-400" /> Dolu</span>
                <span className="inline-flex items-center gap-1.5"><span className="w-2 h-2 rounded-full bg-amber-400" /> Hesap</span>
              </div>
            </div>

            {mergeMode && (
              <div className="flex flex-wrap items-center gap-3 p-3 rounded-xl bg-[#e5a962]/10 border border-[#e5a962]/30">
                <span className="text-xs text-[#f5c278] font-semibold">{selectedTableIds.length} masa seçildi</span>
                <button
                  disabled={selectedTableIds.length < 2}
                  onClick={() => { onMergeTables(selectedTableIds); setSelectedTableIds([]); setMergeMode(false); }}
                  className="px-3 py-1.5 rounded-lg text-[11px] font-bold bg-[#e5a962] text-[#0c0c0e] disabled:opacity-50 disabled:cursor-not-allowed inline-flex items-center gap-1.5"
                >
                  <Combine className="w-3.5 h-3.5" /> Seçilenleri Birleştir
                </button>
                <button onClick={() => setSelectedTableIds([])} className="text-[11px] text-[#c8c0b6] hover:text-white">Seçimi temizle</button>
              </div>
            )}

            {sections.length === 0 ? (
              <div className="p-8 rounded-2xl bg-[#15141c] border border-[#272533] text-center text-sm text-[#8c847d]">
                Henüz masa yok. "Masa Ekle" ile başlayın.
              </div>
            ) : (
              sections
                .filter((s) => selectedSection === 'all' || s === selectedSection)
                .map((sectionName) => {
                  const sectionTables = tables.filter((t) => (t.section || 'Salon') === sectionName);
                  const groups = Array.from(new Set(sectionTables.map((t) => t.groupId).filter(Boolean))) as string[];
                  return (
                    <div key={sectionName} className="rounded-2xl bg-[#15141c] border border-[#272533] p-4">
                      <div className="flex items-center justify-between mb-3">
                        <h3 className="text-sm font-bold text-[#f5e6d3] inline-flex items-center gap-2">
                          <LayoutGrid className="w-4 h-4 text-[#e5a962]" /> {sectionName}
                        </h3>
                        <span className="text-[11px] text-[#8c847d]">{sectionTables.length} masa</span>
                      </div>
                      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-2.5">
                        {sectionTables.map((t) => {
                          const st = t.status || 'empty';
                          const meta = tableStatusMeta[st] || tableStatusMeta.empty;
                          const selected = selectedTableIds.includes(t.id);
                          return (
                            <div
                              key={t.id}
                              onClick={() => {
                                if (mergeMode) {
                                  setSelectedTableIds((prev) => prev.includes(t.id) ? prev.filter((x) => x !== t.id) : [...prev, t.id]);
                                } else {
                                  onSetTableStatus(t.id, cycleStatus(t.status));
                                }
                              }}
                              className={`relative rounded-xl border p-3 cursor-pointer transition select-none ${meta.card} ${selected ? 'ring-2 ring-[#e5a962]' : 'hover:scale-[1.02]'}`}
                            >
                              <div className="flex items-center justify-between">
                                <span className="font-bold text-sm">{t.name}</span>
                                <span className={`w-2.5 h-2.5 rounded-full ${meta.dot}`} />
                              </div>
                              <div className="mt-1 text-[11px] font-semibold">{meta.label}</div>
                              {t.groupId && (
                                <div className="mt-1 inline-flex items-center gap-1 text-[10px] text-[#e5a962]">
                                  <Combine className="w-3 h-3" /> Birleşik
                                </div>
                              )}
                              {mergeMode ? (
                                <div className="absolute top-2 right-2">
                                  {selected && <CheckCircle2 className="w-4 h-4 text-[#e5a962]" />}
                                </div>
                              ) : (
                                <div className="mt-2 flex items-center gap-2">
                                  <button
                                    onClick={(e) => {
                                      e.stopPropagation();
                                      const target = window.prompt('Masanın taşınacağı salon/bölüm adı:', t.section || 'Salon');
                                      if (target && target.trim()) onUpdateTable({ ...t, section: target.trim() });
                                    }}
                                    className="text-[10px] text-[#a8a098] hover:text-[#e5a962]"
                                  >
                                    Taşı
                                  </button>
                                  {t.groupId && (
                                    <button
                                      onClick={(e) => { e.stopPropagation(); onUnmergeTable(t.id); }}
                                      className="text-[10px] text-[#a8a098] hover:text-[#e5a962] inline-flex items-center gap-0.5"
                                    >
                                      <Ungroup className="w-3 h-3" /> Ayır
                                    </button>
                                  )}
                                </div>
                              )}
                            </div>
                          );
                        })}
                      </div>
                      {groups.length > 0 && (
                        <p className="mt-2 text-[10px] text-[#6f6862]">{groups.length} birleşik masa grubu aktif.</p>
                      )}
                    </div>
                  );
                })
            )}
          </div>
        ) : (
          <LockedPanel title="Salon & Masa Haritası" feature="Salon & Masa Haritası" packageName={licenseInfo?.packageName} waNumber={whatsapp?.number} />
        ))}

        {activeTab === 'items' && (
          <div className="space-y-4">
            <LimitBar label="Ürün limiti" current={items.length} max={hasFullAccessNow || tempAccessActive ? null : limitInfo?.maxItems} />
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-[#14131b] p-4 rounded-2xl border border-[#252331]">
              <div className="flex items-center gap-3">
                <span className="text-xs font-bold text-[#8c847d] uppercase tracking-wider">
                  Kategoriye Göre Filtrele:
                </span>
                <select
                  value={selectedAdminCategory}
                  onChange={(e) => setSelectedAdminCategory(e.target.value)}
                  className="px-3 py-1.5 rounded-xl bg-[#1d1b26] border border-[#2e2c3d] text-xs font-semibold text-[#f5e6d3] focus:outline-none focus:border-[#e5a962]"
                >
                  <option value="all">Tüm Kategoriler ({items.length} Ürün)</option>
                  {categories.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name} ({items.filter((i) => i.categoryId === c.id).length})
                    </option>
                  ))}
                </select>
              </div>

              <button
                onClick={() => {
                  setEditingItem({
                    id: `item-${Date.now()}`,
                    categoryId: categories[0]?.id || 'cat-semaver',
                    name: '',
                    nameEn: '',
                    nameKu: '',
                    description: '',
                    price: 150,
                    currency: 'TL',
                    image: 'https://images.unsplash.com/photo-1576092768241-dec231879fc3?auto=format&fit=crop&w=500&q=80',
                    isAvailable: true,
                    order: items.length + 1,
                  });
                  setIsItemModalOpen(true);
                }}
                className="flex items-center justify-center gap-1.5 px-4 py-2 rounded-xl bg-[#e5a962] hover:bg-[#d4944d] text-[#0c0c0e] font-bold text-xs shadow-md transition"
              >
                <Plus className="w-4 h-4" />
                <span>Yeni Ürün Ekle</span>
              </button>
            </div>

            {/* Products Table / Cards */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {displayedAdminItems.map((item) => {
                const cat = categories.find((c) => c.id === item.categoryId);
                const isEditingPrice = editingPriceId === item.id;

                return (
                  <div
                    key={item.id}
                    className="p-3.5 rounded-2xl bg-[#14131b] border border-[#262432] flex gap-3.5 items-center justify-between"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <div className="w-16 h-16 rounded-xl overflow-hidden bg-[#1e1c26] flex-shrink-0 border border-[#2e2c3d]">
                        <img
                          src={item.image}
                          alt={item.name}
                          referrerPolicy="no-referrer"
                          className="w-full h-full object-cover"
                        />
                      </div>
                      <div className="min-w-0">
                        <div className="flex items-center gap-1.5">
                          <span className="text-[10px] px-2 py-0.5 rounded bg-[#1e1c27] text-[#e5a962] font-semibold">
                            {cat?.name || 'Kategori'}
                          </span>
                          {item.badge && (
                            <span className="text-[9px] px-1.5 py-0.5 rounded bg-[#e5a962] text-[#0c0c0e] font-extrabold">
                              {item.badge}
                            </span>
                          )}
                        </div>
                        <h4 className="text-sm font-bold text-[#f5e6d3] truncate mt-0.5">
                          {item.name}
                        </h4>
                        <p className="text-[11px] text-[#8c847d] truncate">{item.description}</p>
                      </div>
                    </div>

                    {/* Price & Actions */}
                    <div className="flex flex-col items-end gap-2 flex-shrink-0">
                      {/* Fast Inline Price Editor */}
                      {isEditingPrice ? (
                        <div className="flex items-center gap-1">
                          <input
                            type="number"
                            value={tempPriceValue}
                            onChange={(e) => setTempPriceValue(e.target.value)}
                            autoFocus
                            className="w-20 px-2 py-1 rounded-lg bg-[#1e1c26] border border-[#e5a962] text-xs font-bold text-[#e5a962] text-right"
                          />
                          <button
                            onClick={async () => {
                              const newPrice = parseFloat(tempPriceValue);
                              if (!isNaN(newPrice)) {
                                await onUpdateItemPrice(item.id, newPrice);
                              }
                              setEditingPriceId(null);
                            }}
                            className="p-1 rounded-lg bg-green-600 text-white hover:bg-green-500"
                          >
                            <Check className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      ) : (
                        <button
                          onClick={() => {
                            setEditingPriceId(item.id);
                            setTempPriceValue(String(item.price));
                          }}
                          className="group/p flex items-baseline gap-1 px-2.5 py-1 rounded-lg bg-[#1d1b26] hover:bg-[#282635] border border-[#2e2c3d] text-sm font-extrabold text-[#e5a962] transition"
                          title="Fiyatı Değiştir (Tıkla)"
                        >
                          <span>{item.price} TL</span>
                          <Edit2 className="w-3 h-3 text-[#8c847d] group-hover/p:text-[#e5a962]" />
                        </button>
                      )}

                      {/* Edit / Delete Buttons */}
                      <div className="flex items-center gap-1.5">
                        <button
                          onClick={() => {
                            setEditingItem({ ...item });
                            setIsItemModalOpen(true);
                          }}
                          className="p-1.5 rounded-lg bg-[#1e1c26] hover:bg-[#2b2836] text-[#c8c0b6] hover:text-[#e5a962] transition"
                          title="Düzenle"
                        >
                          <Edit2 className="w-3.5 h-3.5" />
                        </button>
                        <button
                          onClick={() => {
                            if (confirm(`"${item.name}" ürününü silmek istediğinize emin misiniz?`)) {
                              onDeleteItem(item.id);
                            }
                          }}
                          className="p-1.5 rounded-lg bg-[#1e1c26] hover:bg-red-950/60 text-[#c8c0b6] hover:text-red-400 transition"
                          title="Sil"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* ========================================================= */}
        {/* TAB 2: KATEGORİ YÖNETİMİ                                  */}
        {/* ========================================================= */}
        {activeTab === 'categories' && (
          <div className="space-y-4">
            <LimitBar label="Kategori limiti" current={categories.length} max={hasFullAccessNow || tempAccessActive ? null : limitInfo?.maxCategories} />
            <div className="flex items-center justify-between bg-[#14131b] p-4 rounded-2xl border border-[#252331]">
              <div>
                <h3 className="text-sm font-bold text-[#f5e6d3]">Menü Kategorileri</h3>
                <p className="text-xs text-[#8c847d]">
                  Sıralamayı ve kategorilerin görsel ve başlıklarını özelleştirin
                </p>
              </div>
              <button
                onClick={() => {
                  setEditingCategory({
                    id: `cat-${Date.now()}`,
                    name: '',
                    nameEn: '',
                    nameKu: '',
                    subtitle: 'İçecek Çeşitleri',
                    subtitleEn: 'Beverage Selections',
                    subtitleKu: 'Cûreyên Vexwarinê',
                    image: 'https://images.unsplash.com/photo-1576092768241-dec231879fc3?auto=format&fit=crop&w=600&q=80',
                    order: categories.length + 1,
                    isActive: true,
                  });
                  setIsCatModalOpen(true);
                }}
                className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#e5a962] text-[#0c0c0e] font-bold text-xs shadow-md"
              >
                <Plus className="w-4 h-4" />
                <span>Yeni Kategori Ekle</span>
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
              {categories.map((cat) => {
                const count = items.filter((i) => i.categoryId === cat.id).length;
                return (
                  <div
                    key={cat.id}
                    className="p-4 rounded-2xl bg-[#14131b] border border-[#262432] space-y-3 flex flex-col justify-between"
                  >
                    <div className="flex gap-3 items-center">
                      <div className="w-14 h-14 rounded-xl overflow-hidden bg-[#1e1c26] flex-shrink-0 border border-[#2e2c3d]">
                        <img
                          src={cat.image}
                          alt={cat.name}
                          referrerPolicy="no-referrer"
                          className="w-full h-full object-cover"
                        />
                      </div>
                      <div className="min-w-0">
                        <span className="text-[10px] text-[#e5a962] uppercase font-semibold">
                          {cat.subtitle}
                        </span>
                        <h4 className="text-sm font-bold text-[#f5e6d3] truncate">{cat.name}</h4>
                        <span className="text-xs text-[#8c847d]">{count} Ürün Mevcut</span>
                      </div>
                    </div>

                    <div className="flex items-center justify-between pt-2 border-t border-[#23212d]">
                      <span className="text-[11px] text-[#8c847d]">Sıra: #{cat.order}</span>
                      <div className="flex items-center gap-2">
                        <button
                          onClick={() => {
                            setEditingCategory({ ...cat });
                            setIsCatModalOpen(true);
                          }}
                          className="p-1.5 rounded-lg bg-[#1e1c26] text-[#c8c0b6] hover:text-[#e5a962]"
                        >
                          <Edit2 className="w-3.5 h-3.5" />
                        </button>
                        <button
                          onClick={() => {
                            if (confirm(`"${cat.name}" kategorisini ve altındaki ürünleri silmek istediğinize emin misiniz?`)) {
                              onDeleteCategory(cat.id);
                            }
                          }}
                          className="p-1.5 rounded-lg bg-[#1e1c26] text-[#c8c0b6] hover:text-red-400"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* ========================================================= */}
        {/* TAB 3: RESTORAN & MARKA ÖZELLEŞTİRME (MULTI-TENANCY)      */}
        {/* ========================================================= */}
        {activeTab === 'branding' && isSuperAdmin && (
          <div className="space-y-6">
            {/* 1-Click Regional Preset Themes (Urfa, Mardin, Diyarbakır, Antep, İstanbul) */}
            <div className="bg-[#14131b] p-6 rounded-2xl border border-[#252331] space-y-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Sparkles className="w-5 h-5 text-[#e5a962]" />
                  <div>
                    <h3 className="text-sm font-bold font-cinzel text-[#f5e6d3]">
                      1-Tıkla Şehir & Yöre Önayarı (Urfa, Mardin, Diyarbakır, Antep, İstanbul)
                    </h3>
                    <p className="text-xs text-[#8c847d]">
                      Sitenizi başka bir müşteriye/şehre uyarlamak için tek tıkla tüm görselleri, sloganları ve hikayeyi o yöreye dönüştürün.
                    </p>
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 pt-1">
                {regionalPresets.map((preset) => {
                  const isCurrent = settingsForm.name === preset.settings.name;
                  return (
                    <div
                      key={preset.id}
                      className={`relative rounded-xl overflow-hidden border p-3.5 transition flex flex-col justify-between space-y-3 bg-[#171622] ${
                        isCurrent
                          ? 'border-[#e5a962] ring-2 ring-[#e5a962]/30 shadow-lg'
                          : 'border-[#292637] hover:border-[#443f5b]'
                      }`}
                    >
                      <div className="flex items-start gap-3">
                        <div className="w-14 h-14 rounded-lg overflow-hidden shrink-0 border border-[#39354c]">
                          <img
                            src={preset.previewImage}
                            alt={preset.cityName}
                            className="w-full h-full object-cover"
                            referrerPolicy="no-referrer"
                          />
                        </div>
                        <div className="min-w-0">
                          <span className="text-[10px] px-2 py-0.5 rounded-full bg-[#e5a962]/20 text-[#f5c278] font-bold inline-block mb-1">
                            {preset.badge}
                          </span>
                          <h4 className="text-xs font-bold text-[#f5e6d3] truncate">
                            {preset.cityName}
                          </h4>
                          <p className="text-[11px] text-[#8c847d] line-clamp-2 leading-relaxed">
                            {preset.description}
                          </p>
                        </div>
                      </div>

                      <button
                        type="button"
                        onClick={() => {
                          setSettingsForm((prev) => ({
                            ...prev,
                            ...preset.settings,
                          }));
                          alert(`"${preset.cityName}" teması ve yöresel görselleri uygulandı. Değişiklikleri kalıcı yapmak için "Değişiklikleri Kaydet" butonuna tıklayınız.`);
                        }}
                        className={`w-full py-2 rounded-lg text-xs font-bold transition flex items-center justify-center gap-1.5 ${
                          isCurrent
                            ? 'bg-[#e5a962] text-[#0c0c0e]'
                            : 'bg-[#222030] hover:bg-[#2e2a40] text-[#f5e6d3] border border-[#37334a]'
                        }`}
                      >
                        {isCurrent ? (
                          <>
                            <CheckCircle2 className="w-3.5 h-3.5" />
                            <span>Mevcut Aktif Tema</span>
                          </>
                        ) : (
                          <>
                            <Sparkles className="w-3.5 h-3.5 text-[#e5a962]" />
                            <span>Bu Yöre Temasını Uygula</span>
                          </>
                        )}
                      </button>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Visual Media & Image Manager */}
            <div className="bg-[#14131b] p-6 rounded-2xl border border-[#252331] space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-sm font-bold font-cinzel text-[#f5e6d3]">
                    Site Görsel & Medya Yöneticisi
                  </h3>
                  <p className="text-xs text-[#8c847d]">
                    Logo, ana sayfa kapak görseli, hikaye görseli ve mekan fotoğraflarını yönetin.
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
                {/* Logo */}
                <div className="p-3.5 rounded-xl bg-[#1a1824] border border-[#2c293a] space-y-2.5">
                  <span className="text-xs font-semibold text-[#8c847d] uppercase block">
                    Restoran Logosu
                  </span>
                  <div className="h-28 rounded-lg overflow-hidden bg-[#111018] border border-[#332f45] flex items-center justify-center">
                    {settingsForm.logo ? (
                      <img
                        src={settingsForm.logo}
                        alt="Logo"
                        className="w-full h-full object-contain p-2"
                        referrerPolicy="no-referrer"
                      />
                    ) : (
                      <ImageIcon className="w-8 h-8 text-[#555]" />
                    )}
                  </div>
                  <button
                    type="button"
                    onClick={() =>
                      setImagePickerConfig({
                        isOpen: true,
                        title: 'Restoran Logosu Seç / Değiştir',
                        currentUrl: settingsForm.logo,
                        onSelect: (url) => setSettingsForm({ ...settingsForm, logo: url }),
                      })
                    }
                    className="w-full py-2 rounded-lg bg-[#242132] hover:bg-[#312d44] text-xs font-bold text-[#e5a962] border border-[#3d3854] flex items-center justify-center gap-1.5 transition"
                  >
                    <ImageIcon className="w-3.5 h-3.5" />
                    <span>Logo Değiştir</span>
                  </button>
                </div>

                {/* Hero Banner */}
                <div className="p-3.5 rounded-xl bg-[#1a1824] border border-[#2c293a] space-y-2.5">
                  <span className="text-xs font-semibold text-[#8c847d] uppercase block">
                    Ana Sayfa Kapak Görseli (Hero)
                  </span>
                  <div className="h-28 rounded-lg overflow-hidden bg-[#111018] border border-[#332f45]">
                    {settingsForm.heroImage ? (
                      <img
                        src={settingsForm.heroImage}
                        alt="Hero"
                        className="w-full h-full object-cover"
                        referrerPolicy="no-referrer"
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center">
                        <ImageIcon className="w-8 h-8 text-[#555]" />
                      </div>
                    )}
                  </div>
                  <button
                    type="button"
                    onClick={() =>
                      setImagePickerConfig({
                        isOpen: true,
                        title: 'Ana Sayfa Kapak Görseli Seç / Değiştir',
                        currentUrl: settingsForm.heroImage,
                        onSelect: (url) => setSettingsForm({ ...settingsForm, heroImage: url }),
                      })
                    }
                    className="w-full py-2 rounded-lg bg-[#242132] hover:bg-[#312d44] text-xs font-bold text-[#e5a962] border border-[#3d3854] flex items-center justify-center gap-1.5 transition"
                  >
                    <ImageIcon className="w-3.5 h-3.5" />
                    <span>Kapak Görselini Değiştir</span>
                  </button>
                </div>

                {/* Story Image */}
                <div className="p-3.5 rounded-xl bg-[#1a1824] border border-[#2c293a] space-y-2.5">
                  <span className="text-xs font-semibold text-[#8c847d] uppercase block">
                    Hikayemiz / Tarihçe Görseli
                  </span>
                  <div className="h-28 rounded-lg overflow-hidden bg-[#111018] border border-[#332f45]">
                    {settingsForm.storyImage ? (
                      <img
                        src={settingsForm.storyImage}
                        alt="Story"
                        className="w-full h-full object-cover"
                        referrerPolicy="no-referrer"
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center">
                        <ImageIcon className="w-8 h-8 text-[#555]" />
                      </div>
                    )}
                  </div>
                  <button
                    type="button"
                    onClick={() =>
                      setImagePickerConfig({
                        isOpen: true,
                        title: 'Hikaye & Tarihçe Görseli Seç / Değiştir',
                        currentUrl: settingsForm.storyImage,
                        onSelect: (url) => setSettingsForm({ ...settingsForm, storyImage: url }),
                      })
                    }
                    className="w-full py-2 rounded-lg bg-[#242132] hover:bg-[#312d44] text-xs font-bold text-[#e5a962] border border-[#3d3854] flex items-center justify-center gap-1.5 transition"
                  >
                    <ImageIcon className="w-3.5 h-3.5" />
                    <span>Hikaye Görselini Değiştir</span>
                  </button>
                </div>

                {/* Gallery Image 1 */}
                <div className="p-3.5 rounded-xl bg-[#1a1824] border border-[#2c293a] space-y-2.5">
                  <span className="text-xs font-semibold text-[#8c847d] uppercase block">
                    Tarihi Atmosfer Galeri Görseli 1
                  </span>
                  <div className="h-28 rounded-lg overflow-hidden bg-[#111018] border border-[#332f45]">
                    <img
                      src={
                        settingsForm.galleryImage1 ||
                        'https://images.unsplash.com/photo-1568084680786-a84f91d1153c?auto=format&fit=crop&w=600&q=80'
                      }
                      alt="Galeri 1"
                      className="w-full h-full object-cover"
                      referrerPolicy="no-referrer"
                    />
                  </div>
                  <button
                    type="button"
                    onClick={() =>
                      setImagePickerConfig({
                        isOpen: true,
                        title: 'Galeri Görseli 1 Seç / Değiştir',
                        currentUrl: settingsForm.galleryImage1 || '',
                        onSelect: (url) => setSettingsForm({ ...settingsForm, galleryImage1: url }),
                      })
                    }
                    className="w-full py-2 rounded-lg bg-[#242132] hover:bg-[#312d44] text-xs font-bold text-[#e5a962] border border-[#3d3854] flex items-center justify-center gap-1.5 transition"
                  >
                    <ImageIcon className="w-3.5 h-3.5" />
                    <span>Galeri 1 Değiştir</span>
                  </button>
                </div>

                {/* Gallery Image 2 */}
                <div className="p-3.5 rounded-xl bg-[#1a1824] border border-[#2c293a] space-y-2.5">
                  <span className="text-xs font-semibold text-[#8c847d] uppercase block">
                    Tarihi Atmosfer Galeri Görseli 2
                  </span>
                  <div className="h-28 rounded-lg overflow-hidden bg-[#111018] border border-[#332f45]">
                    <img
                      src={
                        settingsForm.galleryImage2 ||
                        'https://images.unsplash.com/photo-1576092768241-dec231879fc3?auto=format&fit=crop&w=600&q=80'
                      }
                      alt="Galeri 2"
                      className="w-full h-full object-cover"
                      referrerPolicy="no-referrer"
                    />
                  </div>
                  <button
                    type="button"
                    onClick={() =>
                      setImagePickerConfig({
                        isOpen: true,
                        title: 'Galeri Görseli 2 Seç / Değiştir',
                        currentUrl: settingsForm.galleryImage2 || '',
                        onSelect: (url) => setSettingsForm({ ...settingsForm, galleryImage2: url }),
                      })
                    }
                    className="w-full py-2 rounded-lg bg-[#242132] hover:bg-[#312d44] text-xs font-bold text-[#e5a962] border border-[#3d3854] flex items-center justify-center gap-1.5 transition"
                  >
                    <ImageIcon className="w-3.5 h-3.5" />
                    <span>Galeri 2 Değiştir</span>
                  </button>
                </div>
              </div>
            </div>

            {/* General Settings Form */}
            <div className="bg-[#14131b] p-6 rounded-2xl border border-[#252331] space-y-5">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-base font-bold font-cinzel text-[#f5e6d3]">
                    Restoran Metinleri & İletişim Bilgileri
                  </h3>
                  <p className="text-xs text-[#8c847d]">
                    Restoran adını, sloganlarını, adresini ve PIN kodunu güncelleyin.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={async () => {
                    await onUpdateSettings(settingsForm);
                    alert('Restoran bilgileri başarıyla kaydedildi!');
                  }}
                  className="flex items-center gap-1.5 px-5 py-2.5 rounded-xl bg-[#e5a962] hover:bg-[#d4944d] text-[#0c0c0e] font-bold text-xs shadow-md transition"
                >
                  <Save className="w-4 h-4" />
                  <span>Değişiklikleri Kaydet</span>
                </button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="text-xs font-semibold text-[#8c847d] uppercase block mb-1">
                    Restoran Adı
                  </label>
                  <input
                    type="text"
                    value={settingsForm.name}
                    onChange={(e) => setSettingsForm({ ...settingsForm, name: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-[#1d1b26] border border-[#2e2c3d] text-xs text-white focus:outline-none focus:border-[#e5a962]"
                  />
                </div>

                <div>
                  <label className="text-xs font-semibold text-[#8c847d] uppercase block mb-1">
                    Hoş Geldiniz Sloganı
                  </label>
                  <input
                    type="text"
                    value={settingsForm.slogan}
                    onChange={(e) => setSettingsForm({ ...settingsForm, slogan: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-[#1d1b26] border border-[#2e2c3d] text-xs text-white focus:outline-none focus:border-[#e5a962]"
                  />
                </div>

                <div className="sm:col-span-2">
                  <label className="text-xs font-semibold text-[#8c847d] uppercase block mb-1">
                    Atmosferik Alıntı / Karşılama Sözü
                  </label>
                  <textarea
                    rows={2}
                    value={settingsForm.quote}
                    onChange={(e) => setSettingsForm({ ...settingsForm, quote: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-[#1d1b26] border border-[#2e2c3d] text-xs text-white focus:outline-none focus:border-[#e5a962]"
                  />
                </div>

                <div>
                  <label className="text-xs font-semibold text-[#8c847d] uppercase block mb-1">
                    Telefon Numarası
                  </label>
                  <input
                    type="text"
                    value={settingsForm.phone}
                    onChange={(e) => setSettingsForm({ ...settingsForm, phone: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-[#1d1b26] border border-[#2e2c3d] text-xs text-white focus:outline-none focus:border-[#e5a962]"
                  />
                </div>

                <div>
                  <label className="text-xs font-semibold text-[#8c847d] uppercase block mb-1">
                    E-Posta Adresi
                  </label>
                  <input
                    type="email"
                    value={settingsForm.email}
                    onChange={(e) => setSettingsForm({ ...settingsForm, email: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-[#1d1b26] border border-[#2e2c3d] text-xs text-white focus:outline-none focus:border-[#e5a962]"
                  />
                </div>

                <div className="sm:col-span-2">
                  <label className="text-xs font-semibold text-[#8c847d] uppercase block mb-1">
                    Açık Adres
                  </label>
                  <input
                    type="text"
                    value={settingsForm.address}
                    onChange={(e) => setSettingsForm({ ...settingsForm, address: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-[#1d1b26] border border-[#2e2c3d] text-xs text-white focus:outline-none focus:border-[#e5a962]"
                  />
                </div>

                <div>
                  <label className="text-xs font-semibold text-[#8c847d] uppercase block mb-1">
                    Hafta İçi Çalışma Saatleri
                  </label>
                  <input
                    type="text"
                    value={settingsForm.hoursWeekday}
                    onChange={(e) => setSettingsForm({ ...settingsForm, hoursWeekday: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-[#1d1b26] border border-[#2e2c3d] text-xs text-white focus:outline-none focus:border-[#e5a962]"
                  />
                </div>

                <div>
                  <label className="text-xs font-semibold text-[#8c847d] uppercase block mb-1">
                    Yönetici Giriş PIN Kodu
                  </label>
                  <input
                    type="text"
                    value={settingsForm.adminPin}
                    onChange={(e) => setSettingsForm({ ...settingsForm, adminPin: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-[#1d1b26] border border-[#2e2c3d] text-xs text-white focus:outline-none focus:border-[#e5a962]"
                  />
                </div>

                <div className="sm:col-span-2">
                  <label className="text-xs font-semibold text-[#8c847d] uppercase block mb-1">
                    Tarihçe & Hikaye Metni
                  </label>
                  <textarea
                    rows={4}
                    value={settingsForm.storyText}
                    onChange={(e) => setSettingsForm({ ...settingsForm, storyText: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-[#1d1b26] border border-[#2e2c3d] text-xs text-white focus:outline-none focus:border-[#e5a962]"
                  />
                </div>
              </div>
            </div>
          </div>
        )}

        {/* ========================================================= */}
        {/* TAB 3b: HİKAYEMİZ & İLETİŞİM (kurum yöneticisi düzenler)   */}
        {/* ========================================================= */}
        {activeTab === 'story' && (
          <div className="space-y-6">
            <div className="bg-[#14131b] p-6 rounded-2xl border border-[#252331] space-y-5">
              <div className="flex items-center justify-between gap-3">
                <div>
                  <h3 className="text-base font-bold font-cinzel text-[#f5e6d3]">
                    Hikayemiz & İletişim Bilgileri
                  </h3>
                  <p className="text-xs text-[#8c847d]">
                    Restoran adı, slogan, adres, iletişim, çalışma saatleri ve tarihçe metnini düzenleyin.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={async () => {
                    await onUpdateSettings(settingsForm);
                    alert('Bilgiler başarıyla kaydedildi!');
                  }}
                  className="flex items-center gap-1.5 px-5 py-2.5 rounded-xl bg-[#e5a962] hover:bg-[#d4944d] text-[#0c0c0e] font-bold text-xs shadow-md transition shrink-0"
                >
                  <Save className="w-4 h-4" />
                  <span>Kaydet</span>
                </button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="text-xs font-semibold text-[#8c847d] uppercase block mb-1">Restoran Adı</label>
                  <input type="text" value={settingsForm.name} onChange={(e) => setSettingsForm({ ...settingsForm, name: e.target.value })} className="w-full px-3.5 py-2.5 rounded-xl bg-[#1d1b26] border border-[#2e2c3d] text-xs text-white focus:outline-none focus:border-[#e5a962]" />
                </div>
                <div>
                  <label className="text-xs font-semibold text-[#8c847d] uppercase block mb-1">Hoş Geldiniz Sloganı</label>
                  <input type="text" value={settingsForm.slogan} onChange={(e) => setSettingsForm({ ...settingsForm, slogan: e.target.value })} className="w-full px-3.5 py-2.5 rounded-xl bg-[#1d1b26] border border-[#2e2c3d] text-xs text-white focus:outline-none focus:border-[#e5a962]" />
                  <SuggestChips label="Öneriler (tıkla → otomatik doldur)" items={SLOGAN_SUGGESTIONS} current={settingsForm.slogan} onPick={(v) => setSettingsForm({ ...settingsForm, slogan: v })} />
                </div>
                <div className="sm:col-span-2">
                  <label className="text-xs font-semibold text-[#8c847d] uppercase block mb-1">Atmosferik Alıntı / Karşılama Sözü</label>
                  <textarea rows={2} value={settingsForm.quote} onChange={(e) => setSettingsForm({ ...settingsForm, quote: e.target.value })} className="w-full px-3.5 py-2.5 rounded-xl bg-[#1d1b26] border border-[#2e2c3d] text-xs text-white focus:outline-none focus:border-[#e5a962]" />
                  <SuggestChips label="Öneriler (tıkla → otomatik doldur)" items={QUOTE_SUGGESTIONS} current={settingsForm.quote} onPick={(v) => setSettingsForm({ ...settingsForm, quote: v })} />
                </div>
                <div>
                  <label className="text-xs font-semibold text-[#8c847d] uppercase block mb-1">Telefon Numarası</label>
                  <input type="text" value={settingsForm.phone} onChange={(e) => setSettingsForm({ ...settingsForm, phone: e.target.value })} className="w-full px-3.5 py-2.5 rounded-xl bg-[#1d1b26] border border-[#2e2c3d] text-xs text-white focus:outline-none focus:border-[#e5a962]" />
                </div>
                <div>
                  <label className="text-xs font-semibold text-[#8c847d] uppercase block mb-1">E-Posta Adresi</label>
                  <input type="email" value={settingsForm.email} onChange={(e) => setSettingsForm({ ...settingsForm, email: e.target.value })} className="w-full px-3.5 py-2.5 rounded-xl bg-[#1d1b26] border border-[#2e2c3d] text-xs text-white focus:outline-none focus:border-[#e5a962]" />
                </div>
                <div className="sm:col-span-2">
                  <label className="text-xs font-semibold text-[#8c847d] uppercase block mb-1">Açık Adres</label>
                  <input type="text" value={settingsForm.address} onChange={(e) => setSettingsForm({ ...settingsForm, address: e.target.value })} className="w-full px-3.5 py-2.5 rounded-xl bg-[#1d1b26] border border-[#2e2c3d] text-xs text-white focus:outline-none focus:border-[#e5a962]" />
                </div>
                <div>
                  <label className="text-xs font-semibold text-[#8c847d] uppercase block mb-1">Hafta İçi Çalışma Saatleri</label>
                  <input type="text" value={settingsForm.hoursWeekday} onChange={(e) => setSettingsForm({ ...settingsForm, hoursWeekday: e.target.value })} className="w-full px-3.5 py-2.5 rounded-xl bg-[#1d1b26] border border-[#2e2c3d] text-xs text-white focus:outline-none focus:border-[#e5a962]" />
                  <SuggestChips label="Öneriler" items={HOURS_SUGGESTIONS} current={settingsForm.hoursWeekday} onPick={(v) => setSettingsForm({ ...settingsForm, hoursWeekday: v })} />
                </div>
                <div>
                  <label className="text-xs font-semibold text-[#8c847d] uppercase block mb-1">Hafta Sonu Çalışma Saatleri</label>
                  <input type="text" value={settingsForm.hoursWeekend} onChange={(e) => setSettingsForm({ ...settingsForm, hoursWeekend: e.target.value })} className="w-full px-3.5 py-2.5 rounded-xl bg-[#1d1b26] border border-[#2e2c3d] text-xs text-white focus:outline-none focus:border-[#e5a962]" />
                  <SuggestChips label="Öneriler" items={HOURS_SUGGESTIONS} current={settingsForm.hoursWeekend} onPick={(v) => setSettingsForm({ ...settingsForm, hoursWeekend: v })} />
                </div>
                <div>
                  <label className="text-xs font-semibold text-[#8c847d] uppercase block mb-1">Instagram Adresi</label>
                  <input type="text" value={settingsForm.instagramUrl} onChange={(e) => setSettingsForm({ ...settingsForm, instagramUrl: e.target.value })} className="w-full px-3.5 py-2.5 rounded-xl bg-[#1d1b26] border border-[#2e2c3d] text-xs text-white focus:outline-none focus:border-[#e5a962]" />
                </div>
                <div>
                  <label className="text-xs font-semibold text-[#8c847d] uppercase block mb-1">Yönetici Giriş PIN Kodu</label>
                  <input type="text" value={settingsForm.adminPin} onChange={(e) => setSettingsForm({ ...settingsForm, adminPin: e.target.value })} className="w-full px-3.5 py-2.5 rounded-xl bg-[#1d1b26] border border-[#2e2c3d] text-xs text-white focus:outline-none focus:border-[#e5a962]" />
                </div>
                <div className="sm:col-span-2">
                  <label className="text-xs font-semibold text-[#8c847d] uppercase block mb-1">Tarihçe & Hikaye Metni</label>
                  <textarea rows={5} value={settingsForm.storyText} onChange={(e) => setSettingsForm({ ...settingsForm, storyText: e.target.value })} className="w-full px-3.5 py-2.5 rounded-xl bg-[#1d1b26] border border-[#2e2c3d] text-xs text-white focus:outline-none focus:border-[#e5a962]" />
                </div>
              </div>
            </div>

            {/* Ana sayfa görselleri (içerik) */}
            <div className="bg-[#14131b] p-6 rounded-2xl border border-[#252331] space-y-4">
              <div className="flex items-center justify-between gap-3">
                <div>
                  <h3 className="text-sm font-bold font-cinzel text-[#f5e6d3]">Ana Sayfa Görselleri</h3>
                  <p className="text-xs text-[#8c847d]">
                    Ana sayfadaki kayan vitrin görsellerini ve hikaye görselini değiştirin. Seçimden sonra Kaydet'e basın.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={async () => {
                    await onUpdateSettings(settingsForm);
                    alert('Görseller başarıyla kaydedildi!');
                  }}
                  className="flex items-center gap-1.5 px-5 py-2.5 rounded-xl bg-[#e5a962] hover:bg-[#d4944d] text-[#0c0c0e] font-bold text-xs shadow-md transition shrink-0"
                >
                  <Save className="w-4 h-4" />
                  <span>Kaydet</span>
                </button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {[
                  {
                    key: 'logo',
                    label: 'Restoran Logosu',
                    pickerTitle: 'Restoran Logosu Seç / Değiştir',
                    value: settingsForm.logo,
                    contain: true,
                    onPick: (url: string) => setSettingsForm({ ...settingsForm, logo: url }),
                  },
                  {
                    key: 'heroImage',
                    label: 'Ana Sayfa Kapak Görseli (1. Kare)',
                    pickerTitle: 'Ana Sayfa Kapak Görseli Seç / Değiştir',
                    value: settingsForm.heroImage,
                    contain: false,
                    onPick: (url: string) => setSettingsForm({ ...settingsForm, heroImage: url }),
                  },
                  {
                    key: 'galleryImage1',
                    label: 'Kayan Görsel 2',
                    pickerTitle: 'Kayan Görsel 2 Seç / Değiştir',
                    value: settingsForm.galleryImage1 || '',
                    contain: false,
                    onPick: (url: string) => setSettingsForm({ ...settingsForm, galleryImage1: url }),
                  },
                  {
                    key: 'galleryImage2',
                    label: 'Kayan Görsel 3',
                    pickerTitle: 'Kayan Görsel 3 Seç / Değiştir',
                    value: settingsForm.galleryImage2 || '',
                    contain: false,
                    onPick: (url: string) => setSettingsForm({ ...settingsForm, galleryImage2: url }),
                  },
                  {
                    key: 'storyImage',
                    label: 'Hikayemiz / Tarihçe Görseli',
                    pickerTitle: 'Hikaye & Tarihçe Görseli Seç / Değiştir',
                    value: settingsForm.storyImage,
                    contain: false,
                    onPick: (url: string) => setSettingsForm({ ...settingsForm, storyImage: url }),
                  },
                ].map((item) => (
                  <div key={item.key} className="p-3.5 rounded-xl bg-[#1a1824] border border-[#2c293a] space-y-2.5">
                    <span className="text-xs font-semibold text-[#8c847d] uppercase block">{item.label}</span>
                    <div className="h-28 rounded-lg overflow-hidden bg-[#111018] border border-[#332f45] flex items-center justify-center">
                      {item.value ? (
                        <img
                          src={item.value}
                          alt={item.label}
                          className={`w-full h-full ${item.contain ? 'object-contain p-2' : 'object-cover'}`}
                          referrerPolicy="no-referrer"
                        />
                      ) : (
                        <ImageIcon className="w-8 h-8 text-[#555]" />
                      )}
                    </div>
                    <button
                      type="button"
                      onClick={() =>
                        setImagePickerConfig({
                          isOpen: true,
                          title: item.pickerTitle,
                          currentUrl: item.value,
                          onSelect: item.onPick,
                        })
                      }
                      className="w-full py-2 rounded-lg bg-[#242132] hover:bg-[#312d44] text-xs font-bold text-[#e5a962] border border-[#3d3854] flex items-center justify-center gap-1.5 transition"
                    >
                      <ImageIcon className="w-3.5 h-3.5" />
                      <span>Görsel Seç / Değiştir</span>
                    </button>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* ========================================================= */}
        {/* TAB 3c: LİSANSIM (süre + uzatma talebi)                    */}
        {/* ========================================================= */}
        {activeTab === 'license' && (
          <div className="space-y-6">
            <div className="bg-[#14131b] p-6 rounded-2xl border border-[#252331] space-y-4">
              <div className="flex items-center gap-3">
                <div className={`p-3 rounded-xl border ${license?.suspended || license?.expired ? 'bg-red-950/60 border-red-700/50 text-red-400' : license?.level === 'warn' ? 'bg-amber-950/60 border-amber-700/50 text-amber-300' : 'bg-green-950/60 border-green-700/50 text-green-400'}`}>
                  <CreditCard className="w-6 h-6" />
                </div>
                <div>
                  <h3 className="text-base font-bold font-cinzel text-[#f5e6d3]">Lisans Bilgileri</h3>
                  <p className="text-xs text-[#8c847d]">
                    {license?.hasInstitution ? (license.suspended ? 'Kurum hesabı askıya alınmış' : license.expired ? 'Lisans süreniz doldu' : 'Lisansınız aktif') : 'Lisans kaydı bulunamadı'}
                  </p>
                </div>
              </div>

              {license?.hasInstitution && (
                <>
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                    <div className="p-3 rounded-xl bg-[#1b1924] border border-[#2c293a]">
                      <span className="text-[10px] text-[#8c847d] uppercase font-semibold">Paket</span>
                      <p className="text-xs font-bold text-[#e5a962]">{license.packageName || '-'}</p>
                    </div>
                    <div className="p-3 rounded-xl bg-[#1b1924] border border-[#2c293a]">
                      <span className="text-[10px] text-[#8c847d] uppercase font-semibold">Başlangıç</span>
                      <p className="text-xs font-bold text-[#e5a962]">{license.license?.start_date || '-'}</p>
                    </div>
                    <div className="p-3 rounded-xl bg-[#1b1924] border border-[#2c293a]">
                      <span className="text-[10px] text-[#8c847d] uppercase font-semibold">Bitiş</span>
                      <p className="text-xs font-bold text-[#e5a962]">{license.license?.end_date || '-'}</p>
                    </div>
                    <div className="p-3 rounded-xl bg-[#1b1924] border border-[#2c293a]">
                      <span className="text-[10px] text-[#8c847d] uppercase font-semibold">Kalan Gün</span>
                      <p className={`text-xs font-bold ${typeof license.daysLeft === 'number' && license.daysLeft < 0 ? 'text-red-400' : license.level === 'warn' ? 'text-amber-300' : 'text-green-400'}`}>
                        {typeof license.daysLeft === 'number' ? (license.daysLeft < 0 ? `${Math.abs(license.daysLeft)} gün önce doldu` : `${license.daysLeft} gün`) : '-'}
                      </p>
                    </div>
                    <div className="p-3 rounded-xl bg-[#1b1924] border border-[#2c293a]">
                      <span className="text-[10px] text-[#8c847d] uppercase font-semibold">Maks. Ürün</span>
                      <p className="text-xs font-bold text-[#e5a962]">{license.maxItems == null ? 'Sınırsız' : license.maxItems}</p>
                    </div>
                    <div className="p-3 rounded-xl bg-[#1b1924] border border-[#2c293a]">
                      <span className="text-[10px] text-[#8c847d] uppercase font-semibold">Maks. Kategori</span>
                      <p className="text-xs font-bold text-[#e5a962]">{license.maxCategories == null ? 'Sınırsız' : license.maxCategories}</p>
                    </div>
                    <div className="p-3 rounded-xl bg-[#1b1924] border border-[#2c293a]">
                      <span className="text-[10px] text-[#8c847d] uppercase font-semibold">Kurum Kodu</span>
                      <p className="text-xs font-bold text-[#e5a962]">{license.institution?.code || '-'}</p>
                    </div>
                    <div className="p-3 rounded-xl bg-[#1b1924] border border-[#2c293a]">
                      <span className="text-[10px] text-[#8c847d] uppercase font-semibold">Durum</span>
                      <p className="text-xs font-bold">
                        {license.suspended ? <span className="text-red-400">Askıda</span> : license.expired ? <span className="text-red-400">Süresi Doldu</span> : license.level === 'warn' ? <span className="text-amber-300">Yakında Bitecek</span> : <span className="text-green-400">Aktif</span>}
                      </p>
                    </div>
                  </div>

                  {license.level === 'warn' && !license.expired && (
                    <div className="p-3 rounded-xl bg-amber-500/10 border border-amber-500/40 text-amber-200 text-xs">
                      Lisans sürenizin dolmasına {license.daysLeft} gün kaldı. Kesintisiz kullanım için uzatma talebi gönderebilirsiniz.
                    </div>
                  )}
                </>
              )}
            </div>

            {/* Uzatma talebi */}
            <div className="bg-[#14131b] p-6 rounded-2xl border border-[#252331] space-y-4">
              <div>
                <h3 className="text-sm font-bold font-cinzel text-[#f5e6d3]">Lisans Uzatma Talebi Gönder</h3>
                <p className="text-xs text-[#8c847d]">
                  Talebiniz WhatsApp üzerinden yöneticiye iletilir. Dilerseniz aynı talebi panel içi kayıt olarak da bırakabilirsiniz.
                </p>
              </div>
              <textarea
                rows={3}
                value={licenseRequestMsg}
                onChange={(e) => setLicenseRequestMsg(e.target.value)}
                placeholder="Örn. 3 aylık pakete geçmek istiyorum. Kalan süre: ..."
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#1d1b26] border border-[#2e2c3d] text-xs text-white focus:outline-none focus:border-[#e5a962]"
              />
              <div className="flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  onClick={() => {
                    const base = (whatsapp?.message || 'Merhaba, lisansımı uzatmak / yükseltmek istiyorum.').trim();
                    const details = [
                      base,
                      '',
                      `Kurum: ${settings.name || license?.institution?.name || '-'}`,
                      `Kurum Kodu: ${license?.institution?.code || '-'}`,
                      `Kayıtlı E-posta: ${license?.institution?.email || '-'}`,
                      `Paket: ${license?.packageName || '-'}`,
                      `Kalan Gün: ${typeof license?.daysLeft === 'number' ? license.daysLeft : '-'}`,
                    ];
                    if (licenseRequestMsg.trim()) details.push('', `Not: ${licenseRequestMsg.trim()}`);
                    const text = encodeURIComponent(details.join('\n'));
                    const number = (whatsapp?.number || '').replace(/[^\d]/g, '');
                    if (!number) {
                      alert('WhatsApp numarası yönetici tarafından henüz tanımlanmamış. Lütfen info@polimersoft.com üzerinden iletişime geçin.');
                      return;
                    }
                    window.open(`https://wa.me/${number}?text=${text}`, '_blank', 'noopener');
                  }}
                  className="flex items-center gap-1.5 px-5 py-2.5 rounded-xl bg-[#25D366] hover:bg-[#1ebe5b] text-[#05321a] font-bold text-xs shadow-md transition"
                >
                  <WhatsAppIcon className="w-4 h-4" />
                  <span>WhatsApp ile Gönder</span>
                </button>
                <button
                  type="button"
                  onClick={sendLicenseRequest}
                  disabled={licenseRequestBusy}
                  className="flex items-center gap-1.5 px-5 py-2.5 rounded-xl bg-[#242132] hover:bg-[#312d44] border border-[#3d3854] disabled:opacity-60 text-[#e5a962] font-bold text-xs transition"
                >
                  <Mail className="w-4 h-4" />
                  <span>{licenseRequestBusy ? 'Gönderiliyor...' : 'Panel Kaydı Olarak Gönder'}</span>
                </button>
                {licenseRequestDone && <span className="text-xs text-green-400 font-semibold">Talebiniz kaydedildi ✓</span>}
              </div>
              {whatsapp && !whatsapp.enabled && (
                <p className="text-[11px] text-amber-300/90">
                  WhatsApp hattı henüz yönetici tarafından tanımlanmadı. E-posta: <a href="mailto:info@polimersoft.com" className="underline">info@polimersoft.com</a>
                </p>
              )}

              {licenseRequests.length > 0 && (
                <div className="pt-2 space-y-2">
                  <span className="text-[10px] uppercase tracking-wider text-[#8c847d] font-bold">Geçmiş Talepler</span>
                  <div className="space-y-2 max-h-56 overflow-y-auto">
                    {licenseRequests.map((r) => (
                      <div key={r.id} className="p-3 rounded-xl bg-[#1b1924] border border-[#2c293a] text-xs flex items-start justify-between gap-3">
                        <div className="min-w-0">
                          <p className="text-[#c8c0b6] break-words">{r.message || '(Mesaj yok)'}</p>
                          <span className="text-[10px] text-[#8c847d]">{String(r.created_at || '').slice(0, 16)}</span>
                        </div>
                        <span className={`shrink-0 px-2 py-0.5 rounded-full text-[10px] font-bold border ${r.status === 'resolved' ? 'bg-green-950/60 border-green-700/50 text-green-400' : 'bg-amber-950/60 border-amber-700/50 text-amber-300'}`}>
                          {r.status === 'resolved' ? 'Tamamlandı' : 'Bekliyor'}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        )}

        {/* ========================================================= */}
        {/* TAB 4: MASA & QR KOD ÜRETİCİ (YAZDIRMA VE İNDİRME)         */}
        {/* ========================================================= */}
        {activeTab === 'qr' && (
          <div className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* QR Preview Card */}
              <div className="bg-[#14131b] p-6 rounded-2xl border border-[#252331] text-center space-y-4 flex flex-col items-center justify-center">
                <h3 className="text-base font-bold font-cinzel text-[#f5e6d3]">
                  {selectedQrTable === 'all'
                    ? `${settings.name} Ana Menü QR Kodu`
                    : `${settings.name} - Masa ${selectedQrTable} QR Kodu`}
                </h3>
                <p className="text-xs text-[#8c847d]">
                  Müşteriler bu QR kodu telefon kamerasıyla okuttuğunda doğrudan dijital menüye ulaşır.
                </p>

                {qrCodeDataUrl ? (
                  <div className="p-4 rounded-2xl bg-white border-4 border-[#e5a962] shadow-xl inline-block">
                    <img
                      src={qrCodeDataUrl}
                      alt="QR Kod"
                      className="w-56 h-56 object-contain"
                    />
                    <div className="mt-2 text-center text-[#0c0c0e] font-cinzel font-bold text-xs">
                      {settings.name} • {selectedQrTable === 'all' ? 'QR MENÜ' : `MASA ${selectedQrTable}`}
                    </div>
                  </div>
                ) : (
                  <div className="w-56 h-56 flex items-center justify-center text-xs text-[#8c847d]">
                    QR Kod oluşturuluyor...
                  </div>
                )}

                <div className="flex gap-2 pt-2">
                  <a
                    href={qrCodeDataUrl}
                    download={`QR_Menu_${settings.name}_Masa_${selectedQrTable}.png`}
                    className="flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#e5a962] hover:bg-[#d4944d] text-[#0c0c0e] font-bold text-xs shadow-md"
                  >
                    <Download className="w-4 h-4" />
                    <span>PNG İndir</span>
                  </a>
                  <button
                    onClick={() => window.print()}
                    className="flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#1f1d2a] hover:bg-[#2c293a] text-white text-xs font-semibold"
                  >
                    <Printer className="w-4 h-4" />
                    <span>Yazdır</span>
                  </button>
                </div>
              </div>

              {/* Table Management & Selection */}
              <div className="bg-[#14131b] p-6 rounded-2xl border border-[#252331] space-y-4">
                <div className="flex items-center justify-between">
                  <h3 className="text-sm font-bold text-[#f5e6d3]">Masa Listesi & QR Seçimi</h3>
                  <button
                    onClick={() => {
                      const nextNum = tables.length + 1;
                      onAddTable({
                        id: String(Date.now()),
                        number: nextNum,
                        name: `Masa ${nextNum}`,
                      });
                    }}
                    className="flex items-center gap-1 px-3 py-1.5 rounded-lg bg-[#1f1d2a] hover:bg-[#2c293a] text-[#e5a962] text-xs font-semibold"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>Yeni Masa Ekle</span>
                  </button>
                </div>

                <div className="space-y-2 max-h-72 overflow-y-auto pr-1">
                  <button
                    onClick={() => setSelectedQrTable('all')}
                    className={`w-full p-3 rounded-xl text-left text-xs font-bold transition flex items-center justify-between ${
                      selectedQrTable === 'all'
                        ? 'bg-[#e5a962] text-[#0c0c0e]'
                        : 'bg-[#1b1924] hover:bg-[#242230] text-[#c8c0b6]'
                    }`}
                  >
                    <span>Genel Ana Menü (Masa Numarasız)</span>
                    <QrCode className="w-4 h-4" />
                  </button>

                  {tables.map((t) => {
                    const isSel = selectedQrTable === String(t.number);
                    return (
                      <div
                        key={t.id}
                        onClick={() => setSelectedQrTable(String(t.number))}
                        className={`p-3 rounded-xl text-xs font-bold transition flex items-center justify-between cursor-pointer ${
                          isSel
                            ? 'bg-[#e5a962] text-[#0c0c0e]'
                            : 'bg-[#1b1924] hover:bg-[#242230] text-[#c8c0b6]'
                        }`}
                      >
                        <div className="flex items-center gap-2">
                          <QrCode className="w-4 h-4 opacity-75" />
                          <span>{t.name}</span>
                        </div>
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            if (confirm(`${t.name} masasını silmek istiyor musunuz?`)) {
                              onDeleteTable(t.id);
                            }
                          }}
                          className="p-1 rounded text-red-400 hover:text-red-200"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* ========================================================= */}
        {/* TAB 5: MSSQL VERİTABANI & DOKPLOY CANLI DURUM               */}
        {/* ========================================================= */}
        {activeTab === 'mssql' && (
          <div className="space-y-6">
            {/* Connection Status Card */}
            <div className="bg-[#14131b] p-6 rounded-2xl border border-[#252331] space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  <div
                    className={`p-3 rounded-xl border ${
                      dbStatus?.connected
                        ? 'bg-green-950/60 border-green-700/50 text-green-400'
                        : 'bg-amber-950/60 border-amber-700/50 text-amber-400'
                    }`}
                  >
                    <Server className="w-6 h-6" />
                  </div>
                  <div>
                    <h3 className="text-base font-bold font-cinzel text-[#f5e6d3]">
                      SQLite Veritabanı Durumu
                    </h3>
                    <p className="text-xs text-[#8c847d]">
                      {dbStatus?.connected
                        ? `SQLite veritabanına bağlı (${dbStatus.latencyMs} ms)`
                        : 'SQLite veritabanı başlatılıyor...'}
                    </p>
                  </div>
                </div>

                <div className="flex gap-2">
                  <button
                    onClick={handleReconnectMssql}
                    className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#1e1c28] hover:bg-[#2b2838] text-xs font-semibold text-[#f5e6d3]"
                  >
                    <RefreshCw className="w-3.5 h-3.5" />
                    <span>Bağlantıyı Yeniden Dene</span>
                  </button>
                  <button
                    disabled={isMigrating}
                    onClick={handleMigrateMssql}
                    className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#e5a962] hover:bg-[#d4944d] text-[#0c0c0e] font-bold text-xs shadow-md"
                  >
                    <Database className="w-3.5 h-3.5" />
                    <span>{isMigrating ? 'Tablolar Oluşturuluyor...' : 'SQLite Tablolarını Oluştur & Eşitle'}</span>
                  </button>
                </div>
              </div>

              {migrationResult && (
                <div className="p-4 rounded-xl bg-[#192b1d] border border-green-500/40 text-xs text-green-300">
                  {migrationResult}
                </div>
              )}

              {/* Connection Specs */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-2">
                <div className="p-3 rounded-xl bg-[#1b1924] border border-[#2c293a]">
                  <span className="text-[10px] text-[#8c847d] uppercase font-semibold">Sürücü</span>
                  <p className="text-xs font-mono font-bold text-[#e5a962]">{dbStatus?.type || 'sqlite'}</p>
                </div>
                <div className="p-3 rounded-xl bg-[#1b1924] border border-[#2c293a]">
                  <span className="text-[10px] text-[#8c847d] uppercase font-semibold">Veritabanı</span>
                  <p className="text-xs font-mono font-bold text-[#e5a962] break-all">{dbStatus?.database || 'menuqr.db'}</p>
                </div>
                <div className="p-3 rounded-xl bg-[#1b1924] border border-[#2c293a]">
                  <span className="text-[10px] text-[#8c847d] uppercase font-semibold">Kategori</span>
                  <p className="text-xs font-mono font-bold text-[#e5a962]">{dbStatus?.totalCategories ?? 0}</p>
                </div>
                <div className="p-3 rounded-xl bg-[#1b1924] border border-[#2c293a]">
                  <span className="text-[10px] text-[#8c847d] uppercase font-semibold">Ürün</span>
                  <p className="text-xs font-mono font-bold text-[#e5a962]">{dbStatus?.totalItems ?? 0}</p>
                </div>
              </div>
            </div>

            {/* Dokploy Setup Guide & Raw SQL */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Dokploy Deployment Notes */}
              <div className="bg-[#14131b] p-6 rounded-2xl border border-[#252331] space-y-4">
                <div className="flex items-center justify-between">
                  <h4 className="text-sm font-bold font-cinzel text-[#f5e6d3]">
                    Dokploy & Dockerfile Dağıtım Rehberi
                  </h4>
                  <span className="text-[10px] px-2 py-0.5 rounded bg-blue-950/60 border border-blue-700/50 text-blue-300 font-bold">
                    Dockerfile Hazır
                  </span>
                </div>
                <p className="text-xs text-[#8c847d] leading-relaxed">
                  Dokploy panelinizde <strong>"Application Type: Dockerfile"</strong> seçin. Proje kök dizinindeki <code>Dockerfile</code> otomatik olarak algılanıp derlenecektir.
                </p>

                <div className="space-y-2">
                  <span className="text-[10px] text-[#8c847d] uppercase font-bold">Dokploy Ortam Değişkenleri (.env)</span>
                  <div className="p-3.5 rounded-xl bg-[#0e0d13] border border-[#22202c] font-mono text-[11px] text-[#e5a962] space-y-1">
                    <p>NODE_ENV=production</p>
                    <p>PORT=3000</p>
                    <p>DB_PATH=/app/data/menuqr.db</p>
                    <p>ADMIN_PIN=KendiSifreniz</p>
                    <p>APP_URL=https://menu.polimersoft.com</p>
                  </div>
                </div>

                <div className="space-y-1 pt-1">
                  <span className="text-[10px] text-[#8c847d] uppercase font-bold">Manuel Docker Çalıştırma Komutu:</span>
                  <div className="p-2.5 rounded-xl bg-[#0e0d13] border border-[#22202c] font-mono text-[10px] text-[#34d399] break-all">
                    docker build -t qr-menu . && docker run -d -p 3000:3000 --name qr-menu qr-menu
                  </div>
                </div>
              </div>

              {/* Raw SQL DDL */}
              <div className="bg-[#14131b] p-6 rounded-2xl border border-[#252331] space-y-4 flex flex-col justify-between">
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <h4 className="text-sm font-bold font-cinzel text-[#f5e6d3]">
                      SQLite DDL Tablo Şeması
                    </h4>
                    <button
                      onClick={() => {
                        navigator.clipboard.writeText(rawSql);
                        setSqlCopied(true);
                        setTimeout(() => setSqlCopied(false), 2000);
                      }}
                      className="flex items-center gap-1 text-xs text-[#e5a962] hover:underline"
                    >
                      {sqlCopied ? <Check className="w-3 h-3 text-green-400" /> : <Copy className="w-3 h-3" />}
                      <span>{sqlCopied ? 'Kopyalandı' : 'SQL Kopyala'}</span>
                    </button>
                  </div>
                  <p className="text-xs text-[#8c847d]">
                    Uygulama açılışında otomatik oluşturulan SQLite tablo şeması.
                  </p>
                </div>

                <div className="max-h-48 overflow-y-auto p-3 rounded-xl bg-[#0e0d13] border border-[#22202c] font-mono text-[10px] text-[#a8a098]">
                  <pre>{rawSql || 'SQL Script yükleniyor...'}</pre>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* ========================================================= */}
        {/* TAB 6: GARSON & HESAP ÇAĞRILARI (LIVE ORDERS & CALLS)      */}
        {/* ========================================================= */}
        {activeTab === 'calls' && (canWaiter ? (
          <div className="space-y-4">
            <div className="flex items-center justify-between bg-[#14131b] p-4 rounded-2xl border border-[#252331]">
              <div>
                <h3 className="text-sm font-bold text-[#f5e6d3]">Masa Çağrı Bildirimleri</h3>
                <p className="text-xs text-[#8c847d]">
                  Müşterilerden gelen canlı garson çağırma ve hesap talepleri
                </p>
              </div>
              <span className="text-xs px-3 py-1 rounded-full bg-[#1e1c27] text-[#e5a962] border border-[#e5a962]/30 font-bold">
                {waiterCalls.filter((c) => c.status === 'pending').length} Bekleyen Çağrı
              </span>
            </div>

            {waiterCalls.length === 0 ? (
              <div className="p-12 text-center bg-[#14131b] rounded-2xl border border-[#252331] text-xs text-[#8c847d]">
                Henüz aktif bir garson veya hesap çağrısı bulunmuyor.
              </div>
            ) : (
              <div className="space-y-2.5">
                {waiterCalls.map((call) => {
                  const isPending = call.status === 'pending';
                  return (
                    <div
                      key={call.id}
                      className={`p-4 rounded-2xl border flex items-center justify-between transition ${
                        isPending
                          ? 'bg-[#1b1924] border-[#e5a962]/60 shadow-lg'
                          : 'bg-[#14131b] border-[#22202c] opacity-60'
                      }`}
                    >
                      <div className="flex items-center gap-3">
                        <div
                          className={`p-2.5 rounded-xl ${
                            call.type === 'waiter'
                              ? 'bg-amber-950/60 text-[#e5a962]'
                              : 'bg-emerald-950/60 text-emerald-400'
                          }`}
                        >
                          <Bell className="w-5 h-5" />
                        </div>
                        <div>
                          <h4 className="text-sm font-bold text-[#f5e6d3]">
                            {call.tableNumber.includes('Masa') ? call.tableNumber : `Masa ${call.tableNumber}`}
                          </h4>
                          <p className="text-xs text-[#8c847d]">
                            {call.type === 'waiter' ? 'Garson Çağrısı' : 'Hesap İsteği'} • Saat: {call.timestamp}
                          </p>
                        </div>
                      </div>

                      {isPending ? (
                        <button
                          onClick={() => onCompleteWaiterCall(call.id)}
                          className="px-4 py-2 rounded-xl bg-green-600 hover:bg-green-500 text-white text-xs font-bold shadow transition"
                        >
                          Tamamlandı Olarak İşaretle
                        </button>
                      ) : (
                        <span className="text-xs text-green-400 font-semibold flex items-center gap-1">
                          <Check className="w-4 h-4" /> Tamamlandı
                        </span>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        ) : (
          <LockedPanel title="Garson & Hesap Çağrısı" feature="Garson & Hesap Çağrısı" packageName={licenseInfo?.packageName} waNumber={whatsapp?.number} />
        ))}

        {activeTab === 'account' && (
          <div className="space-y-4 max-w-2xl">
            {accMsg && (
              <div className={`rounded-xl border px-4 py-3 text-sm font-medium ${accMsg.type === 'ok' ? 'border-emerald-500/40 bg-emerald-500/10 text-emerald-300' : 'border-red-500/40 bg-red-500/10 text-red-300'}`}>
                {accMsg.text}
              </div>
            )}

            {/* Kullanıcı adı */}
            <form onSubmit={handleChangeUsername} className="rounded-2xl bg-[#14131b] border border-[#252331] p-5 space-y-3">
              <div className="flex items-center gap-2">
                <User className="w-4 h-4 text-[#e5a962]" />
                <h3 className="text-sm font-bold text-[#f5e6d3]">Kullanıcı Adı</h3>
              </div>
              <div className="flex flex-col sm:flex-row gap-2 sm:items-end">
                <div className="flex-1">
                  <label className="text-[11px] font-semibold text-[#9a938c] uppercase tracking-wider block mb-1">Yeni kullanıcı adı</label>
                  <input
                    value={newUsername}
                    onChange={(e) => setNewUsername(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-[#0e0d13] border border-[#2e2c3d] text-sm text-white focus:outline-none focus:border-[#e5a962]"
                    placeholder="ör. polimersoft_admin"
                    autoComplete="username"
                  />
                </div>
                <button type="submit" disabled={accBusy || !newUsername || newUsername === sec?.username}
                  className="px-4 py-2.5 rounded-xl bg-[#e5a962] hover:bg-[#d4944d] disabled:opacity-50 disabled:cursor-not-allowed text-[#0c0c0e] text-sm font-bold transition">
                  Güncelle
                </button>
              </div>
              <p className="text-[11px] text-[#6f6862]">En az 4 karakter; harf, rakam, nokta, tire ve alt çizgi kullanabilirsiniz.</p>
            </form>

            {/* Şifre */}
            <form onSubmit={handleChangePassword} className="rounded-2xl bg-[#14131b] border border-[#252331] p-5 space-y-3">
              <div className="flex items-center gap-2">
                <KeyRound className="w-4 h-4 text-[#e5a962]" />
                <h3 className="text-sm font-bold text-[#f5e6d3]">Şifre Değiştir</h3>
              </div>
              <div>
                <label className="text-[11px] font-semibold text-[#9a938c] uppercase tracking-wider block mb-1">Mevcut şifre</label>
                <input type="password" value={curPass} onChange={(e) => setCurPass(e.target.value)} autoComplete="current-password"
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#0e0d13] border border-[#2e2c3d] text-sm text-white focus:outline-none focus:border-[#e5a962]" />
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="text-[11px] font-semibold text-[#9a938c] uppercase tracking-wider block mb-1">Yeni şifre</label>
                  <input type="password" value={newPass} onChange={(e) => setNewPass(e.target.value)} autoComplete="new-password"
                    className="w-full px-3.5 py-2.5 rounded-xl bg-[#0e0d13] border border-[#2e2c3d] text-sm text-white focus:outline-none focus:border-[#e5a962]" />
                </div>
                <div>
                  <label className="text-[11px] font-semibold text-[#9a938c] uppercase tracking-wider block mb-1">Yeni şifre (tekrar)</label>
                  <input type="password" value={newPass2} onChange={(e) => setNewPass2(e.target.value)} autoComplete="new-password"
                    className="w-full px-3.5 py-2.5 rounded-xl bg-[#0e0d13] border border-[#2e2c3d] text-sm text-white focus:outline-none focus:border-[#e5a962]" />
                </div>
              </div>
              <p className="text-[11px] text-[#6f6862]">En az 8 karakter, en az bir harf ve bir rakam içermelidir. Sadece rakamdan oluşan şifreler reddedilir.</p>
              <button type="submit" disabled={accBusy || !curPass || !newPass}
                className="px-4 py-2.5 rounded-xl bg-[#e5a962] hover:bg-[#d4944d] disabled:opacity-50 disabled:cursor-not-allowed text-[#0c0c0e] text-sm font-bold transition">
                Şifreyi Güncelle
              </button>
            </form>

            {/* 2FA */}
            <div className="rounded-2xl bg-[#14131b] border border-[#252331] p-5 space-y-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Smartphone className="w-4 h-4 text-[#e5a962]" />
                  <h3 className="text-sm font-bold text-[#f5e6d3]">İki Adımlı Doğrulama (2FA)</h3>
                </div>
                <span className={`text-[11px] font-bold px-2 py-1 rounded-full border ${sec?.totpEnabled ? 'text-emerald-300 border-emerald-500/40 bg-emerald-500/10' : 'text-[#8c847d] border-[#2e2c3d] bg-[#1a1922]'}`}>
                  {sec?.totpEnabled ? 'AKTİF' : 'KAPALI'}
                </span>
              </div>

              {sec?.totpEnabled ? (
                <form onSubmit={handleDisable2FA} className="space-y-3">
                  <p className="text-[12px] text-[#8c847d]">2FA açık. Kapatmak için mevcut şifrenizi veya güncel 6 haneli kodu girin.</p>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <input type="password" value={twoFaDisablePass} onChange={(e) => setTwoFaDisablePass(e.target.value)} placeholder="Şifre"
                      className="w-full px-3.5 py-2.5 rounded-xl bg-[#0e0d13] border border-[#2e2c3d] text-sm text-white focus:outline-none focus:border-[#e5a962]" />
                    <input inputMode="numeric" maxLength={6} value={twoFaDisableCode} onChange={(e) => setTwoFaDisableCode(e.target.value.replace(/\D/g, ''))} placeholder="6 haneli kod"
                      className="w-full px-3.5 py-2.5 rounded-xl bg-[#0e0d13] border border-[#2e2c3d] text-sm text-white tracking-widest focus:outline-none focus:border-[#e5a962]" />
                  </div>
                  <button type="submit" disabled={accBusy || (!twoFaDisablePass && twoFaDisableCode.length !== 6)}
                    className="px-4 py-2.5 rounded-xl bg-red-500/15 hover:bg-red-500/25 border border-red-500/40 text-red-300 text-sm font-bold transition disabled:opacity-50">
                    2FA'yı Kapat
                  </button>
                </form>
              ) : twoFaSetup ? (
                <form onSubmit={handleEnable2FA} className="space-y-3">
                  <p className="text-[12px] text-[#8c847d]">Authenticator uygulamanızla (Google Authenticator, Authy, Microsoft) aşağıdaki QR kodu okutun, ardından uygulamadaki 6 haneli kodu girin.</p>
                  <div className="flex flex-col sm:flex-row gap-4 items-start">
                    <div className="bg-white p-2 rounded-xl shrink-0">
                      {twoFaSetup.qr && <img src={twoFaSetup.qr} alt="2FA QR" className="w-44 h-44" />}
                    </div>
                    <div className="min-w-0">
                      <label className="text-[11px] font-semibold text-[#9a938c] uppercase tracking-wider block mb-1">Manuel kod (QR okutamıyorsanız)</label>
                      <code className="block break-all text-[12px] text-[#e5a962] bg-[#0e0d13] border border-[#2e2c3d] rounded-lg px-3 py-2">{twoFaSetup.secret}</code>
                    </div>
                  </div>
                  <input inputMode="numeric" maxLength={6} value={twoFaCode} onChange={(e) => setTwoFaCode(e.target.value.replace(/\D/g, ''))} placeholder="000000"
                    className="w-full max-w-[220px] px-3.5 py-2.5 rounded-xl bg-[#0e0d13] border border-[#2e2c3d] text-base text-center tracking-[0.4em] text-white focus:outline-none focus:border-[#e5a962]" />
                  <div className="flex gap-2">
                    <button type="button" onClick={() => { setTwoFaSetup(null); setTwoFaCode(''); }}
                      className="px-4 py-2.5 rounded-xl bg-white/[0.04] hover:bg-white/[0.08] border border-white/10 text-[#c8c0b6] text-sm font-semibold transition">İptal</button>
                    <button type="submit" disabled={accBusy || twoFaCode.length !== 6}
                      className="px-4 py-2.5 rounded-xl bg-[#e5a962] hover:bg-[#d4944d] disabled:opacity-50 text-[#0c0c0e] text-sm font-bold transition">Doğrula ve Etkinleştir</button>
                  </div>
                </form>
              ) : (
                <div className="space-y-3">
                  <p className="text-[12px] text-[#8c847d]">Şifrenize ek olarak her girişte telefondaki uygulamadan 6 haneli kod istenir. Hesap güvenliğinizi önemli ölçüde artırır.</p>
                  <button type="button" onClick={handleSetup2FA} disabled={accBusy}
                    className="px-4 py-2.5 rounded-xl bg-[#e5a962] hover:bg-[#d4944d] disabled:opacity-50 text-[#0c0c0e] text-sm font-bold transition inline-flex items-center gap-2">
                    <Smartphone className="w-4 h-4" /> 2FA Etkinleştir
                  </button>
                </div>
              )}
            </div>
          </div>
        )}
      </div>

      {/* ========================================================= */}
      {/* TAB 7: KULLANICILAR (USERS)                               */}
      {/* ========================================================= */}
      {isSuperAdmin && activeTab === 'users' && (
        <div className="flex-1 overflow-y-auto p-4 sm:p-6 max-w-6xl w-full mx-auto space-y-4">
          <div className="flex items-center justify-between bg-[#14131b] p-4 rounded-2xl border border-[#252331]">
            <div>
              <h3 className="text-sm font-bold text-[#f5e6d3]">Kullanıcı Yönetimi</h3>
              <p className="text-xs text-[#8c847d]">Restoran görevlileri ve admin hesapları oluşturun.</p>
            </div>
            <button
              onClick={() => {
                setEditingUser({ id: `user-${Date.now()}`, username: '', pin: '', role: 'user' });
                setIsUserModalOpen(true);
              }}
              className="px-4 py-2 rounded-xl bg-[#e5a962] hover:bg-[#d4944d] text-[#0c0c0e] text-xs font-bold shadow transition"
            >
              + Kullanıcı Ekle
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {users.map((u) => (
              <div key={u.id} className="p-4 rounded-2xl bg-[#14131b] border border-[#252331] flex flex-col justify-between">
                <div>
                  <h4 className="text-sm font-bold text-[#f5e6d3]">{u.username}</h4>
                  <p className="text-xs text-[#8c847d] mt-1">Rol: {u.role === 'superadmin' ? 'Ana Admin' : 'Personel'}</p>
                  <div className="mt-2 text-xs">
                    <a href={"/?u=" + u.id} target="_blank" rel="noreferrer" className="text-[#e5a962] hover:underline flex items-center gap-1">
                      <QrCode className="w-3 h-3" />
                      QR Menü Sayfasına Git
                    </a>
                  </div>
                  <div className="mt-2 text-xs">
                    <a href={"/?u=" + u.id} target="_blank" rel="noreferrer" className="text-[#e5a962] hover:underline flex items-center gap-1">
                      <QrCode className="w-3 h-3" />
                      QR Menü Sayfasına Git
                    </a>
                  </div>
                </div>
                <div className="mt-4 flex gap-2">
                  <button
                    onClick={() => {
                      setEditingUser({ ...u, pin: '' }); // pin hidden by default, allow overriding
                      setIsUserModalOpen(true);
                    }}
                    className="flex-1 py-1.5 rounded-lg bg-[#222030] hover:bg-[#2e2a40] text-xs font-bold text-[#f5e6d3] transition"
                  >
                    Düzenle
                  </button>
                  {u.id !== 'admin-1' && currentUser?.id !== u.id && (
                    <button
                      onClick={() => {
                        setUserToDelete(u);
                      }}
                      className="px-3 py-1.5 rounded-lg bg-red-500/10 hover:bg-red-500/20 text-red-500 text-xs font-bold transition"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ========================================================= */}
      {/* MODAL: ÜRÜN EKLE / DÜZENLE                                */}
      {/* ========================================================= */}
      {isItemModalOpen && editingItem && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
          <div className="w-full max-w-lg rounded-3xl bg-[#14131b] border border-[#2b2938] p-6 space-y-4 max-h-[90vh] overflow-y-auto shadow-2xl">
            <h3 className="text-base font-bold font-cinzel text-[#f5e6d3]">
              {items.some((i) => i.id === editingItem.id) ? 'Ürünü Düzenle' : 'Yeni Ürün Ekle'}
            </h3>

            <div className="space-y-3">
              <div>
                <label className="text-xs font-semibold text-[#8c847d] uppercase block mb-1">
                  Kategori
                </label>
                <select
                  value={editingItem.categoryId}
                  onChange={(e) => setEditingItem({ ...editingItem, categoryId: e.target.value })}
                  className="w-full px-3.5 py-2 rounded-xl bg-[#1d1b26] border border-[#2e2c3d] text-xs text-white"
                >
                  {categories.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="text-xs font-semibold text-[#8c847d] uppercase block mb-1">
                  Ürün Adı (Türkçe)
                </label>
                <input
                  type="text"
                  value={editingItem.name}
                  onChange={(e) => setEditingItem({ ...editingItem, name: e.target.value })}
                  className="w-full px-3.5 py-2 rounded-xl bg-[#1d1b26] border border-[#2e2c3d] text-xs text-white"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs font-semibold text-[#8c847d] uppercase block mb-1">
                    Fiyat (TL)
                  </label>
                  <input
                    type="number"
                    value={editingItem.price}
                    onChange={(e) => setEditingItem({ ...editingItem, price: parseFloat(e.target.value) || 0 })}
                    className="w-full px-3.5 py-2 rounded-xl bg-[#1d1b26] border border-[#2e2c3d] text-xs text-white"
                  />
                </div>
                <div>
                  <label className="text-xs font-semibold text-[#8c847d] uppercase block mb-1">
                    Rozet (Badge)
                  </label>
                  <select
                    value={editingItem.badge || ''}
                    onChange={(e) => setEditingItem({ ...editingItem, badge: (e.target.value as any) || null })}
                    className="w-full px-3.5 py-2 rounded-xl bg-[#1d1b26] border border-[#2e2c3d] text-xs text-white"
                  >
                    <option value="">Yok</option>
                    <option value="POPULAR">POPULAR (Popüler)</option>
                    <option value="TRADITIONAL">TRADITIONAL (Geleneksel)</option>
                    <option value="CHEF">CHEF (Şefin Özel)</option>
                    <option value="NEW">NEW (Yeni)</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="text-xs font-semibold text-[#8c847d] uppercase block mb-1">
                  Açıklama / Porsiyon Notu (Örn: "Patlamış mısır ikram edilir")
                </label>
                <input
                  type="text"
                  value={editingItem.description || ''}
                  onChange={(e) => setEditingItem({ ...editingItem, description: e.target.value })}
                  className="w-full px-3.5 py-2 rounded-xl bg-[#1d1b26] border border-[#2e2c3d] text-xs text-white"
                />
              </div>

              <div>
                <label className="text-xs font-semibold text-[#8c847d] uppercase block mb-1">
                  Ürün Görseli
                </label>
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={editingItem.image}
                    onChange={(e) => setEditingItem({ ...editingItem, image: e.target.value })}
                    placeholder="https://images.unsplash.com/..."
                    className="flex-1 px-3.5 py-2 rounded-xl bg-[#1d1b26] border border-[#2e2c3d] text-xs text-white"
                  />
                  <button
                    type="button"
                    onClick={() =>
                      setImagePickerConfig({
                        isOpen: true,
                        title: `"${editingItem.name || 'Ürün'}" İçin Görsel Seç`,
                        currentUrl: editingItem.image,
                        onSelect: (url) => setEditingItem({ ...editingItem, image: url }),
                      })
                    }
                    className="px-3.5 py-2 rounded-xl bg-[#242132] hover:bg-[#312d44] text-xs font-bold text-[#e5a962] border border-[#3d3854] flex items-center gap-1.5 transition shrink-0"
                  >
                    <ImageIcon className="w-3.5 h-3.5" />
                    <span>Görsel Seç</span>
                  </button>
                </div>
                {editingItem.image && (
                  <div className="mt-2 w-16 h-16 rounded-lg overflow-hidden border border-[#332f45]">
                    <img
                      src={editingItem.image}
                      alt="Önizleme"
                      className="w-full h-full object-cover"
                      referrerPolicy="no-referrer"
                    />
                  </div>
                )}
              </div>
            </div>

            <div className="flex gap-2 pt-3">
              <button
                type="button"
                onClick={() => setIsItemModalOpen(false)}
                className="flex-1 py-2.5 rounded-xl bg-[#1f1d2a] text-[#8c847d] text-xs font-semibold"
              >
                İptal
              </button>
              <button
                type="button"
                onClick={async () => {
                  if (!editingItem.name.trim()) {
                    alert('Lütfen ürün adını giriniz');
                    return;
                  }
                  await onSaveItem(editingItem);
                  setIsItemModalOpen(false);
                }}
                className="flex-1 py-2.5 rounded-xl bg-[#e5a962] text-[#0c0c0e] font-bold text-xs"
              >
                Kaydet
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ========================================================= */}
      {/* MODAL: KATEGORİ EKLE / DÜZENLE                             */}
      {/* ========================================================= */}
      {isCatModalOpen && editingCategory && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
          <div className="w-full max-w-md rounded-3xl bg-[#14131b] border border-[#2b2938] p-6 space-y-4 shadow-2xl">
            <h3 className="text-base font-bold font-cinzel text-[#f5e6d3]">
              Kategori Düzenle / Ekle
            </h3>

            <div className="space-y-3">
              <div>
                <label className="text-xs font-semibold text-[#8c847d] uppercase block mb-1">
                  Kategori Adı
                </label>
                <input
                  type="text"
                  value={editingCategory.name}
                  onChange={(e) => setEditingCategory({ ...editingCategory, name: e.target.value })}
                  placeholder="Örn: Semaver Çay"
                  className="w-full px-3.5 py-2 rounded-xl bg-[#1d1b26] border border-[#2e2c3d] text-xs text-white"
                />
              </div>

              <div>
                <label className="text-xs font-semibold text-[#8c847d] uppercase block mb-1">
                  Alt Başlık
                </label>
                <input
                  type="text"
                  value={editingCategory.subtitle}
                  onChange={(e) => setEditingCategory({ ...editingCategory, subtitle: e.target.value })}
                  placeholder="Örn: Sıcak İçecek Çeşitleri"
                  className="w-full px-3.5 py-2 rounded-xl bg-[#1d1b26] border border-[#2e2c3d] text-xs text-white"
                />
              </div>

              <div>
                <label className="text-xs font-semibold text-[#8c847d] uppercase block mb-1">
                  Kategori Görseli
                </label>
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={editingCategory.image}
                    onChange={(e) => setEditingCategory({ ...editingCategory, image: e.target.value })}
                    placeholder="https://images.unsplash.com/..."
                    className="flex-1 px-3.5 py-2 rounded-xl bg-[#1d1b26] border border-[#2e2c3d] text-xs text-white"
                  />
                  <button
                    type="button"
                    onClick={() =>
                      setImagePickerConfig({
                        isOpen: true,
                        title: `"${editingCategory.name || 'Kategori'}" İçin Görsel Seç`,
                        currentUrl: editingCategory.image,
                        onSelect: (url) => setEditingCategory({ ...editingCategory, image: url }),
                      })
                    }
                    className="px-3.5 py-2 rounded-xl bg-[#242132] hover:bg-[#312d44] text-xs font-bold text-[#e5a962] border border-[#3d3854] flex items-center gap-1.5 transition shrink-0"
                  >
                    <ImageIcon className="w-3.5 h-3.5" />
                    <span>Görsel Seç</span>
                  </button>
                </div>
                {editingCategory.image && (
                  <div className="mt-2 w-16 h-16 rounded-lg overflow-hidden border border-[#332f45]">
                    <img
                      src={editingCategory.image}
                      alt="Önizleme"
                      className="w-full h-full object-cover"
                      referrerPolicy="no-referrer"
                    />
                  </div>
                )}
              </div>
            </div>

            <div className="flex gap-2 pt-3">
              <button
                type="button"
                onClick={() => setIsCatModalOpen(false)}
                className="flex-1 py-2.5 rounded-xl bg-[#1f1d2a] text-[#8c847d] text-xs font-semibold"
              >
                İptal
              </button>
              <button
                type="button"
                onClick={async () => {
                  if (!editingCategory.name.trim()) {
                    alert('Lütfen kategori adını giriniz');
                    return;
                  }
                  await onSaveCategory(editingCategory);
                  setIsCatModalOpen(false);
                }}
                className="flex-1 py-2.5 rounded-xl bg-[#e5a962] text-[#0c0c0e] font-bold text-xs"
              >
                Kaydet
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ========================================================= */}
      {/* MODAL: KULLANICI EKLE / DÜZENLE                           */}
      {/* ========================================================= */}
      {isUserModalOpen && editingUser && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
          <div className="w-full max-w-sm rounded-3xl bg-[#14131b] border border-[#2b2938] p-6 space-y-4 shadow-2xl">
            <h3 className="text-base font-bold font-cinzel text-[#f5e6d3]">
              {users.some((u) => u.id === editingUser.id) ? 'Kullanıcı Düzenle' : 'Yeni Kullanıcı'}
            </h3>

            <div className="space-y-3">
              <div>
                <label className="text-xs font-semibold text-[#8c847d] uppercase block mb-1">
                  Kullanıcı Adı
                </label>
                <input
                  type="text"
                  value={editingUser.username}
                  onChange={(e) => setEditingUser({ ...editingUser, username: e.target.value })}
                  placeholder="Kullanıcı adı"
                  className="w-full px-3.5 py-2 rounded-xl bg-[#1d1b26] border border-[#2e2c3d] text-xs text-white focus:outline-none focus:border-[#e5a962]"
                />
              </div>

              <div>
                <label className="text-xs font-semibold text-[#8c847d] uppercase block mb-1">
                  Giriş PIN Kodu (Şifre)
                </label>
                <input
                  type="text"
                  value={editingUser.pin}
                  onChange={(e) => setEditingUser({ ...editingUser, pin: e.target.value })}
                  placeholder="Boş bırakırsanız değişmez"
                  className="w-full px-3.5 py-2 rounded-xl bg-[#1d1b26] border border-[#2e2c3d] text-xs text-white focus:outline-none focus:border-[#e5a962]"
                />
              </div>

              <div>
                <label className="text-xs font-semibold text-[#8c847d] uppercase block mb-1">
                  Yetki Rolü
                </label>
                <select
                  value={editingUser.role}
                  onChange={(e) => setEditingUser({ ...editingUser, role: e.target.value })}
                  className="w-full px-3.5 py-2 rounded-xl bg-[#1d1b26] border border-[#2e2c3d] text-xs text-white focus:outline-none focus:border-[#e5a962]"
                >
                  <option value="user">Restoran Personeli</option>
                  <option value="superadmin">Ana Admin</option>
                </select>
              </div>
            </div>

            <div className="flex gap-2 pt-3">
              <button
                type="button"
                onClick={() => setIsUserModalOpen(false)}
                className="flex-1 py-2.5 rounded-xl bg-[#1f1d2a] text-[#8c847d] text-xs font-semibold"
              >
                İptal
              </button>
              <button
                type="button"
                onClick={async () => {
                  if (!editingUser.username.trim()) {
                    alert('Lütfen kullanıcı adını giriniz');
                    return;
                  }
                  await fetch('/api/users', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify(editingUser),
                  });
                  fetchUsers();
                  setIsUserModalOpen(false);
                }}
                className="flex-1 py-2.5 rounded-xl bg-[#e5a962] text-[#0c0c0e] font-bold text-xs"
              >
                Kaydet
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ========================================================= */}
      {/* KULLANICI SİLME ONAY MODALI                               */}
      {/* ========================================================= */}
      {userToDelete && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
          <div className="w-full max-w-sm rounded-3xl bg-[#14131b] border border-[#2b2938] p-6 space-y-4 shadow-2xl text-center">
            <h3 className="text-base font-bold text-[#f5e6d3]">Kullanıcıyı Sil</h3>
            <p className="text-sm text-[#8c847d]">
              <span className="font-bold text-white">{userToDelete.username}</span> adlı kullanıcıyı silmek istediğinize emin misiniz? Bu işlem geri alınamaz.
            </p>
            <div className="flex gap-2 pt-3">
              <button
                type="button"
                onClick={() => setUserToDelete(null)}
                className="flex-1 py-2.5 rounded-xl bg-[#1f1d2a] text-[#8c847d] text-xs font-semibold hover:text-white transition"
              >
                İptal
              </button>
              <button
                type="button"
                onClick={async () => {
                  try {
                    await fetch(`/api/users/${userToDelete.id}`, { method: 'DELETE' });
                    fetchUsers();
                  } catch (e) {
                    console.error("Silme hatası:", e);
                  } finally {
                    setUserToDelete(null);
                  }
                }}
                className="flex-1 py-2.5 rounded-xl bg-red-500/10 text-red-500 font-bold text-xs hover:bg-red-500/20 transition"
              >
                Evet, Sil
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ========================================================= */}
      {/* GLOBAL IMAGE PICKER MODAL (STOCK GALLERY & UPLOAD)        */}
      {/* ========================================================= */}
      {imagePickerConfig?.isOpen && (
        <ImagePickerModal
          title={imagePickerConfig.title}
          currentImage={imagePickerConfig.currentUrl}
          onSelectImage={imagePickerConfig.onSelect}
          onClose={() => setImagePickerConfig(null)}
        />
      )}
    </div>
  );
};
