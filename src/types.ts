export interface Category {
  id: string;
  name: string;
  nameEn?: string;
  nameKu?: string;
  subtitle: string;
  subtitleEn?: string;
  subtitleKu?: string;
  image: string;
  order: number;
  isActive: boolean;
}

export interface MenuItem {
  id: string;
  categoryId: string;
  name: string;
  nameEn?: string;
  nameKu?: string;
  description?: string;
  descriptionEn?: string;
  descriptionKu?: string;
  price: number;
  currency: string;
  image: string;
  badge?: 'POPULAR' | 'TRADITIONAL' | 'CHEF' | 'NEW' | '' | null;
  isAvailable: boolean;
  order: number;
  preparationTime?: string;
  allergens?: string[];
}

export interface AppUser {
  id: string;
  username: string;
  pin: string;
  role: 'superadmin' | 'user';
}

export interface RestaurantSettings {
  id?: string;
  name: string;
  slogan: string;
  sloganEn?: string;
  sloganKu?: string;
  quote: string;
  quoteEn?: string;
  quoteKu?: string;
  logo: string;
  heroImage: string;
  storyImage: string;
  storyTitle: string;
  storyTitleEn?: string;
  storyTitleKu?: string;
  storyYear: string;
  storyText: string;
  storyTextEn?: string;
  storyTextKu?: string;
  phone: string;
  phoneRaw: string;
  email: string;
  address: string;
  googleMapsUrl: string;
  hoursWeekday: string;
  hoursWeekend: string;
  hoursNote: string;
  instagramUrl: string;
  websiteUrl: string;
  galleryImage1?: string;
  galleryImage2?: string;
  region?: string;
  adminPin: string;
  themeColor: string;
}

export interface TableItem {
  id: string;
  number: number;
  name: string;
  qrCodeUrl?: string;
  section?: string;
  status?: 'empty' | 'occupied' | 'bill';
  groupId?: string | null;
}

export interface WaiterCall {
  id: string;
  tableNumber: string;
  type: 'waiter' | 'bill';
  timestamp: string;
  status: 'pending' | 'completed';
}

export interface DbStatus {
  connected: boolean;
  type: 'sqlite' | 'mssql' | 'local_fallback';
  server: string;
  database: string;
  user: string;
  error?: string;
  latencyMs?: number;
  tablesFound?: string[];
  totalCategories?: number;
  totalItems?: number;
}

export type Language = 'TR' | 'EN' | 'KU';

export interface PackageFeatures {
  multilang: boolean;
  branding: boolean;
  salon: boolean;
  waiter: boolean;
  prioritySupport: boolean;
  vipSupport: boolean;
}

export interface TempFullAccessInfo {
  active: boolean;
  until: string | null;
  grantedBy: string | null;
  reason: string | null;
  remainingMs: number;
  remainingMinutes: number;
}

export interface LicenseInfo {
  packageKey: string | null;
  packageName: string | null;
  maxItems: number | null;
  maxCategories: number | null;
  maxTables: number | null;
  features: PackageFeatures;
  counts?: { items: number; categories: number; tables: number };
  hasInstitution?: boolean;
  expired?: boolean;
  suspended?: boolean;
  level?: 'ok' | 'warn' | 'expired' | 'none';
  daysLeft?: number | null;
  hasFullAccess?: boolean;
  temp_full_access_until?: string | null;
  tempFullAccessActive?: boolean;
  tempFullAccess?: TempFullAccessInfo | null;
  tempFullAccessReason?: string | null;
  tempFullAccessRemainingMinutes?: number | null;
}
