import 'dotenv/config';
import express from 'express';
import path from 'node:path';
import fs from 'node:fs';
import { GoogleGenAI } from '@google/genai';
import { createServer as createViteServer } from 'vite';
import { replaceWithPlaceholders, sanitizeCss, sanitizeMarkup } from './server/sanitize.ts';
import { registerExtensionRoutes } from './server/routesExtensions.ts';
import crypto from 'node:crypto';
import {
  signAdminSessionToken,
  signSessionToken,
  store,
  toPublicUser,
  verifyAdminSessionToken,
  verifyPassword,
  verifySessionToken,
} from './server/store.ts';
import { composePageDocument, ensureSitePages, slugifyPageTitle } from './src/lib/multiPage.ts';
import type { BrandKit, SitePage, UserProfile } from './src/shared/types.ts';

declare global {
  namespace Express {
    interface Request {
      user?: UserProfile;
      admin?: { username: string; authVia: 'bearer' | 'cookie' };
    }
  }
}

const PORT = Number(process.env.PORT) || 3000;

function parseCookies(cookieHeader?: string): Record<string, string> {
  const result: Record<string, string> = {};
  if (!cookieHeader) return result;
  for (const part of cookieHeader.split(';')) {
    const idx = part.indexOf('=');
    if (idx === -1) continue;
    const key = part.slice(0, idx).trim();
    const val = decodeURIComponent(part.slice(idx + 1).trim());
    result[key] = val;
  }
  return result;
}

function getAuthenticatedUser(req: express.Request): UserProfile | undefined {
  const auth = req.headers.authorization;
  let token: string | undefined;
  if (auth && auth.startsWith('Bearer ')) {
    token = auth.slice(7).trim();
  } else {
    const cookies = parseCookies(req.headers.cookie);
    token = cookies.bs_session;
  }
  if (!token) return undefined;
  const uid = verifySessionToken(token);
  if (!uid) return undefined;
  const stored = store.findUserById(uid);
  return stored ? toPublicUser(stored) : undefined;
}

function getAuthenticatedAdmin(req: express.Request): { username: string; authVia: 'bearer' | 'cookie' } | undefined {
  const auth = req.headers.authorization;
  if (auth && auth.startsWith('Bearer ')) {
    const sub = verifyAdminSessionToken(auth.slice(7).trim());
    if (sub) return { username: sub, authVia: 'bearer' };
    return undefined;
  }
  const cookies = parseCookies(req.headers.cookie);
  const cookieToken = cookies.bs_admin_session;
  if (!cookieToken) return undefined;
  const sub = verifyAdminSessionToken(cookieToken);
  return sub ? { username: sub, authVia: 'cookie' } : undefined;
}

function setSessionCookie(res: express.Response, token: string): void {
  const isProd = process.env.NODE_ENV === 'production';
  const attrs = [
    `bs_session=${encodeURIComponent(token)}`,
    'Path=/',
    'HttpOnly',
    isProd ? 'SameSite=None' : 'SameSite=Lax',
    isProd ? 'Secure' : '',
    isProd ? 'Partitioned' : '',
    `Max-Age=${60 * 60 * 24 * 7}`,
  ].filter(Boolean);
  res.append('Set-Cookie', attrs.join('; '));
}

function clearSessionCookie(res: express.Response): void {
  res.append('Set-Cookie', 'bs_session=; Path=/; HttpOnly; Max-Age=0');
}

function setAdminSessionCookie(res: express.Response, token: string): void {
  const isProd = process.env.NODE_ENV === 'production';
  const attrs = [
    `bs_admin_session=${encodeURIComponent(token)}`,
    'Path=/',
    'HttpOnly',
    isProd ? 'SameSite=None' : 'SameSite=Lax',
    isProd ? 'Secure' : '',
    isProd ? 'Partitioned' : '',
    `Max-Age=${60 * 60 * 12}`,
  ].filter(Boolean);
  res.append('Set-Cookie', attrs.join('; '));
}

function clearAdminSessionCookie(res: express.Response): void {
  res.append('Set-Cookie', 'bs_admin_session=; Path=/; HttpOnly; Max-Age=0');
}

function timingSafeEqualStr(a: string, b: string): boolean {
  const aBuf = Buffer.from(a, 'utf8');
  const bBuf = Buffer.from(b, 'utf8');
  if (aBuf.length !== bBuf.length) return false;
  return crypto.timingSafeEqual(aBuf, bBuf);
}

function getEnvAdminConfig(): { envManaged: boolean; username: string; password: string } {
  const envPassword = process.env.ADMIN_PASSWORD || '';
  const envUsername = (process.env.ADMIN_USERNAME || '').trim() || 'admin';
  return { envManaged: Boolean(envPassword), username: envUsername, password: envPassword };
}

function isSameOriginMutation(req: express.Request): boolean {
  if (req.headers['x-requested-with']) return true;
  const origin = req.headers.origin;
  if (!origin || typeof origin !== 'string') return false;
  try {
    const originHost = new URL(origin).host.toLowerCase();
    const expectedHost = String(req.headers['x-forwarded-host'] || req.headers.host || '').split(',')[0].trim().toLowerCase();
    return Boolean(expectedHost && originHost === expectedHost);
  } catch {
    return false;
  }
}

const adminLoginAttempts = new Map<string, { count: number; resetAt: number }>();
const ADMIN_MAX_ATTEMPTS = 8;
const ADMIN_WINDOW_MS = 15 * 60 * 1000;

function checkAdminRateLimit(ip: string): boolean {
  const now = Date.now();
  const entry = adminLoginAttempts.get(ip);
  if (!entry || entry.resetAt <= now) return true;
  return entry.count < ADMIN_MAX_ATTEMPTS;
}

