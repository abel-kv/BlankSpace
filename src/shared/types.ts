export type UserRole = 'user' | 'admin';

export interface UserProfile {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  workArea: string;
  requiredFeatures: string[];
  createdAt: string;
}

export interface Category {
  id: string;
  slug: string;
  name: string;
  description: string;
}

export interface TemplateRecord {
  id: string;
  slug: string;
  name: string;
  categoryId: string;
  categoryName: string;
  audience: string;
  description: string;
  tags: string[];
  accentColor: string;
  fontPairing: string;
  source: 'builtin' | 'captured';
  sourceRepo?: string;
  framework?: 'bootstrap6' | 'bootstrap3';
  ownerId: string | null;
  status: 'published' | 'draft';
  html: string;
  css: string;
  projectData?: Record<string, unknown> | null;
  createdAt: string;
  updatedAt: string;
}

export interface RankedTemplate extends TemplateRecord {
  matchScore: number;
  matchedFeatures: string[];
  categoryMatched: boolean;
  aiReason?: string;
}

export interface SitePage {
  id: string;
  slug: string;
  title: string;
  isHome?: boolean;
  showInNav?: boolean;
  html: string;
  css: string;
  projectData?: Record<string, unknown> | null;
}

export interface BrandKit {
  themeId?: string;
  primary: string;
  secondary: string;
  surface: string;
  ink: string;
  muted: string;
  headingFont: string;
  bodyFont: string;
  logoUrl?: string;
  logoAlt?: string;
  applyToAllPages?: boolean;
}

export interface ThemePreset {
  id: string;
  name: string;
  source: 'builtin' | 'captured';
  ownerId?: string | null;
  primary: string;
  secondary: string;
  surface: string;
  ink: string;
  muted: string;
  headingFont: string;
  bodyFont: string;
  createdAt: string;
}

export interface MediaAsset {
  id: string;
  userId: string;
  name: string;
  mimeType: string;
  sizeBytes: number;
  width?: number | null;
  height?: number | null;
  alt: string;
  url: string;
  isLogo?: boolean;
  createdAt: string;
}

export interface SiteRecord {
  id: string;
  userId: string;
  sourceTemplateId: string | null;
  name: string;
  subdomain: string;
  status: 'draft' | 'published';
  categoryName: string;
  html: string;
  css: string;
  projectData?: Record<string, unknown> | null;
  pages?: SitePage[];
  sharedHeaderHtml?: string;
  sharedFooterHtml?: string;
  syncNav?: boolean;
  brandKit?: BrandKit | null;
  publishedAt: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface SiteVersionRecord {
  id: string;
  siteId: string;
  versionNumber: number;
  note: string;
  html: string;
  css: string;
  projectData?: Record<string, unknown> | null;
  pages?: SitePage[];
  brandKit?: BrandKit | null;
  createdAt: string;
  createdBy: string;
}

export interface AssetRecord {
  id: string;
  userId: string;
  name: string;
  mimeType: string;
  url: string;
  createdAt: string;
}

export interface DesignExtractionResult {
  sourceName: string;
  sourceUrl: string;
  analyzedAt: string;
  palette: Array<{ hex: string; role: string; usageCount: number }>;
  fonts: string[];
  typeScale: Array<{ tag: string; size: string; weight: string }>;
  spacingScale: string[];
  components: Array<{ name: string; count: number; selector: string }>;
  effects: {
    borderRadii: string[];
    boxShadows: string[];
    transitions: string[];
    hoverStates: string[];
  };
  sections: Array<{
    id: string;
    label: string;
    tag: string;
    html: string;
    css: string;
    textSummary: string;
  }>;
  sanitizationSummary: {
    removedScripts: number;
    removedHandlers: number;
    strippedFormValues: number;
  };
}

export type AppView = 'landing' | 'discover' | 'sites' | 'capture' | 'about' | 'editor';

export const WORK_AREAS = [
  'Small Business',
  'Freelancer / Creative',
  'Portfolio & Photography',
  'SaaS / Startup',
  'Food & Hospitality',
  'Health & Wellness',
  'Student / Developer',
  'Events & Community',
  'Admin Dashboards',
] as const;

export const FEATURE_OPTIONS = [
  'Services',
  'Booking',
  'Contact Form',
  'Portfolio Grid',
  'Testimonials',
  'Pricing',
  'Newsletter',
  'Team',
  'FAQ',
  'Hours & Location',
  'Menu',
  'Case Studies',
  'Schedule',
] as const;
