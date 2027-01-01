# BlankSpace

Visual website builder with ranked template recommendations, Gemini AI discovery, drag-and-drop editing powered by GrapesJS, and a DesignMirror-based Chrome extension & URL capture studio.

## Key Features

- **Interactive Landing Studio:** Live workbench with Brand Kit theme swapping, Layer Tree, and Code preview.
- **Template Discovery & AI Recommendations:** Filter 70+ responsive templates by work area and required features, or describe your site to get Gemini-powered recommendations.
- **GrapesJS Visual Editor:** Drag-and-drop blocks and elements, Style/Props/Layers inspectors, multi-page navigation sync, global Brand Kits, and version history.
- **Capture Studio & Chrome Extension (MV3):** Extract design tokens and sanitized HTML/CSS from a sample page, a public website URL, pasted markup, or live browser tabs via the downloadable MV3 Chrome extension.
- **Publishing & Export:** Publish to `/s/<subdomain>`, download standalone or multi-page ZIP bundles, or deploy to GitHub Pages, Netlify, and Vercel.
- **Unified Auth & Admin Console:** Creator accounts and admin management (`/admin`) with template, site, category, and user controls.

## Run Locally

**Prerequisites:** Node.js (v20+ recommended)

1. Install dependencies:
   ```bash
   npm install --legacy-peer-deps
   ```
2. Create a `.env` file (see `.env.example`):
   ```env
   GEMINI_API_KEY="your-gemini-api-key"
   APP_URL="http://localhost:3000"
   ADMIN_USERNAME="admin100@gmail.com"
   ADMIN_PASSWORD="your-admin-password"
   ```
3. Run the development server:
   ```bash
   npm run dev
   ```
4. Open `http://localhost:3000`.

### Scripts
- `npm run dev` — Start Express + Vite dev server on `http://localhost:3000`
- `npm run lint` — Run TypeScript typecheck (`tsc --noEmit`)
- `npm run build` — Build production client bundle to `dist/`

## Deploy on Render

### 1. Frontend (Static Site)
- **Build Command:** `npm install --legacy-peer-deps && npm run build`
- **Publish Directory:** `dist`
- **Redirects/Rewrites:**
  - `/api/*` → `https://<your-backend>.onrender.com/api/*` (**Rewrite**)
  - `/s/*` → `https://<your-backend>.onrender.com/s/*` (**Rewrite**)
  - `/*` → `/index.html` (**Rewrite**)

### 2. Backend (Web Service)
- **Build Command:** `npm install --include=dev --legacy-peer-deps && npm run build`
- **Start Command:** `npx tsx server.ts`
- **Environment Variables:** `NODE_ENV=production`, `APP_URL`, `GEMINI_API_KEY`, `ADMIN_USERNAME`, `ADMIN_PASSWORD`
