import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { SEED_CATEGORIES, SEED_TEMPLATES } from '../src/shared/seedTemplates.ts';
import { BUILTIN_THEME_PRESETS } from '../src/shared/themePresets.ts';
import type {
  AssetRecord,
  BrandKit,
  Category,
  MediaAsset,
  RankedTemplate,
  SitePage,
  SiteRecord,
  SiteVersionRecord,
  TemplateRecord,
  ThemePreset,
  UserProfile,
  UserRole,
} from '../src/shared/types.ts';

interface StoredUser extends UserProfile {
  passwordHash: string;
}

interface AdminCredential {
  username: string;
  passwordHash: string;
  claimedAt: string;
}

interface DatabaseSchema {
  users: StoredUser[];
  categories: Category[];
  templates: TemplateRecord[];
  sites: SiteRecord[];
  siteVersions: SiteVersionRecord[];
  assets: AssetRecord[];
  mediaAssets?: MediaAsset[];
  themes?: ThemePreset[];
  adminCredential?: AdminCredential;
  seededTemplateIds?: string[];
  seedPatchVersion?: number;
}

const SEED_PATCH_VERSION = 2;

const DATA_DIR = path.resolve(process.cwd(), 'data');
const DB_FILE = path.join(DATA_DIR, 'blankspace-db.json');
const SESSION_SECRET = process.env.SESSION_SECRET || crypto.randomBytes(32).toString('hex');

export function hashPassword(password: string): string {
  const salt = crypto.randomBytes(16).toString('hex');
  const derived = crypto.scryptSync(password, salt, 64).toString('hex');
  return `${salt}:${derived}`;
}

export function verifyPassword(password: string, stored: string): boolean {
  const parts = stored.split(':');
  if (parts.length !== 2) return false;
  const [salt, keyHex] = parts;
  const derived = crypto.scryptSync(password, salt, 64);
  const storedBuf = Buffer.from(keyHex, 'hex');
  if (derived.length !== storedBuf.length) return false;
  return crypto.timingSafeEqual(derived, storedBuf);
}

export function signSessionToken(userId: string): string {
  const payload = Buffer.from(JSON.stringify({ typ: 'user', uid: userId, iat: Date.now() })).toString('base64url');
  const sig = crypto.createHmac('sha256', SESSION_SECRET).update(payload).digest('base64url');
  return `${payload}.${sig}`;
}

export function verifySessionToken(token: string): string | null {
  const parts = token.split('.');
  if (parts.length !== 2) return null;
  const [payload, sig] = parts;
  const expected = crypto.createHmac('sha256', SESSION_SECRET).update(payload).digest('base64url');
  const sigBuf = Buffer.from(sig);
  const expBuf = Buffer.from(expected);
  if (sigBuf.length !== expBuf.length || !crypto.timingSafeEqual(sigBuf, expBuf)) return null;
  try {
    const parsed = JSON.parse(Buffer.from(payload, 'base64url').toString('utf8')) as { typ?: string; uid?: string };
    if (parsed.typ === 'admin') return null;
    return typeof parsed.uid === 'string' ? parsed.uid : null;
  } catch {
    return null;
  }
}

export function signAdminSessionToken(username: string): string {
  const payload = Buffer.from(JSON.stringify({ typ: 'admin', sub: username, iat: Date.now() })).toString('base64url');
  const sig = crypto.createHmac('sha256', SESSION_SECRET).update(payload).digest('base64url');
  return `${payload}.${sig}`;
}

export function verifyAdminSessionToken(token: string): string | null {
  const parts = token.split('.');
  if (parts.length !== 2) return null;
  const [payload, sig] = parts;
  const expected = crypto.createHmac('sha256', SESSION_SECRET).update(payload).digest('base64url');
  const sigBuf = Buffer.from(sig);
  const expBuf = Buffer.from(expected);
  if (sigBuf.length !== expBuf.length || !crypto.timingSafeEqual(sigBuf, expBuf)) return null;
  try {
    const parsed = JSON.parse(Buffer.from(payload, 'base64url').toString('utf8')) as { typ?: string; sub?: string };
    if (parsed.typ !== 'admin' || typeof parsed.sub !== 'string' || !parsed.sub) return null;
    return parsed.sub;
  } catch {
    return null;
  }
}

