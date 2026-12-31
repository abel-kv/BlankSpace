import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import express, { type Express, type Request, type Response, type NextFunction } from 'express';
import { composePageDocument, ensureSitePages, slugifyPageTitle } from '../src/lib/multiPage.ts';
import type { SiteRecord } from '../src/shared/types.ts';
import { sanitizeMarkup } from './sanitize.ts';
import { store } from './store.ts';

const UPLOAD_DIR = path.resolve(process.cwd(), 'data', 'uploads');
const MAX_UPLOAD_BYTES = 5 * 1024 * 1024; // 5 MB

const ALLOWED_IMAGE_MIMES: Record<string, string> = {
  'image/png': 'png',
  'image/jpeg': 'jpg',
  'image/jpg': 'jpg',
  'image/webp': 'webp',
  'image/gif': 'gif',
  'image/svg+xml': 'svg',
};

const HEX_COLOR_RX = /^#[0-9a-fA-F]{3,8}$/;

function safeHex(val: unknown, fallback: string): string {
  return typeof val === 'string' && HEX_COLOR_RX.test(val.trim()) ? val.trim() : fallback;
}

function safeFontName(val: unknown, fallback: string): string {
  if (typeof val !== 'string') return fallback;
  const cleaned = val.replace(/['"<>;{}]/g, '').trim().slice(0, 60);
  return cleaned || fallback;
}

function resolveUploadPath(filename: string): string | null {
  const safeName = path.basename(filename);
  const resolved = path.resolve(UPLOAD_DIR, safeName);
  if (!resolved.startsWith(UPLOAD_DIR + path.sep)) return null;
  return resolved;
}

function buildStaticBundleFiles(site: SiteRecord): Array<{ path: string; content: string }> {
  const pages = ensureSitePages(site);
  const homePage = pages.find((p) => p.isHome) || pages[0];
  const files: Array<{ path: string; content: string }> = [];
  const cssParts: string[] = [];

  for (const page of pages) {
    const composed = composePageDocument({
      siteName: site.name,
      pages,
      page,
      brandKit: site.brandKit,
      sharedHeaderHtml: site.sharedHeaderHtml,
      sharedFooterHtml: site.sharedFooterHtml,
      syncNav: site.syncNav,
      mode: 'export',
    });
    const safeReport = sanitizeMarkup(composed.html, composed.css);
    const filename = page.id === homePage?.id ? 'index.html' : `${slugifyPageTitle(page.slug)}.html`;
    const safeTitle = `${page.title} — ${site.name}`.replace(/[<>&"']/g, '');
    const bsLink = safeReport.html.includes('data-bs-framework="bootstrap6"')
      ? '\n  <link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/bootstrap@5.3.3/dist/css/bootstrap.min.css" />'
      : safeReport.html.includes('data-bs-framework="bootstrap3"')
        ? '\n  <link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/bootstrap@3.4.1/dist/css/bootstrap.min.css" />'
        : '';
    const pageHtml = `<!doctype html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>${safeTitle}</title>
  <link rel="preconnect" href="https://fonts.googleapis.com" />
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
  <link href="${composed.fontsHref}" rel="stylesheet" />${bsLink}
  <link rel="stylesheet" href="./styles.css" />
</head>
<body>
${safeReport.html}
</body>
</html>`;
    files.push({ path: filename, content: pageHtml });
    cssParts.push(`/* --- ${page.title} (${filename}) --- */\n${safeReport.css}`);
  }

  files.push({ path: 'styles.css', content: cssParts.join('\n\n') });
  files.push({
    path: 'netlify.toml',
    content: `[build]\n  publish = "."\n\n[[headers]]\n  for = "/*"\n  [headers.values]\n    X-Content-Type-Options = "nosniff"\n`,
  });
  files.push({
    path: 'vercel.json',
    content: JSON.stringify({ cleanUrls: true, trailingSlash: false }, null, 2),
  });
  files.push({
    path: '.nojekyll',
    content: '',
  });
  files.push({
    path: 'README.md',
    content: `# ${site.name}\n\nExported from BlankSpace (${pages.length} page${pages.length === 1 ? '' : 's'}).\n`,
  });

  return files;
}

function getDeployToken(provider: 'github' | 'netlify' | 'vercel', bodyToken?: unknown): string {
  const fromBody = typeof bodyToken === 'string' && bodyToken.trim() ? bodyToken.trim() : '';
  if (fromBody) return fromBody;
  if (provider === 'github') return (process.env.GITHUB_TOKEN || '').trim();
  if (provider === 'netlify') return (process.env.NETLIFY_AUTH_TOKEN || '').trim();
  return (process.env.VERCEL_TOKEN || '').trim();
}

export function registerExtensionRoutes(
  app: Express,
  requireAuth: (req: Request, res: Response, next: NextFunction) => void,
): void {
  fs.mkdirSync(UPLOAD_DIR, { recursive: true });

  // --- Theme Presets (Brand Kit & Capture Studio) ---
  app.get('/api/themes', (req, res) => {
    res.json({ themes: store.listThemes(req.user?.id ?? null) });
  });

  app.post('/api/themes', requireAuth, (req, res) => {
    const { name, primary, secondary, surface, ink, muted, headingFont, bodyFont, source } = req.body ?? {};
    if (!name || typeof name !== 'string' || !name.trim()) {
      res.status(400).json({ error: 'Theme name is required.' });
      return;
    }
    const created = store.createTheme({
      name: name.trim().slice(0, 60),
      source: 'captured',
      ownerId: req.user!.id,
      primary: safeHex(primary, '#1D4ED8'),
      secondary: safeHex(secondary, '#0F172A'),
      surface: safeHex(surface, '#F8F9FA'),
      ink: safeHex(ink, '#111318'),
      muted: safeHex(muted, '#525866'),
      headingFont: safeFontName(headingFont, 'Bricolage Grotesque'),
      bodyFont: safeFontName(bodyFont, 'DM Sans'),
    });
    res.status(201).json({ theme: created });
  });

  app.delete('/api/themes/:id', requireAuth, (req, res) => {
    const ok = store.deleteTheme(req.params.id, req.user!.id, req.user!.role === 'admin');
    if (!ok) {
      res.status(404).json({ error: 'Theme not found or cannot be deleted.' });
      return;
    }
    res.json({ ok: true });
  });

  // --- Media Library (Persistent Uploads, Resize, Alt Text, Logo) ---
  app.get('/api/media', requireAuth, (req, res) => {
    res.json({ media: store.listMediaForUser(req.user!.id) });
  });

  app.post(
    '/api/media',
    requireAuth,
    (req, res) => {
      const { name, dataUrl, alt, width, height, isLogo } = req.body ?? {};
      if (typeof dataUrl !== 'string' || !dataUrl.startsWith('data:image/')) {
        res.status(400).json({ error: 'Please upload a valid image file (PNG, JPG, WebP, GIF, or SVG).' });
        return;
      }
      const match = dataUrl.match(/^data:(image\/[a-zA-Z0-9.+-]+);base64,([A-Za-z0-9+/=\s]+)$/);
      if (!match) {
        res.status(400).json({ error: 'Unsupported image encoding.' });
        return;
      }
      const mimeType = match[1].toLowerCase();
      const ext = ALLOWED_IMAGE_MIMES[mimeType];
      if (!ext) {
        res.status(400).json({ error: 'Allowed formats: PNG, JPG, WebP, GIF, and SVG.' });
        return;
      }
      let buffer: Buffer = Buffer.from(match[2].replace(/\s+/g, ''), 'base64');
      if (buffer.length === 0 || buffer.length > MAX_UPLOAD_BYTES) {
        res.status(400).json({ error: 'Image must be smaller than 5 MB.' });
        return;
      }
      // Strip scripts/event handlers from uploaded SVGs
      if (mimeType === 'image/svg+xml') {
        const rawSvg = buffer.toString('utf8');
        const cleaned = sanitizeMarkup(rawSvg, '').html;
        if (!cleaned.toLowerCase().includes('<svg')) {
          res.status(400).json({ error: 'Invalid SVG file.' });
          return;
        }
        buffer = Buffer.from(cleaned, 'utf8');
      }

      const id = `med-${crypto.randomUUID().slice(0, 10)}`;
      const fileName = `${id}.${ext}`;
      const targetPath = resolveUploadPath(fileName);
      if (!targetPath) {
        res.status(400).json({ error: 'Invalid upload path.' });
        return;
      }
      fs.writeFileSync(targetPath, buffer);

      const asset = store.createMedia({
        id,
        userId: req.user!.id,
        name: typeof name === 'string' && name.trim() ? name.trim().slice(0, 100) : `Image ${id.slice(-4)}`,
        mimeType: mimeType === 'image/jpg' ? 'image/jpeg' : mimeType,
        sizeBytes: buffer.length,
        width: typeof width === 'number' && width > 0 && width <= 4000 ? Math.round(width) : null,
        height: typeof height === 'number' && height > 0 && height <= 4000 ? Math.round(height) : null,
        alt: typeof alt === 'string' ? alt.trim().slice(0, 200) : '',
        url: `/api/media/${id}/file`,
        isLogo: Boolean(isLogo),
      });
      if (asset.isLogo) {
        store.updateMedia(asset.id, req.user!.id, req.user!.role === 'admin', { isLogo: true });
      }
      res.status(201).json({ asset });
    },
  );

  app.get('/api/media/:id/file', (req, res) => {
    const asset = store.getMediaById(req.params.id);
    if (!asset) {
      res.status(404).json({ error: 'Image not found.' });
      return;
    }
    const ext = ALLOWED_IMAGE_MIMES[asset.mimeType] || 'png';
    const targetPath = resolveUploadPath(`${asset.id}.${ext}`);
    if (!targetPath || !fs.existsSync(targetPath)) {
      res.status(404).json({ error: 'Image file missing.' });
      return;
    }
    res.setHeader('Content-Type', asset.mimeType);
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('Cache-Control', 'public, max-age=86400');
    res.sendFile(targetPath);
  });

  app.patch('/api/media/:id', requireAuth, (req, res) => {
    const { name, alt, width, height, isLogo } = req.body ?? {};
    const updated = store.updateMedia(req.params.id, req.user!.id, req.user!.role === 'admin', {
      name: typeof name === 'string' ? name : undefined,
      alt: typeof alt === 'string' ? alt : undefined,
      width: width === null ? null : typeof width === 'number' && width > 0 && width <= 4000 ? Math.round(width) : undefined,
      height: height === null ? null : typeof height === 'number' && height > 0 && height <= 4000 ? Math.round(height) : undefined,
      isLogo: typeof isLogo === 'boolean' ? isLogo : undefined,
    });
    if (!updated) {
      res.status(404).json({ error: 'Media asset not found.' });
      return;
    }
    res.json({ asset: updated });
  });

  app.delete('/api/media/:id', requireAuth, (req, res) => {
    const removed = store.deleteMedia(req.params.id, req.user!.id, req.user!.role === 'admin');
    if (!removed) {
      res.status(404).json({ error: 'Media asset not found.' });
      return;
    }
    const ext = ALLOWED_IMAGE_MIMES[removed.mimeType] || 'png';
    const targetPath = resolveUploadPath(`${removed.id}.${ext}`);
    if (targetPath && fs.existsSync(targetPath)) {
      try {
        fs.unlinkSync(targetPath);
      } catch {
        // ignore missing file cleanup error
      }
    }
    res.json({ ok: true });
  });

  // --- Direct Hosting Deploy (GitHub Pages, Netlify, Vercel) ---
  app.get('/api/deploy/status', requireAuth, (_req, res) => {
    res.json({
      providers: {
        github: Boolean((process.env.GITHUB_TOKEN || '').trim()),
        netlify: Boolean((process.env.NETLIFY_AUTH_TOKEN || '').trim()),
        vercel: Boolean((process.env.VERCEL_TOKEN || '').trim()),
      },
    });
  });

  app.post('/api/deploy/github', requireAuth, async (req, res) => {
    const { siteId, repoName, branch, token: bodyToken } = req.body ?? {};
    const site = typeof siteId === 'string' ? store.getSiteById(siteId) : undefined;
    if (!site || (site.userId !== req.user!.id && req.user!.role !== 'admin')) {
      res.status(404).json({ error: 'Site not found.' });
      return;
    }
    const token = getDeployToken('github', bodyToken);
    if (!token) {
      res.status(400).json({ error: 'Provide a GitHub Personal Access Token (repo scope) or set GITHUB_TOKEN in server environment.' });
      return;
    }
    const cleanRepo = typeof repoName === 'string'
      ? repoName.trim().replace(/[^a-zA-Z0-9._/-]/g, '')
      : site.subdomain;
    if (!cleanRepo) {
      res.status(400).json({ error: 'Repository name is required.' });
      return;
    }
    const targetBranch = typeof branch === 'string' && /^[a-zA-Z0-9._-]+$/.test(branch.trim())
      ? branch.trim()
      : 'gh-pages';

    try {
      const ghHeaders = {
        Authorization: `Bearer ${token}`,
        Accept: 'application/vnd.github+json',
        'X-GitHub-Api-Version': '2022-11-28',
        'Content-Type': 'application/json',
        'User-Agent': 'BlankSpace-Studio',
      };

      const userRes = await fetch('https://api.github.com/user', { headers: ghHeaders });
      if (!userRes.ok) {
        res.status(401).json({ error: 'GitHub authentication failed. Check token validity and repo scope.' });
        return;
      }
      const ghUser = (await userRes.json()) as { login: string };
      const owner = cleanRepo.includes('/') ? cleanRepo.split('/')[0] : ghUser.login;
      const repo = cleanRepo.includes('/') ? cleanRepo.split('/')[1] : cleanRepo;

      // Ensure repository exists
      let repoRes = await fetch(`https://api.github.com/repos/${encodeURIComponent(owner)}/${encodeURIComponent(repo)}`, { headers: ghHeaders });
      if (repoRes.status === 404 && owner.toLowerCase() === ghUser.login.toLowerCase()) {
        repoRes = await fetch('https://api.github.com/user/repos', {
          method: 'POST',
          headers: ghHeaders,
          body: JSON.stringify({
            name: repo,
            description: `${site.name} — built with BlankSpace`,
            auto_init: true,
            private: false,
          }),
        });
      }
      if (!repoRes.ok) {
        res.status(400).json({ error: `Could not access or create repository ${owner}/${repo}.` });
        return;
      }

      // Ensure target branch exists before pushing files
      const repoData = (await repoRes.json()) as { default_branch?: string };
      const defaultBranch = repoData.default_branch || 'main';
      const branchCheck = await fetch(
        `https://api.github.com/repos/${encodeURIComponent(owner)}/${encodeURIComponent(repo)}/git/ref/heads/${encodeURIComponent(targetBranch)}`,
        { headers: ghHeaders },
      );
      if (branchCheck.status === 404 && targetBranch !== defaultBranch) {
        const defaultRefRes = await fetch(
          `https://api.github.com/repos/${encodeURIComponent(owner)}/${encodeURIComponent(repo)}/git/ref/heads/${encodeURIComponent(defaultBranch)}`,
          { headers: ghHeaders },
        );
        if (defaultRefRes.ok) {
          const defaultRef = (await defaultRefRes.json()) as { object?: { sha?: string } };
          if (defaultRef.object?.sha) {
            await fetch(`https://api.github.com/repos/${encodeURIComponent(owner)}/${encodeURIComponent(repo)}/git/refs`, {
              method: 'POST',
              headers: ghHeaders,
              body: JSON.stringify({ ref: `refs/heads/${targetBranch}`, sha: defaultRef.object.sha }),
            });
          }
        }
      }

      const files = buildStaticBundleFiles(site);
      let uploadedCount = 0;
      for (const f of files) {
        const encodedPath = f.path.split('/').map(encodeURIComponent).join('/');
        const existingRes = await fetch(
          `https://api.github.com/repos/${encodeURIComponent(owner)}/${encodeURIComponent(repo)}/contents/${encodedPath}?ref=${encodeURIComponent(targetBranch)}`,
          { headers: ghHeaders },
        );
        const sha = existingRes.ok ? ((await existingRes.json()) as { sha?: string }).sha : undefined;
        const putRes = await fetch(
          `https://api.github.com/repos/${encodeURIComponent(owner)}/${encodeURIComponent(repo)}/contents/${encodedPath}`,
          {
            method: 'PUT',
            headers: ghHeaders,
            body: JSON.stringify({
              message: `Deploy ${f.path} from BlankSpace`,
              content: Buffer.from(f.content, 'utf8').toString('base64'),
              branch: targetBranch,
              ...(sha ? { sha } : {}),
            }),
          },
        );
        if (!putRes.ok) {
          res.status(502).json({ error: `Failed to upload ${f.path} to GitHub (${putRes.status}).` });
          return;
        }
        uploadedCount += 1;
      }

      // Enable GitHub Pages (ignore if already enabled)
      await fetch(`https://api.github.com/repos/${encodeURIComponent(owner)}/${encodeURIComponent(repo)}/pages`, {
        method: 'POST',
        headers: ghHeaders,
        body: JSON.stringify({ source: { branch: targetBranch, path: '/' } }),
      });

      const pagesUrl = `https://${owner}.github.io/${repo}/`;
      res.json({
        provider: 'github',
        url: pagesUrl,
        repoUrl: `https://github.com/${owner}/${repo}`,
        filesUploaded: uploadedCount,
      });
    } catch {
      res.status(502).json({ error: 'Could not reach GitHub API right now.' });
    }
  });

  app.post('/api/deploy/netlify', requireAuth, async (req, res) => {
    const { siteId, projectName, token: bodyToken } = req.body ?? {};
    const site = typeof siteId === 'string' ? store.getSiteById(siteId) : undefined;
    if (!site || (site.userId !== req.user!.id && req.user!.role !== 'admin')) {
      res.status(404).json({ error: 'Site not found.' });
      return;
    }
    const token = getDeployToken('netlify', bodyToken);
    if (!token) {
      res.status(400).json({ error: 'Provide a Netlify Personal Access Token or set NETLIFY_AUTH_TOKEN in server environment.' });
      return;
    }
    const cleanName = typeof projectName === 'string' && projectName.trim()
      ? slugifyPageTitle(projectName)
      : site.subdomain;

    try {
      const headers = {
        Authorization: `Bearer ${token}`,
        'Content-Type': 'application/json',
      };
      const createRes = await fetch('https://api.netlify.com/api/v1/sites', {
        method: 'POST',
        headers,
        body: JSON.stringify({ name: cleanName }),
      });
      if (!createRes.ok) {
        const errBody = await createRes.text();
        res.status(createRes.status === 401 ? 401 : 400).json({
          error: createRes.status === 401
            ? 'Netlify authentication failed. Verify your token.'
            : `Could not create Netlify site (${errBody.slice(0, 120)}). Try a unique site name.`,
        });
        return;
      }
      const nlSite = (await createRes.json()) as { id: string; ssl_url?: string; url?: string };
      const files = buildStaticBundleFiles(site);
      const fileMap: Record<string, string> = {};
      const bySha: Record<string, Buffer> = {};
      for (const f of files) {
        const buf = Buffer.from(f.content, 'utf8');
        const sha = crypto.createHash('sha1').update(buf).digest('hex');
        fileMap[`/${f.path}`] = sha;
        bySha[sha] = buf;
      }

      const deployRes = await fetch(`https://api.netlify.com/api/v1/sites/${nlSite.id}/deploys`, {
        method: 'POST',
        headers,
        body: JSON.stringify({ files: fileMap }),
      });
      if (!deployRes.ok) {
        res.status(502).json({ error: 'Failed to create Netlify deployment.' });
        return;
      }
      const deploy = (await deployRes.json()) as { id: string; required?: string[]; ssl_url?: string; deploy_ssl_url?: string };
      const required = Array.isArray(deploy.required) ? deploy.required : [];
      for (const f of files) {
        const buf = Buffer.from(f.content, 'utf8');
        const sha = crypto.createHash('sha1').update(buf).digest('hex');
        if (required.includes(sha)) {
          await fetch(`https://api.netlify.com/api/v1/deploys/${deploy.id}/files/${f.path.split('/').map(encodeURIComponent).join('/')}`, {
            method: 'PUT',
            headers: {
              Authorization: `Bearer ${token}`,
              'Content-Type': 'application/octet-stream',
            },
            body: buf,
          });
        }
      }

      res.json({
        provider: 'netlify',
        url: deploy.deploy_ssl_url || deploy.ssl_url || nlSite.ssl_url || nlSite.url,
        filesUploaded: files.length,
      });
    } catch {
      res.status(502).json({ error: 'Could not reach Netlify API right now.' });
    }
  });

  app.post('/api/deploy/vercel', requireAuth, async (req, res) => {
    const { siteId, projectName, token: bodyToken } = req.body ?? {};
    const site = typeof siteId === 'string' ? store.getSiteById(siteId) : undefined;
    if (!site || (site.userId !== req.user!.id && req.user!.role !== 'admin')) {
      res.status(404).json({ error: 'Site not found.' });
      return;
    }
    const token = getDeployToken('vercel', bodyToken);
    if (!token) {
      res.status(400).json({ error: 'Provide a Vercel Access Token or set VERCEL_TOKEN in server environment.' });
      return;
    }
    const cleanName = typeof projectName === 'string' && projectName.trim()
      ? slugifyPageTitle(projectName)
      : site.subdomain;

    try {
      const files = buildStaticBundleFiles(site).map((f) => ({
        file: f.path,
        data: f.content,
      }));
      const deployRes = await fetch('https://api.vercel.com/v13/deployments', {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          name: cleanName,
          files,
          projectSettings: { framework: null },
        }),
      });
      if (!deployRes.ok) {
        res.status(deployRes.status === 401 ? 401 : 400).json({
          error: deployRes.status === 401
            ? 'Vercel authentication failed. Verify your token.'
            : 'Could not deploy to Vercel. Check your project name and token permissions.',
        });
        return;
      }
      const data = (await deployRes.json()) as { url?: string; id?: string };
      res.json({
        provider: 'vercel',
        url: data.url ? `https://${data.url}` : undefined,
        filesUploaded: files.length,
      });
    } catch {
      res.status(502).json({ error: 'Could not reach Vercel API right now.' });
    }
  });
}