function recordAdminFailure(ip: string): void {
  const now = Date.now();
  const entry = adminLoginAttempts.get(ip);
  if (!entry || entry.resetAt <= now) {
    adminLoginAttempts.set(ip, { count: 1, resetAt: now + ADMIN_WINDOW_MS });
  } else {
    entry.count += 1;
  }
}

function clearAdminFailures(ip: string): void {
  adminLoginAttempts.delete(ip);
}

function getGeminiClient(): GoogleGenAI | null {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey || apiKey === 'MY_GEMINI_API_KEY') return null;
  return new GoogleGenAI({ apiKey });
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '10mb' }));

  app.use((req, _res, next) => {
    req.user = getAuthenticatedUser(req);
    req.admin = getAuthenticatedAdmin(req);
    next();
  });

  // Require auth middleware
  const requireAuth: express.RequestHandler = (req, res, next) => {
    if (!req.user) {
      res.status(401).json({ error: 'Please sign in to continue.' });
      return;
    }
    next();
  };

  const requireAdmin: express.RequestHandler = (req, res, next) => {
    if (!req.admin) {
      res.status(403).json({ error: 'Administrator sign-in required.' });
      return;
    }
    if (
      req.admin.authVia === 'cookie' &&
      ['POST', 'PUT', 'PATCH', 'DELETE'].includes(req.method) &&
      !isSameOriginMutation(req)
    ) {
      res.status(403).json({ error: 'Cross-origin admin request rejected.' });
      return;
    }
    next();
  };

  // --- Dedicated Admin Auth Routes (Username + Password) ---
  app.get('/api/admin/auth/status', (req, res) => {
    const envCfg = getEnvAdminConfig();
    const claimed = store.getAdminCredential();
    const configured = envCfg.envManaged || Boolean(claimed);
    res.json({
      configured,
      needsSetup: !configured,
      envManaged: envCfg.envManaged,
      authenticated: Boolean(req.admin),
      username: req.admin?.username ?? null,
    });
  });

  app.post('/api/admin/auth/setup', (req, res) => {
    const envCfg = getEnvAdminConfig();
    if (envCfg.envManaged || store.getAdminCredential()) {
      res.status(409).json({ error: 'Admin account is already configured.' });
      return;
    }
    const { username, password } = req.body ?? {};
    const cleanUser = typeof username === 'string' ? username.trim() : '';
    if (cleanUser.length < 3 || cleanUser.length > 40 || !/^[a-zA-Z0-9._@-]+$/.test(cleanUser)) {
      res.status(400).json({ error: 'Username must be 3–40 characters (letters, numbers, ., _, @, -).' });
      return;
    }
    if (typeof password !== 'string' || password.length < 8) {
      res.status(400).json({ error: 'Admin password must be at least 8 characters.' });
      return;
    }
    const cred = store.claimAdminCredential(cleanUser, password);
    if (!cred) {
      res.status(409).json({ error: 'Admin account was already claimed.' });
      return;
    }
    const token = signAdminSessionToken(cred.username);
    setAdminSessionCookie(res, token);
    res.status(201).json({ token, admin: { username: cred.username } });
  });

  app.post('/api/admin/auth/login', (req, res) => {
    const ip = String(req.headers['x-forwarded-for'] || req.socket.remoteAddress || 'local').split(',')[0].trim();
    if (!checkAdminRateLimit(ip)) {
      res.status(429).json({ error: 'Too many failed attempts. Please wait 15 minutes before trying again.' });
      return;
    }
    const envCfg = getEnvAdminConfig();
    const claimed = store.getAdminCredential();
    if (!envCfg.envManaged && !claimed) {
      res.status(403).json({ error: 'Admin credentials have not been set up yet.' });
      return;
    }
    const { username, password } = req.body ?? {};
    if (typeof username !== 'string' || typeof password !== 'string' || !username.trim() || !password) {
      res.status(400).json({ error: 'Username and password are required.' });
      return;
    }
    const normalizedInputUser = username.trim().toLowerCase();
    let valid = false;
    let resolvedUsername = '';

    if (envCfg.envManaged) {
      const userOk = timingSafeEqualStr(normalizedInputUser, envCfg.username.toLowerCase());
      const passOk = timingSafeEqualStr(password, envCfg.password);
      valid = userOk && passOk;
      resolvedUsername = envCfg.username;
    } else if (claimed) {
      const userOk = timingSafeEqualStr(normalizedInputUser, claimed.username.toLowerCase());
      const passOk = verifyPassword(password, claimed.passwordHash);
      valid = userOk && passOk;
      resolvedUsername = claimed.username;
    }

    if (!valid) {
      recordAdminFailure(ip);
      res.status(401).json({ error: 'Invalid admin username or password.' });
      return;
    }
    clearAdminFailures(ip);
    const token = signAdminSessionToken(resolvedUsername);
    setAdminSessionCookie(res, token);
    res.json({ token, admin: { username: resolvedUsername } });
  });

  app.post('/api/admin/auth/logout', (_req, res) => {
    clearAdminSessionCookie(res);
    res.json({ ok: true });
  });

  // --- Auth Routes (F1) ---
  app.get('/api/auth/me', (req, res) => {
    res.json({ user: req.user ?? null });
  });

  app.post('/api/auth/register', (req, res) => {
    const { name, email, password, workArea, requiredFeatures } = req.body ?? {};
    if (!name || typeof name !== 'string' || name.trim().length < 2) {
      res.status(400).json({ error: 'Please enter your full name.' });
      return;
    }
    if (!email || typeof email !== 'string' || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      res.status(400).json({ error: 'Please enter a valid email address.' });
      return;
    }
    if (!password || typeof password !== 'string' || password.length < 6) {
      res.status(400).json({ error: 'Password must be at least 6 characters.' });
      return;
    }
    if (store.findUserByEmail(email)) {
      res.status(409).json({ error: 'An account with that email already exists.' });
      return;
    }
    const user = store.createUser({
      name,
      email,
      password,
      workArea: typeof workArea === 'string' && workArea ? workArea : 'Small Business',
      requiredFeatures: Array.isArray(requiredFeatures) ? requiredFeatures : ['Services', 'Contact Form'],
      role: 'user',
    });
    const token = signSessionToken(user.id);
    setSessionCookie(res, token);
    res.status(201).json({ user: toPublicUser(user), token });
  });

  app.post('/api/auth/login', (req, res) => {
    const { email, password } = req.body ?? {};
    if (!email || !password || typeof email !== 'string' || typeof password !== 'string') {
      res.status(400).json({ error: 'Email and password are required.' });
      return;
    }
    const user = store.findUserByEmail(email);
    if (!user || !verifyPassword(password, user.passwordHash)) {
      res.status(401).json({ error: 'Incorrect email or password.' });
      return;
    }
    const token = signSessionToken(user.id);
    setSessionCookie(res, token);
    res.json({ user: toPublicUser(user), token });
  });

  app.post('/api/auth/logout', (_req, res) => {
    clearSessionCookie(res);
    res.json({ ok: true });
  });

  app.patch('/api/auth/profile', requireAuth, (req, res) => {
    const { name, workArea, requiredFeatures, newPassword } = req.body ?? {};
    const updated = store.updateUserProfile(req.user!.id, {
      name: typeof name === 'string' ? name : undefined,
      workArea: typeof workArea === 'string' ? workArea : undefined,
      requiredFeatures: Array.isArray(requiredFeatures) ? requiredFeatures : undefined,
      newPassword: typeof newPassword === 'string' ? newPassword : undefined,
    });
    if (!updated) {
      res.status(404).json({ error: 'Account not found.' });
      return;
    }
    res.json({ user: toPublicUser(updated) });
  });

  // --- Categories ---
  app.get('/api/categories', (_req, res) => {
    res.json({ categories: store.listCategories() });
  });

  app.post('/api/categories', requireAdmin, (req, res) => {
    const { name, description } = req.body ?? {};
    if (!name || typeof name !== 'string' || name.trim().length < 2) {
      res.status(400).json({ error: 'Category name is required.' });
      return;
    }
    const category = store.createCategory(name, typeof description === 'string' ? description : '');
    res.status(201).json({ category });
  });

  app.delete('/api/categories/:id', requireAdmin, (req, res) => {
    const ok = store.deleteCategory(req.params.id);
    if (!ok) {
      res.status(404).json({ error: 'Category not found.' });
      return;
    }
    res.json({ ok: true });
  });

  // --- Templates & Ranking (F3, F7) ---
  app.get('/api/templates', (req, res) => {
    const workArea = typeof req.query.workArea === 'string' ? req.query.workArea : '';
    const featuresParam = typeof req.query.features === 'string' ? req.query.features : '';
    const features = featuresParam ? featuresParam.split(',').map((s) => s.trim()).filter(Boolean) : [];
    const search = typeof req.query.search === 'string' ? req.query.search : '';
    const includeRelated = req.query.includeRelated === 'true';
    const scope = typeof req.query.scope === 'string' ? req.query.scope : '';
    const userId = req.user?.id ?? null;
    const isAdmin = Boolean(req.admin);

    const templates = store.listTemplates({
      userId,
      isAdmin,
      workArea,
      features,
      search,
      includeRelated,
      scope,
    });
    const { areaCounts, totalCount } = store.getAreaCounts({ userId, isAdmin });
    res.json({ templates, areaCounts, totalCount });
  });

  app.get('/api/templates/:id', (req, res) => {
    const tpl = store.getTemplateById(req.params.id);
    if (!tpl) {
      res.status(404).json({ error: 'Template not found.' });
      return;
    }
    if (tpl.source === 'captured' && tpl.ownerId !== req.user?.id && !req.admin) {
      res.status(403).json({ error: 'Private captured template.' });
      return;
    }
    res.json({ template: tpl });
  });

  app.post('/api/templates', requireAdmin, (req, res) => {
    const { name, categoryId, categoryName, audience, description, tags, accentColor, fontPairing, html, css, status } = req.body ?? {};
    if (!name || typeof name !== 'string' || !html || typeof html !== 'string') {
      res.status(400).json({ error: 'Template name and HTML markup are required.' });
      return;
    }
    const sanitized = sanitizeMarkup(html, typeof css === 'string' ? css : '');
    const slug = name
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '');
    const created = store.createTemplate({
      slug: `${slug}-${Date.now().toString(36).slice(-4)}`,
      name: name.trim(),
      categoryId: typeof categoryId === 'string' && categoryId ? categoryId : 'cat-small-biz',
      categoryName: typeof categoryName === 'string' && categoryName ? categoryName : 'Small Business',
      audience: typeof audience === 'string' ? audience.trim() : 'General websites',
      description: typeof description === 'string' ? description.trim() : '',
      tags: Array.isArray(tags) ? tags.filter((t): t is string => typeof t === 'string') : [],
      accentColor: typeof accentColor === 'string' ? accentColor : '#1D4ED8',
      fontPairing: typeof fontPairing === 'string' ? fontPairing : 'Bricolage Grotesque + DM Sans',
      source: 'builtin',
      ownerId: null,
      status: status === 'draft' ? 'draft' : 'published',
      html: sanitized.html,
      css: sanitized.css,
      projectData: null,
    });
    res.status(201).json({ template: created });
  });

  app.patch('/api/templates/:id', requireAdmin, (req, res) => {
    const existing = store.getTemplateById(req.params.id);
    if (!existing) {
      res.status(404).json({ error: 'Template not found.' });
      return;
    }
    const body = req.body ?? {};
    const sanitized =
      typeof body.html === 'string' || typeof body.css === 'string'
        ? sanitizeMarkup(
            typeof body.html === 'string' ? body.html : existing.html,
            typeof body.css === 'string' ? body.css : existing.css,
          )
        : null;

    const updated = store.updateTemplate(req.params.id, {
      ...(typeof body.name === 'string' ? { name: body.name.trim() } : {}),
      ...(typeof body.categoryId === 'string' ? { categoryId: body.categoryId } : {}),
      ...(typeof body.categoryName === 'string' ? { categoryName: body.categoryName } : {}),
      ...(typeof body.audience === 'string' ? { audience: body.audience } : {}),
      ...(typeof body.description === 'string' ? { description: body.description } : {}),
      ...(Array.isArray(body.tags) ? { tags: body.tags } : {}),
      ...(typeof body.accentColor === 'string' ? { accentColor: body.accentColor } : {}),
      ...(typeof body.fontPairing === 'string' ? { fontPairing: body.fontPairing } : {}),
      ...(body.status === 'draft' || body.status === 'published' ? { status: body.status } : {}),
      ...(sanitized ? { html: sanitized.html, css: sanitized.css } : {}),
    });
    res.json({ template: updated });
  });

  app.delete('/api/templates/:id', (req, res) => {
    const existing = store.getTemplateById(req.params.id);
    if (!existing) {
      res.status(404).json({ error: 'Template not found.' });
      return;
    }
    const isOwner = Boolean(
      req.user && existing.source === 'captured' && existing.ownerId === req.user.id,
    );
    if (!req.admin && !isOwner) {
      res.status(403).json({ error: 'Not authorized to delete this template.' });
      return;
    }
    store.deleteTemplate(req.params.id);
    res.json({ ok: true });
  });

  // --- AI Template Recommendation (F10) ---
  app.post('/api/ai/recommend', async (req, res) => {
    const prompt = typeof req.body?.description === 'string' ? req.body.description.trim() : '';
    if (!prompt || prompt.length < 5) {
      res.status(400).json({ error: 'Please describe the website you want to build.' });
      return;
    }

    const ai = getGeminiClient();
    if (!ai) {
      res.status(503).json({
        error: 'AI recommendations require a GEMINI_API_KEY configured in .env. You can still rank templates using the work area and feature selectors above.',
      });
      return;
    }

    const validCategories = store.listCategories().map((c) => c.name);
    const catalog = store
      .listTemplates({ userId: req.user?.id ?? null, isAdmin: false, scope: 'all' })
      .filter((t) => t.source === 'builtin')
      .map((t) => ({
        id: t.id,
        name: t.name,
        category: t.categoryName,
        tags: t.tags,
        description: t.description,
      }));
    const validIds = new Set(catalog.map((c) => c.id));

    try {
      const response = await ai.models.generateContent({
        model: 'gemini-3.5-flash-lite',
        contents: `User request: "${prompt}"\n\nAvailable templates:\n${JSON.stringify(catalog)}`,
        config: {
          systemInstruction: `You are the BlankSpace template recommender. First pick the single most accurate category from this exact list: ${JSON.stringify(validCategories)}. Then rank up to 6 templates from the provided catalog that genuinely match the user request (prefer templates in that exact category). Only return template IDs present in the catalog. Give each match a concise, practical one-sentence reason.`,
          responseMimeType: 'application/json',
          responseSchema: {
            type: 'object',
            properties: {
              suggestedWorkArea: { type: 'string' },
              suggestedFeatures: { type: 'array', items: { type: 'string' } },
              recommendations: {
                type: 'array',
                items: {
                  type: 'object',
                  properties: {
                    templateId: { type: 'string' },
                    score: { type: 'number' },
                    reason: { type: 'string' },
                  },
                  required: ['templateId', 'score', 'reason'],
                },
              },
            },
            required: ['suggestedWorkArea', 'suggestedFeatures', 'recommendations'],
          },
        },
      });

      const rawText = response.text?.trim() || '{}';
      const parsed = JSON.parse(rawText) as {
        suggestedWorkArea?: string;
        suggestedFeatures?: string[];
        recommendations?: Array<{ templateId: string; score: number; reason: string }>;
      };
      const matchedCategory = validCategories.find(
        (c) => c.toLowerCase() === String(parsed.suggestedWorkArea || '').trim().toLowerCase(),
      );
      const validRecommendations = Array.isArray(parsed.recommendations)
        ? parsed.recommendations
            .filter((r) => r && validIds.has(r.templateId))
            .slice(0, 6)
        : [];
      res.json({
        suggestedWorkArea: matchedCategory || '',
        suggestedFeatures: Array.isArray(parsed.suggestedFeatures) ? parsed.suggestedFeatures : [],
        recommendations: validRecommendations,
      });
    } catch (err) {
      console.error('Gemini recommendation failed:', err);
      res.status(502).json({
        error: 'Could not reach the recommendation service right now. Please try again in a moment.',
      });
    }
  });

  // --- User Sites & Versions (F6, F8) ---
  app.get('/api/sites', requireAuth, (req, res) => {
    const sites = store.listSitesForUser(req.user!.id);
    const enriched = sites.map((s) => ({
      ...s,
      versionCount: store.listVersions(s.id).length,
    }));
    res.json({ sites: enriched });
  });

  app.post('/api/sites', requireAuth, (req, res) => {
    const { templateId, name, subdomain } = req.body ?? {};
    const template = typeof templateId === 'string' ? store.getTemplateById(templateId) ?? null : null;
    if (template && template.source === 'captured' && template.ownerId !== req.user!.id && req.user!.role !== 'admin') {
      res.status(403).json({ error: 'Cannot access another user’s private capture.' });
      return;
    }
    const siteName =
      typeof name === 'string' && name.trim()
        ? name.trim()
        : template
          ? `${template.name} Copy`
          : 'Untitled Site';
    const site = store.createSiteFromTemplate({
      userId: req.user!.id,
      userName: req.user!.name,
      template,
      name: siteName,
      subdomain: typeof subdomain === 'string' ? subdomain : undefined,
    });
    res.status(201).json({ site });
  });

  app.get('/api/sites/:id', requireAuth, (req, res) => {
    const site = store.getSiteById(req.params.id);
    if (!site) {
      res.status(404).json({ error: 'Site not found.' });
      return;
    }
    if (site.userId !== req.user!.id && req.user!.role !== 'admin') {
      res.status(403).json({ error: 'You do not have access to this site.' });
      return;
    }
    res.json({ site, versions: store.listVersions(site.id) });
  });

  const sanitizePagesPayload = (rawPages: unknown): SitePage[] | undefined => {
    if (!Array.isArray(rawPages)) return undefined;
    const seenSlugs = new Set<string>();
    const out: SitePage[] = [];
    rawPages.slice(0, 25).forEach((p, idx) => {
      if (!p || typeof p !== 'object') return;
      const rec = p as Record<string, unknown>;
      const title = typeof rec.title === 'string' && rec.title.trim() ? rec.title.trim().slice(0, 50) : idx === 0 ? 'Home' : `Page ${idx + 1}`;
      let slug = typeof rec.slug === 'string' && rec.slug.trim() ? slugifyPageTitle(rec.slug) : idx === 0 ? 'index' : slugifyPageTitle(title);
      if (idx === 0 && rec.isHome) slug = 'index';
      while (seenSlugs.has(slug)) {
        slug = `${slug}-${out.length + 1}`;
      }
      seenSlugs.add(slug);
      const safe = sanitizeMarkup(
        typeof rec.html === 'string' ? rec.html : '',
        typeof rec.css === 'string' ? rec.css : '',
      );
      out.push({
        id: typeof rec.id === 'string' && rec.id.trim() ? rec.id.trim().slice(0, 40) : `page-${idx + 1}`,
        slug,
        title,
        isHome: idx === 0 ? true : Boolean(rec.isHome && !out.some((x) => x.isHome)),
        showInNav: rec.showInNav !== false,
        html: safe.html,
        css: safe.css,
        projectData: rec.projectData && typeof rec.projectData === 'object' ? (rec.projectData as Record<string, unknown>) : null,
      });
    });
    return out.length > 0 ? out : undefined;
  };

  const sanitizeBrandKitPayload = (raw: unknown): BrandKit | null | undefined => {
    if (raw === undefined) return undefined;
    if (raw === null) return null;
    if (typeof raw !== 'object') return undefined;
    const k = raw as Record<string, unknown>;
    const hex = (v: unknown, fb: string) => (typeof v === 'string' && /^#[0-9a-fA-F]{3,8}$/.test(v.trim()) ? v.trim() : fb);
    const font = (v: unknown, fb: string) => (typeof v === 'string' && v.trim() ? v.replace(/['"<>;{}]/g, '').trim().slice(0, 60) : fb);
    const logoUrl =
      typeof k.logoUrl === 'string' && /^(https?:\/\/|\/api\/media\/)/i.test(k.logoUrl.trim())
        ? k.logoUrl.trim().slice(0, 300)
        : undefined;
    return {
      themeId: typeof k.themeId === 'string' ? k.themeId.slice(0, 60) : undefined,
      primary: hex(k.primary, '#1D4ED8'),
      secondary: hex(k.secondary, '#0F172A'),
      surface: hex(k.surface, '#F8F9FA'),
      ink: hex(k.ink, '#111318'),
      muted: hex(k.muted, '#525866'),
      headingFont: font(k.headingFont, 'Bricolage Grotesque'),
      bodyFont: font(k.bodyFont, 'DM Sans'),
      logoUrl,
      logoAlt: typeof k.logoAlt === 'string' ? k.logoAlt.trim().slice(0, 120) : undefined,
      applyToAllPages: k.applyToAllPages !== false,
    };
  };

  app.patch('/api/sites/:id', requireAuth, (req, res) => {
    const existing = store.getSiteById(req.params.id);
    if (!existing) {
      res.status(404).json({ error: 'Site not found.' });
      return;
    }
    if (existing.userId !== req.user!.id && req.user!.role !== 'admin') {
      res.status(403).json({ error: 'You do not have access to this site.' });
      return;
    }
    const {
      name,
      subdomain,
      html,
      css,
      projectData,
      pages,
      sharedHeaderHtml,
      sharedFooterHtml,
      syncNav,
      brandKit,
      versionNote,
    } = req.body ?? {};
    const sanitized =
      typeof html === 'string' || typeof css === 'string'
        ? sanitizeMarkup(
            typeof html === 'string' ? html : existing.html,
            typeof css === 'string' ? css : existing.css,
          )
        : null;
    const cleanPages = sanitizePagesPayload(pages);
    const cleanHeader = typeof sharedHeaderHtml === 'string' ? sanitizeMarkup(sharedHeaderHtml, '').html : undefined;
    const cleanFooter = typeof sharedFooterHtml === 'string' ? sanitizeMarkup(sharedFooterHtml, '').html : undefined;
    const cleanBrandKit = sanitizeBrandKitPayload(brandKit);
    try {
      const updated = store.updateSite(existing.id, {
        name: typeof name === 'string' ? name : undefined,
        subdomain: typeof subdomain === 'string' ? subdomain : undefined,
        html: sanitized?.html,
        css: sanitized?.css,
        projectData: projectData && typeof projectData === 'object' ? projectData : undefined,
        pages: cleanPages,
        sharedHeaderHtml: cleanHeader,
        sharedFooterHtml: cleanFooter,
        syncNav: typeof syncNav === 'boolean' ? syncNav : undefined,
        brandKit: cleanBrandKit,
        createVersionNote: typeof versionNote === 'string' && versionNote.trim() ? versionNote.trim() : undefined,
        actorName: req.user!.name,
      });
      res.json({ site: updated, versions: store.listVersions(existing.id) });
    } catch (err) {
      if (err instanceof Error && err.message === 'SUBDOMAIN_TAKEN') {
        res.status(409).json({ error: 'That subdomain is already in use. Please choose another.' });
        return;
      }
      res.status(500).json({ error: 'Failed to save site.' });
    }
  });

  app.post('/api/sites/:id/publish', requireAuth, (req, res) => {
    const existing = store.getSiteById(req.params.id);
    if (!existing) {
      res.status(404).json({ error: 'Site not found.' });
      return;
    }
    if (existing.userId !== req.user!.id && req.user!.role !== 'admin') {
      res.status(403).json({ error: 'You do not have access to this site.' });
      return;
    }
    const { subdomain, html, css, projectData, pages, sharedHeaderHtml, sharedFooterHtml, syncNav, brandKit } = req.body ?? {};
    const sanitized = sanitizeMarkup(
      typeof html === 'string' ? html : existing.html,
      typeof css === 'string' ? css : existing.css,
    );
    const cleanPages = sanitizePagesPayload(pages);
    const cleanHeader = typeof sharedHeaderHtml === 'string' ? sanitizeMarkup(sharedHeaderHtml, '').html : undefined;
    const cleanFooter = typeof sharedFooterHtml === 'string' ? sanitizeMarkup(sharedFooterHtml, '').html : undefined;
    const cleanBrandKit = sanitizeBrandKitPayload(brandKit);
    try {
      const updated = store.updateSite(existing.id, {
        subdomain: typeof subdomain === 'string' ? subdomain : existing.subdomain,
        html: sanitized.html,
        css: sanitized.css,
        projectData: projectData && typeof projectData === 'object' ? projectData : existing.projectData,
        pages: cleanPages ?? existing.pages,
        sharedHeaderHtml: cleanHeader ?? existing.sharedHeaderHtml,
        sharedFooterHtml: cleanFooter ?? existing.sharedFooterHtml,
        syncNav: typeof syncNav === 'boolean' ? syncNav : existing.syncNav,
        brandKit: cleanBrandKit !== undefined ? cleanBrandKit : existing.brandKit,
        status: 'published',
        publishedAt: new Date().toISOString(),
        createVersionNote: `Published to ${typeof subdomain === 'string' && subdomain.trim() ? subdomain.trim() : existing.subdomain}.blankspace.app`,
        actorName: req.user!.name,
      });
      res.json({ site: updated, versions: store.listVersions(existing.id) });
    } catch (err) {
      if (err instanceof Error && err.message === 'SUBDOMAIN_TAKEN') {
        res.status(409).json({ error: 'That subdomain is already taken. Try a different name.' });
        return;
      }
      res.status(500).json({ error: 'Could not publish site.' });
    }
  });

  app.delete('/api/sites/:id', requireAuth, (req, res) => {
    const existing = store.getSiteById(req.params.id);
    if (!existing) {
      res.status(404).json({ error: 'Site not found.' });
      return;
    }
    if (existing.userId !== req.user!.id && req.user!.role !== 'admin') {
      res.status(403).json({ error: 'You do not have access to this site.' });
      return;
    }
    store.deleteSite(existing.id);
    res.json({ ok: true });
  });

  app.get('/api/sites/:id/versions', requireAuth, (req, res) => {
    const existing = store.getSiteById(req.params.id);
    if (!existing) {
      res.status(404).json({ error: 'Site not found.' });
      return;
    }
    if (existing.userId !== req.user!.id && req.user!.role !== 'admin') {
      res.status(403).json({ error: 'Access denied.' });
      return;
    }
    res.json({ versions: store.listVersions(existing.id) });
  });

  app.post('/api/sites/:id/versions/:versionId/restore', requireAuth, (req, res) => {
    const existing = store.getSiteById(req.params.id);
    if (!existing) {
      res.status(404).json({ error: 'Site not found.' });
      return;
    }
    if (existing.userId !== req.user!.id && req.user!.role !== 'admin') {
      res.status(403).json({ error: 'Access denied.' });
      return;
    }
    const restored = store.restoreVersion(existing.id, req.params.versionId, req.user!.name);
    if (!restored) {
      res.status(404).json({ error: 'Version not found.' });
      return;
    }
    res.json({ site: restored, versions: store.listVersions(existing.id) });
  });

  // --- Chrome Extension Capture Intake (E6, E7, E8) ---
  app.use('/api/extension/capture', (req, res, next) => {
    const origin = req.headers.origin;
    if (typeof origin === 'string' && origin.startsWith('chrome-extension://')) {
      res.setHeader('Access-Control-Allow-Origin', origin);
      res.setHeader('Access-Control-Allow-Credentials', 'true');
      res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
      res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
      res.setHeader('Vary', 'Origin');
    }
    if (req.method === 'OPTIONS') {
      res.status(204).end();
      return;
    }
    next();
  });

  app.post('/api/extension/fetch-url', async (req, res) => {
    const rawUrl = typeof req.body?.url === 'string' ? req.body.url.trim() : '';
    if (!rawUrl) {
      res.status(400).json({ error: 'Please enter a website URL.' });
      return;
    }

    let parsedUrl: URL;
    try {
      parsedUrl = new URL(/^https?:\/\//i.test(rawUrl) ? rawUrl : `https://${rawUrl}`);
    } catch {
      res.status(400).json({ error: 'Invalid URL format.' });
      return;
    }

    if (parsedUrl.protocol !== 'http:' && parsedUrl.protocol !== 'https:') {
      res.status(400).json({ error: 'Only HTTP and HTTPS URLs are supported.' });
      return;
    }

    const host = parsedUrl.hostname.toLowerCase();
    if (
      host === 'localhost' ||
      host === '::1' ||
      host === '0.0.0.0' ||
      /^127\./.test(host) ||
      /^10\./.test(host) ||
      /^192\.168\./.test(host) ||
      /^169\.254\./.test(host) ||
      /^172\.(1[6-9]|2\d|3[0-1])\./.test(host) ||
      host.endsWith('.local')
    ) {
      res.status(400).json({ error: 'Private or local network URLs cannot be fetched.' });
      return;
    }

    try {
      const pageRes = await fetch(parsedUrl.href, {
        headers: {
          'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0.0.0 Safari/537.36',
          Accept: 'text/html,application/xhtml+xml',
        },
        signal: AbortSignal.timeout(10000),
      });
      if (!pageRes.ok) {
        res.status(502).json({ error: `Target site returned HTTP ${pageRes.status}.` });
        return;
      }

      const rawPage = await pageRes.text();
      const titleMatch = rawPage.match(/<title[^>]*>([\s\S]*?)<\/title>/i);
      const title = titleMatch ? titleMatch[1].replace(/\s+/g, ' ').trim() : parsedUrl.hostname;

      const bodyMatch = rawPage.match(/<body([^>]*)>([\s\S]*?)<\/body>/i);
      const bodyAttrs = bodyMatch?.[1] || '';
      const bodyClassMatch = bodyAttrs.match(/class=(["'])([^"']+)\1/i);
      let bodyHtml = bodyMatch ? bodyMatch[2] : rawPage;
      if (bodyClassMatch?.[2]) {
        bodyHtml = `<div class="${bodyClassMatch[2]}">${bodyHtml}</div>`;
      }

      // Resolve relative src/href/poster attributes to absolute URLs
      bodyHtml = bodyHtml.replace(
        /\b(src|href|poster)=(["'])([^"']+)\2/gi,
        (full, attr, quote, val) => {
          if (
            val.startsWith('#') ||
            val.startsWith('data:') ||
            val.startsWith('mailto:') ||
            val.startsWith('tel:') ||
            /^https?:\/\//i.test(val)
          ) {
            return full;
          }
          try {
            return `${attr}=${quote}${new URL(val, parsedUrl.href).href}${quote}`;
          } catch {
            return full;
          }
        },
      );

      // Extract inline <style> blocks
      const cssParts: string[] = [];
      const styleRegex = /<style[^>]*>([\s\S]*?)<\/style>/gi;
      let sm: RegExpExecArray | null;
      while ((sm = styleRegex.exec(rawPage)) !== null) {
        if (sm[1].trim()) cssParts.push(sm[1]);
      }

      // Fetch up to 8 linked stylesheets (skipping consent/ad scripts)
      const linkHrefs: string[] = [];
      const linkRegex = /<link[^>]+rel=["'][^"']*stylesheet[^"']*["'][^>]*>/gi;
      let lm: RegExpExecArray | null;
      while ((lm = linkRegex.exec(rawPage)) !== null && linkHrefs.length < 8) {
        const hrefMatch = lm[0].match(/href=(["'])([^"']+)\1/i);
        if (hrefMatch?.[2] && !/snigel|onetrust|cookiebot|doubleclick|googlesyndication/i.test(hrefMatch[2])) {
          try {
            linkHrefs.push(new URL(hrefMatch[2], parsedUrl.href).href);
          } catch {
            // ignore invalid stylesheet URL
          }
        }
      }

      const fetchedCss = await Promise.all(
        linkHrefs.map(async (cssUrl) => {
          try {
            const cr = await fetch(cssUrl, { signal: AbortSignal.timeout(5000) });
            if (!cr.ok) return '';
            const text = await cr.text();
            return text.slice(0, 150000);
          } catch {
            return '';
          }
        }),
      );
      for (const c of fetchedCss) {
        if (c) cssParts.push(c);
      }

      const combinedCss = cssParts.join('\n').slice(0, 400000);
      const report = sanitizeMarkup(bodyHtml, combinedCss);

      res.json({
        title,
        url: parsedUrl.href,
        html: report.html,
        css: report.css,
        sanitizationSummary: {
          removedScripts: report.removedScripts,
          removedHandlers: report.removedHandlers,
          strippedFormValues: report.strippedFormValues,
        },
      });
    } catch (err) {
      res.status(502).json({
        error: err instanceof Error ? `Failed to fetch URL: ${err.message}` : 'Failed to fetch URL.',
      });
    }
  });

  app.post('/api/extension/capture', requireAuth, (req, res) => {
    const {
      name,
      html,
      css,
      sourceUrl,
      replacePlaceholders,
      permissionConfirmed,
      accentColor,
      fontPairing,
      tags,
    } = req.body ?? {};

    if (!permissionConfirmed) {
      res.status(400).json({ error: 'Please confirm you have permission to use this design reference before saving.' });
      return;
    }
    if (!html || typeof html !== 'string' || !html.trim()) {
      res.status(400).json({ error: 'Captured section HTML is required.' });
      return;
    }

    const report = sanitizeMarkup(html, typeof css === 'string' ? css : '');
    const finalHtml = replacePlaceholders ? replaceWithPlaceholders(report.html) : report.html;
    const tplName = typeof name === 'string' && name.trim() ? name.trim() : 'Captured Section';
    const slug = `captured-${tplName.toLowerCase().replace(/[^a-z0-9]+/g, '-')}-${Date.now().toString(36).slice(-4)}`;

    const template = store.createTemplate({
      slug,
      name: tplName,
      categoryId: 'cat-creative',
      categoryName: 'Captured Library',
      audience: sourceUrl ? `Captured from ${String(sourceUrl).slice(0, 60)}` : 'Captured section',
      description: 'Private sanitized section capture converted into an editable GrapesJS template.',
      tags: Array.isArray(tags) ? tags : ['Captured Section'],
      accentColor: typeof accentColor === 'string' ? accentColor : '#1D4ED8',
      fontPairing: typeof fontPairing === 'string' ? fontPairing : 'DM Sans',
      source: 'captured',
      ownerId: req.user!.id,
      status: 'published',
      html: finalHtml,
      css: sanitizeCss(report.css),
      projectData: null,
    });

    res.status(201).json({
      template,
      sanitizationSummary: {
        removedScripts: report.removedScripts,
        removedHandlers: report.removedHandlers,
        strippedFormValues: report.strippedFormValues,
      },
    });
  });

  // --- Admin Users & Sites Overview (F7) ---
  app.get('/api/admin/users', requireAdmin, (_req, res) => {
    res.json({ users: store.listUsers() });
  });

  app.get('/api/admin/sites', requireAdmin, (_req, res) => {
    const userMap = new Map(store.listUsers().map((u) => [u.id, u]));
    const sites = store.listAllSites().map((s) => {
      const owner = userMap.get(s.userId);
      return {
        id: s.id,
        name: s.name,
        subdomain: s.subdomain,
        status: s.status,
        categoryName: s.categoryName,
        userId: s.userId,
        ownerName: owner?.name || (s.userId === 'user-admin' ? 'Admin' : s.userId),
        ownerEmail: owner?.email || '',
        updatedAt: s.updatedAt,
        publishedAt: s.publishedAt,
      };
    });
    res.json({ sites });
  });

  // --- Theme Presets, Media Library & Direct Hosting Deploy ---
  registerExtensionRoutes(app, requireAuth);

  // --- Live Published Subdomain Route (Multi-Page + Brand Kit) ---
  const renderPublishedPage = (req: express.Request, res: express.Response) => {
    const site = store.getSiteBySubdomain(req.params.subdomain);
    if (!site) {
      res.status(404).type('html').send(`<!doctype html><html><head><meta charset="utf-8"/><title>Site Not Found — BlankSpace</title><style>body{font-family:system-ui,sans-serif;display:grid;place-items:center;min-height:100vh;margin:0;background:#f8f9fa;color:#111318}.box{max-width:420px;text-align:center;padding:32px;background:#fff;border:1px solid #e4e7ec;border-radius:12px}a{color:#1d4ed8;text-decoration:none;font-weight:600}</style></head><body><div class="box"><h1>Subdomain not published</h1><p>No published site is currently active at <strong>${req.params.subdomain.replace(/[^a-z0-9-]/gi, '')}.blankspace.app</strong>.</p><a href="/">Back to BlankSpace</a></div></body></html>`);
      return;
    }
    const pages = ensureSitePages(site);
    const requestedSlug = typeof req.params.pageSlug === 'string' ? req.params.pageSlug.toLowerCase() : '';
    const page = requestedSlug
      ? pages.find((p) => p.slug.toLowerCase() === requestedSlug)
      : pages.find((p) => p.isHome) || pages[0];
    if (!page) {
      res.status(404).type('html').send(`<!doctype html><html><head><meta charset="utf-8"/><title>Page Not Found</title></head><body style="font-family:system-ui,sans-serif;padding:48px;text-align:center;"><h1>Page not found</h1><a href="/s/${site.subdomain}">Return to ${site.name.replace(/[<>&"']/g, '')}</a></body></html>`);
      return;
    }
    const composed = composePageDocument({
      siteName: site.name,
      pages,
      page,
      brandKit: site.brandKit,
      sharedHeaderHtml: site.sharedHeaderHtml,
      sharedFooterHtml: site.sharedFooterHtml,
      syncNav: site.syncNav,
      mode: 'published',
      subdomain: site.subdomain,
    });
    const safeReport = sanitizeMarkup(composed.html, composed.css);
    const title = (pages.length > 1 ? `${page.title} — ${site.name}` : site.name).replace(/[<>&"']/g, '');
    const bsLink = safeReport.html.includes('data-bs-framework="bootstrap6"')
      ? '<link rel="stylesheet" href="/vendor/bootstrap6.min.css" />'
      : safeReport.html.includes('data-bs-framework="bootstrap3"')
        ? '<link rel="stylesheet" href="/vendor/bootstrap3.min.css" />'
        : '';
    res
      .setHeader(
        'Content-Security-Policy',
        "default-src 'self' https://fonts.googleapis.com https://fonts.gstatic.com https://raw.githubusercontent.com https://cdn.jsdelivr.net data: 'unsafe-inline'; img-src 'self' https: data:; media-src 'self' https: data:; frame-src https://www.youtube-nocookie.com https://www.youtube.com https://player.vimeo.com https://www.openstreetmap.org; script-src 'none';",
      )
      .type('html')
      .send(`<!doctype html><html lang="en"><head><meta charset="UTF-8"/><meta name="viewport" content="width=device-width,initial-scale=1.0"/><title>${title}</title><link rel="preconnect" href="https://fonts.googleapis.com"/><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin/><link href="${composed.fontsHref}" rel="stylesheet"/>${bsLink}<style>${safeReport.css}</style></head><body>${safeReport.html}</body></html>`);
  };

  app.get('/s/:subdomain', renderPublishedPage);
  app.get('/s/:subdomain/:pageSlug', renderPublishedPage);

  // --- Vite Dev Middleware / Static Prod ---
  const isProd = process.env.NODE_ENV === 'production';
  if (!isProd) {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(process.cwd(), 'dist');
    if (fs.existsSync(distPath)) {
      app.use(express.static(distPath));
      app.get('*', (_req, res) => {
        res.sendFile(path.join(distPath, 'index.html'));
      });
    }
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`BlankSpace running on http://localhost:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Server failed to start:', err);
  process.exit(1);
});