export function toPublicUser(user: StoredUser): UserProfile {
  const { passwordHash: _ignored, ...pub } = user;
  return pub;
}

function createInitialDb(): DatabaseSchema {
  const now = new Date().toISOString();
  const demoUser: StoredUser = {
    id: 'user-maya',
    name: 'Maya Patel',
    email: 'maya@studio.example',
    role: 'user',
    workArea: 'Health & Wellness',
    requiredFeatures: ['Services', 'Booking', 'Contact Form', 'Hours & Location'],
    passwordHash: hashPassword('blankspace123'),
    createdAt: now,
  };

  const starterTpl = SEED_TEMPLATES[0];
  const starterSite: SiteRecord = {
    id: 'site-northgate-demo',
    userId: demoUser.id,
    sourceTemplateId: starterTpl.id,
    name: 'Northgate Family Dental',
    subdomain: 'northgate-dental',
    status: 'published',
    categoryName: starterTpl.categoryName,
    html: starterTpl.html,
    css: starterTpl.css,
    projectData: null,
    publishedAt: now,
    createdAt: now,
    updatedAt: now,
  };

  const initialVersion: SiteVersionRecord = {
    id: 'ver-initial-1',
    siteId: starterSite.id,
    versionNumber: 1,
    note: 'Initial published version from Northgate Clinic template',
    html: starterSite.html,
    css: starterSite.css,
    projectData: null,
    createdAt: now,
    createdBy: demoUser.name,
  };

  return {
    users: [demoUser],
    categories: SEED_CATEGORIES.map((c) => ({ ...c })),
    templates: SEED_TEMPLATES.map((t) => ({ ...t })),
    sites: [starterSite],
    siteVersions: [initialVersion],
    assets: [],
    seededTemplateIds: SEED_TEMPLATES.map((t) => t.id),
    seedPatchVersion: SEED_PATCH_VERSION,
  };
}

class BlankSpaceStore {
  private db: DatabaseSchema;

  constructor() {
    this.db = this.load();
  }

  private load(): DatabaseSchema {
    try {
      if (fs.existsSync(DB_FILE)) {
        const raw = fs.readFileSync(DB_FILE, 'utf8');
        const parsed = JSON.parse(raw) as DatabaseSchema;
        if (parsed && Array.isArray(parsed.templates) && Array.isArray(parsed.users)) {
          const seededIds = new Set(
            parsed.seededTemplateIds ?? parsed.templates.map((t) => t.id),
          );
          const existingIds = new Set(parsed.templates.map((t) => t.id));
          let changed = !parsed.seededTemplateIds;
          for (const tpl of SEED_TEMPLATES) {
            if (!seededIds.has(tpl.id) && !existingIds.has(tpl.id)) {
              parsed.templates.push({ ...tpl });
              seededIds.add(tpl.id);
              existingIds.add(tpl.id);
              changed = true;
            } else if (!seededIds.has(tpl.id)) {
              seededIds.add(tpl.id);
              changed = true;
            }
          }
          const existingCatIds = new Set(parsed.categories.map((c) => c.id));
          for (const cat of SEED_CATEGORIES) {
            if (!existingCatIds.has(cat.id)) {
              parsed.categories.push({ ...cat });
              existingCatIds.add(cat.id);
              changed = true;
            }
          }
          if (!Array.isArray(parsed.mediaAssets)) {
            parsed.mediaAssets = [];
            changed = true;
          }
          if (!Array.isArray(parsed.themes)) {
            parsed.themes = [];
            changed = true;
          }
          // Remove any legacy hardcoded admin seed account so access flows solely through the admin portal
          const beforeUsers = parsed.users.length;
          parsed.users = parsed.users.filter((u) => {
            if (u.id === 'user-admin' && u.role === 'admin' && verifyPassword('admin123', u.passwordHash)) {
              return false;
            }
            return true;
          });
          if (parsed.users.length !== beforeUsers) {
            changed = true;
          }
          const seedById = new Map(SEED_TEMPLATES.map((t) => [t.id, t]));
          if ((parsed.seedPatchVersion ?? 0) < SEED_PATCH_VERSION) {
            for (const existing of parsed.templates) {
              if (existing.source !== 'builtin') continue;
              const fresh = seedById.get(existing.id);
              if (fresh && (existing.html !== fresh.html || existing.css !== fresh.css)) {
                existing.html = fresh.html;
                existing.css = fresh.css;
                changed = true;
              }
            }
            parsed.seedPatchVersion = SEED_PATCH_VERSION;
            changed = true;
          }
          parsed.seededTemplateIds = Array.from(seededIds);
          if (changed) {
            this.persist(parsed);
          }
          return parsed;
        }
      }
    } catch {
      // Fall through to seed
    }
    const fresh = createInitialDb();
    this.persist(fresh);
    return fresh;
  }

  private persist(data: DatabaseSchema = this.db): void {
    try {
      fs.mkdirSync(DATA_DIR, { recursive: true });
      const tmp = `${DB_FILE}.tmp`;
      fs.writeFileSync(tmp, JSON.stringify(data, null, 2), 'utf8');
      fs.renameSync(tmp, DB_FILE);
    } catch (err) {
      console.error('Failed to persist store:', err);
    }
  }

  // Users
  findUserByEmail(email: string): StoredUser | undefined {
    const normalized = email.trim().toLowerCase();
    return this.db.users.find((u) => u.email.toLowerCase() === normalized);
  }

  findUserById(id: string): StoredUser | undefined {
    return this.db.users.find((u) => u.id === id);
  }

  listUsers(): UserProfile[] {
    return this.db.users.map(toPublicUser);
  }

  createUser(input: {
    name: string;
    email: string;
    password: string;
    workArea: string;
    requiredFeatures: string[];
    role?: UserRole;
  }): StoredUser {
    const user: StoredUser = {
      id: `user-${crypto.randomUUID().slice(0, 8)}`,
      name: input.name.trim(),
      email: input.email.trim().toLowerCase(),
      role: input.role ?? 'user',
      workArea: input.workArea,
      requiredFeatures: input.requiredFeatures,
      passwordHash: hashPassword(input.password),
      createdAt: new Date().toISOString(),
    };
    this.db.users.push(user);
    this.persist();
    return user;
  }

  updateUserProfile(
    userId: string,
    patch: { name?: string; workArea?: string; requiredFeatures?: string[]; newPassword?: string },
  ): StoredUser | null {
    const user = this.db.users.find((u) => u.id === userId);
    if (!user) return null;
    if (patch.name?.trim()) user.name = patch.name.trim();
    if (patch.workArea) user.workArea = patch.workArea;
    if (Array.isArray(patch.requiredFeatures)) user.requiredFeatures = patch.requiredFeatures;
    if (patch.newPassword && patch.newPassword.length >= 6) {
      user.passwordHash = hashPassword(patch.newPassword);
    }
    this.persist();
    return user;
  }

  // Categories
  listCategories(): Category[] {
    return this.db.categories;
  }

  createCategory(name: string, description: string): Category {
    const slug = name
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '');
    const cat: Category = {
      id: `cat-${crypto.randomUUID().slice(0, 8)}`,
      slug: slug || `cat-${Date.now()}`,
      name: name.trim(),
      description: description.trim(),
    };
    this.db.categories.push(cat);
    this.persist();
    return cat;
  }

  deleteCategory(id: string): boolean {
    const idx = this.db.categories.findIndex((c) => c.id === id);
    if (idx === -1) return false;
    this.db.categories.splice(idx, 1);
    this.persist();
    return true;
  }

  // Templates & Recommendation Ranking (F3)
  private getVisibleTemplates(opts: {
    userId?: string | null;
    isAdmin?: boolean;
  }): TemplateRecord[] {
    return this.db.templates.filter((tpl) => {
      if (tpl.source === 'captured') {
        if (opts.isAdmin) return true;
        return Boolean(opts.userId && tpl.ownerId === opts.userId);
      }
      if (tpl.status === 'draft' && !opts.isAdmin) return false;
      return true;
    });
  }

  getAreaCounts(opts: {
    userId?: string | null;
    isAdmin?: boolean;
  }): { areaCounts: Record<string, number>; totalCount: number } {
    const visible = this.getVisibleTemplates(opts);
    const areaCounts: Record<string, number> = {};
    for (const tpl of visible) {
      areaCounts[tpl.categoryName] = (areaCounts[tpl.categoryName] || 0) + 1;
    }
    return { areaCounts, totalCount: visible.length };
  }

  listTemplates(opts: {
    userId?: string | null;
    isAdmin?: boolean;
    workArea?: string;
    features?: string[];
    search?: string;
    includeRelated?: boolean;
    scope?: string;
  }): RankedTemplate[] {
    const workArea = (opts.workArea || '').trim().toLowerCase();
    const features = (opts.features || []).map((f) => f.trim()).filter(Boolean);
    const search = (opts.search || '').trim().toLowerCase();
    const includeRelated = Boolean(opts.includeRelated);

    const visible = this.getVisibleTemplates(opts);

    if (opts.scope === 'all') {
      return visible
        .map((tpl) => ({
          ...tpl,
          matchScore: tpl.source === 'captured' ? 90 : 80,
          matchedFeatures: [],
          categoryMatched: false,
        }))
        .sort((a, b) => {
          if (a.source !== b.source) return a.source === 'captured' ? -1 : 1;
          return b.updatedAt.localeCompare(a.updatedAt);
        });
    }

    const searched = search
      ? visible.filter((tpl) => {
          const hay = `${tpl.name} ${tpl.categoryName} ${tpl.description} ${tpl.audience} ${tpl.tags.join(' ')}`.toLowerCase();
          return hay.includes(search);
        })
      : visible;

    const evaluated: RankedTemplate[] = searched.map((tpl) => {
      const catLower = tpl.categoryName.trim().toLowerCase();
      const categoryMatched = Boolean(workArea && catLower === workArea);
      const matchedFeatures = features.filter((feat) =>
        tpl.tags.some((t) => t.trim().toLowerCase() === feat.toLowerCase()),
      );

      let score = 0;
      if (workArea && features.length > 0) {
        if (categoryMatched) {
          score = 50 + Math.round((matchedFeatures.length / features.length) * 50);
        } else {
          score = Math.round((matchedFeatures.length / features.length) * 45);
        }
      } else if (workArea) {
        score = categoryMatched ? 100 : 0;
      } else if (features.length > 0) {
        score = Math.round((matchedFeatures.length / features.length) * 100);
      } else {
        score = tpl.source === 'captured' ? 90 : 80;
      }

      return {
        ...tpl,
        matchScore: score,
        matchedFeatures,
        categoryMatched,
      };
    });

    const filtered = evaluated.filter((tpl) => {
      if (workArea) {
        if (tpl.categoryMatched) return true;
        if (includeRelated && features.length > 0 && tpl.matchedFeatures.length > 0) {
          return true;
        }
        return false;
      }
      if (features.length > 0) {
        return tpl.matchedFeatures.length > 0;
      }
      return true;
    });

    filtered.sort((a, b) => {
      if (workArea && a.categoryMatched !== b.categoryMatched) {
        return a.categoryMatched ? -1 : 1;
      }
      if (features.length > 0 && b.matchedFeatures.length !== a.matchedFeatures.length) {
        return b.matchedFeatures.length - a.matchedFeatures.length;
      }
      if (b.matchScore !== a.matchScore) return b.matchScore - a.matchScore;
      if (a.source !== b.source) return a.source === 'captured' ? -1 : 1;
      return b.updatedAt.localeCompare(a.updatedAt);
    });

    return filtered;
  }

  getTemplateById(id: string): TemplateRecord | undefined {
    return this.db.templates.find((t) => t.id === id);
  }

  createTemplate(input: Omit<TemplateRecord, 'id' | 'createdAt' | 'updatedAt'>): TemplateRecord {
    const now = new Date().toISOString();
    const record: TemplateRecord = {
      ...input,
      id: `tpl-${crypto.randomUUID().slice(0, 8)}`,
      createdAt: now,
      updatedAt: now,
    };
    this.db.templates.unshift(record);
    this.persist();
    return record;
  }

  updateTemplate(id: string, patch: Partial<TemplateRecord>): TemplateRecord | null {
    const tpl = this.db.templates.find((t) => t.id === id);
    if (!tpl) return null;
    Object.assign(tpl, patch, { id: tpl.id, updatedAt: new Date().toISOString() });
    this.persist();
    return tpl;
  }

  deleteTemplate(id: string): boolean {
    const idx = this.db.templates.findIndex((t) => t.id === id);
    if (idx === -1) return false;
    this.db.templates.splice(idx, 1);
    this.persist();
    return true;
  }

  // Sites & Versions (F6, F8)
  listSitesForUser(userId: string): SiteRecord[] {
    return this.db.sites
      .filter((s) => s.userId === userId)
      .sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));
  }

  listAllSites(): SiteRecord[] {
    return [...this.db.sites].sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));
  }

  getSiteById(id: string): SiteRecord | undefined {
    return this.db.sites.find((s) => s.id === id);
  }

  getSiteBySubdomain(subdomain: string): SiteRecord | undefined {
    const normalized = subdomain.trim().toLowerCase();
    return this.db.sites.find((s) => s.subdomain.toLowerCase() === normalized && s.status === 'published');
  }

  slugifySubdomain(raw: string): string {
    const base = raw
      .toLowerCase()
      .replace(/[^a-z0-9-]+/g, '-')
      .replace(/-+/g, '-')
      .replace(/^-|-$/g, '')
      .slice(0, 42);
    const candidate = base || `site-${crypto.randomUUID().slice(0, 6)}`;
    const exists = this.db.sites.some((s) => s.subdomain.toLowerCase() === candidate);
    if (!exists) return candidate;
    return `${candidate}-${crypto.randomUUID().slice(0, 4)}`;
  }

  createSiteFromTemplate(input: {
    userId: string;
    userName: string;
    template: TemplateRecord | null;
    name: string;
    subdomain?: string;
    categoryName?: string;
    html?: string;
    css?: string;
  }): SiteRecord {
    const now = new Date().toISOString();
    const site: SiteRecord = {
      id: `site-${crypto.randomUUID().slice(0, 8)}`,
      userId: input.userId,
      sourceTemplateId: input.template?.id ?? null,
      name: input.name.trim(),
      subdomain: this.slugifySubdomain(input.subdomain || input.name),
      status: 'draft',
      categoryName: input.categoryName || input.template?.categoryName || 'Custom',
      html: input.html ?? input.template?.html ?? '<section style="padding:72px 24px;text-align:center;"><h1>New BlankSpace Site</h1><p>Drag blocks from the left panel to start building.</p></section>',
      css: input.css ?? input.template?.css ?? 'body{margin:0;font-family:sans-serif;color:#111318;}',
      projectData: input.template?.projectData ?? null,
      publishedAt: null,
      createdAt: now,
      updatedAt: now,
    };
    this.db.sites.unshift(site);
    this.createVersion({
      siteId: site.id,
      note: input.template ? `Created from "${input.template.name}"` : 'Created blank site',
      html: site.html,
      css: site.css,
      projectData: site.projectData ?? null,
      createdBy: input.userName,
    });
    this.persist();
    return site;
  }

  updateSite(
    id: string,
    patch: {
      name?: string;
      subdomain?: string;
      html?: string;
      css?: string;
      projectData?: Record<string, unknown> | null;
      pages?: SitePage[];
      sharedHeaderHtml?: string;
      sharedFooterHtml?: string;
      syncNav?: boolean;
      brandKit?: BrandKit | null;
      status?: 'draft' | 'published';
      publishedAt?: string | null;
      createVersionNote?: string;
      actorName?: string;
    },
  ): SiteRecord | null {
    const site = this.db.sites.find((s) => s.id === id);
    if (!site) return null;
    if (patch.name !== undefined && patch.name.trim()) site.name = patch.name.trim();
    if (patch.subdomain !== undefined && patch.subdomain.trim()) {
      const clean = patch.subdomain
        .toLowerCase()
        .replace(/[^a-z0-9-]+/g, '-')
        .replace(/^-|-$/g, '')
        .slice(0, 48);
      if (clean) {
        const conflict = this.db.sites.find((s) => s.id !== site.id && s.subdomain.toLowerCase() === clean);
        if (!conflict) {
          site.subdomain = clean;
        } else {
          throw new Error('SUBDOMAIN_TAKEN');
        }
      }
    }
    if (patch.html !== undefined) site.html = patch.html;
    if (patch.css !== undefined) site.css = patch.css;
    if (patch.projectData !== undefined) site.projectData = patch.projectData;
    if (patch.pages !== undefined) {
      site.pages = patch.pages;
      const home = patch.pages.find((p) => p.isHome) || patch.pages[0];
      if (home) {
        site.html = home.html;
        site.css = home.css;
        site.projectData = home.projectData ?? site.projectData;
      }
    }
    if (patch.sharedHeaderHtml !== undefined) site.sharedHeaderHtml = patch.sharedHeaderHtml;
    if (patch.sharedFooterHtml !== undefined) site.sharedFooterHtml = patch.sharedFooterHtml;
    if (patch.syncNav !== undefined) site.syncNav = patch.syncNav;
    if (patch.brandKit !== undefined) site.brandKit = patch.brandKit;
    if (patch.status !== undefined) site.status = patch.status;
    if (patch.publishedAt !== undefined) site.publishedAt = patch.publishedAt;
    site.updatedAt = new Date().toISOString();

    if (patch.createVersionNote) {
      this.createVersion({
        siteId: site.id,
        note: patch.createVersionNote,
        html: site.html,
        css: site.css,
        projectData: site.projectData ?? null,
        pages: site.pages ? JSON.parse(JSON.stringify(site.pages)) : undefined,
        brandKit: site.brandKit ? { ...site.brandKit } : null,
        createdBy: patch.actorName || 'User',
      });
    }
    this.persist();
    return site;
  }

  deleteSite(id: string): boolean {
    const idx = this.db.sites.findIndex((s) => s.id === id);
    if (idx === -1) return false;
    this.db.sites.splice(idx, 1);
    this.db.siteVersions = this.db.siteVersions.filter((v) => v.siteId !== id);
    this.persist();
    return true;
  }

  listVersions(siteId: string): SiteVersionRecord[] {
    return this.db.siteVersions
      .filter((v) => v.siteId === siteId)
      .sort((a, b) => b.versionNumber - a.versionNumber);
  }

  createVersion(input: {
    siteId: string;
    note: string;
    html: string;
    css: string;
    projectData?: Record<string, unknown> | null;
    pages?: SitePage[];
    brandKit?: BrandKit | null;
    createdBy: string;
  }): SiteVersionRecord {
    const existing = this.db.siteVersions.filter((v) => v.siteId === input.siteId);
    const maxNum = existing.reduce((max, v) => Math.max(max, v.versionNumber), 0);
    const ver: SiteVersionRecord = {
      id: `ver-${crypto.randomUUID().slice(0, 8)}`,
      siteId: input.siteId,
      versionNumber: maxNum + 1,
      note: input.note,
      html: input.html,
      css: input.css,
      projectData: input.projectData ?? null,
      pages: input.pages,
      brandKit: input.brandKit ?? null,
      createdAt: new Date().toISOString(),
      createdBy: input.createdBy,
    };
    this.db.siteVersions.unshift(ver);
    return ver;
  }

  restoreVersion(siteId: string, versionId: string, actorName: string): SiteRecord | null {
    const site = this.db.sites.find((s) => s.id === siteId);
    const ver = this.db.siteVersions.find((v) => v.id === versionId && v.siteId === siteId);
    if (!site || !ver) return null;
    site.html = ver.html;
    site.css = ver.css;
    site.projectData = ver.projectData ?? null;
    if (ver.pages) site.pages = JSON.parse(JSON.stringify(ver.pages));
    if (ver.brandKit !== undefined) site.brandKit = ver.brandKit ? { ...ver.brandKit } : null;
    site.updatedAt = new Date().toISOString();
    this.createVersion({
      siteId: site.id,
      note: `Restored from Version ${ver.versionNumber}`,
      html: ver.html,
      css: ver.css,
      projectData: ver.projectData ?? null,
      pages: site.pages ? JSON.parse(JSON.stringify(site.pages)) : undefined,
      brandKit: site.brandKit ? { ...site.brandKit } : null,
      createdBy: actorName,
    });
    this.persist();
    return site;
  }

  // Theme Presets (Brand Kit + Capture Studio)
  listThemes(userId?: string | null): ThemePreset[] {
    const saved = (this.db.themes || []).filter(
      (t) => !t.ownerId || (userId && t.ownerId === userId),
    );
    return [...saved, ...BUILTIN_THEME_PRESETS];
  }

  createTheme(input: Omit<ThemePreset, 'id' | 'createdAt'>): ThemePreset {
    if (!Array.isArray(this.db.themes)) this.db.themes = [];
    const theme: ThemePreset = {
      ...input,
      id: `theme-${crypto.randomUUID().slice(0, 8)}`,
      createdAt: new Date().toISOString(),
    };
    this.db.themes.unshift(theme);
    this.persist();
    return theme;
  }

  deleteTheme(id: string, userId: string, isAdmin: boolean): boolean {
    if (!Array.isArray(this.db.themes)) return false;
    const idx = this.db.themes.findIndex(
      (t) => t.id === id && (isAdmin || t.ownerId === userId),
    );
    if (idx === -1) return false;
    this.db.themes.splice(idx, 1);
    this.persist();
    return true;
  }

  // Media Library
  listMediaForUser(userId: string): MediaAsset[] {
    return (this.db.mediaAssets || [])
      .filter((m) => m.userId === userId)
      .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  }

  getMediaById(id: string): MediaAsset | undefined {
    return (this.db.mediaAssets || []).find((m) => m.id === id);
  }

  createMedia(input: Omit<MediaAsset, 'createdAt'>): MediaAsset {
    if (!Array.isArray(this.db.mediaAssets)) this.db.mediaAssets = [];
    const record: MediaAsset = {
      ...input,
      createdAt: new Date().toISOString(),
    };
    this.db.mediaAssets.unshift(record);
    this.persist();
    return record;
  }

  updateMedia(
    id: string,
    userId: string,
    isAdmin: boolean,
    patch: { name?: string; alt?: string; width?: number | null; height?: number | null; isLogo?: boolean },
  ): MediaAsset | null {
    if (!Array.isArray(this.db.mediaAssets)) return null;
    const asset = this.db.mediaAssets.find((m) => m.id === id);
    if (!asset) return null;
    if (asset.userId !== userId && !isAdmin) return null;
    if (patch.name !== undefined && patch.name.trim()) asset.name = patch.name.trim().slice(0, 100);
    if (patch.alt !== undefined) asset.alt = patch.alt.trim().slice(0, 200);
    if (patch.width !== undefined) asset.width = patch.width;
    if (patch.height !== undefined) asset.height = patch.height;
    if (patch.isLogo !== undefined) {
      if (patch.isLogo) {
        for (const m of this.db.mediaAssets) {
          if (m.userId === asset.userId) m.isLogo = false;
        }
      }
      asset.isLogo = patch.isLogo;
    }
    this.persist();
    return asset;
  }

  deleteMedia(id: string, userId: string, isAdmin: boolean): MediaAsset | null {
    if (!Array.isArray(this.db.mediaAssets)) return null;
    const idx = this.db.mediaAssets.findIndex((m) => m.id === id);
    if (idx === -1) return null;
    const asset = this.db.mediaAssets[idx];
    if (asset.userId !== userId && !isAdmin) return null;
    this.db.mediaAssets.splice(idx, 1);
    this.persist();
    return asset;
  }

  getAdminCredential(): AdminCredential | null {
    return this.db.adminCredential ?? null;
  }

  claimAdminCredential(username: string, password: string): AdminCredential | null {
    if (this.db.adminCredential) return null;
    const cred: AdminCredential = {
      username: username.trim(),
      passwordHash: hashPassword(password),
      claimedAt: new Date().toISOString(),
    };
    this.db.adminCredential = cred;
    this.persist();
    return cred;
  }
}

export const store = new BlankSpaceStore();
