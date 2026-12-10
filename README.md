
# Portfolio (React + Vite)

React portfolio site with Vite, React Router, Tailwind CSS, and Vitest.

## Getting started

**Prerequisites:** Node.js 22 (see `.nvmrc`) and pnpm (`corepack enable` picks the version from `package.json`).

```bash
git clone https://github.com/franpandol/franpandol.github.io.git
cd franpandol.github.io
pnpm install
```

### Run locally

```bash
pnpm dev
```

Opens the Vite dev server (default [http://localhost:5173](http://localhost:5173)). It does not run the Pages Functions; to exercise `/api/chat` and the markdown middleware locally, use:

```bash
pnpm dev:cf
```

### Tests

```bash
pnpm test
```

### Production build

```bash
pnpm build
pnpm preview
```

`pnpm build` regenerates markdown for crawlers (`public/site.md`, `public/llms.txt`, and the CV markdown) from experience/locale data, then runs Vite.

Regenerate markdown alone:

```bash
pnpm generate:md
```

## Markdown for AI / ATS crawlers

Every page is prerendered to static HTML at build time (see below), so crawlers and link previews get real content. Machine-readable copies of the same content:

| URL | Purpose |
|-----|---------|
| `/site.md` | Full profile (about, experience, skills, projects, contact) |
| `/llms.txt` | Short index pointing agents at the markdown sources |
| `/cv_markdown_en_Francisco_Pandol.md` | Resume-oriented markdown (also linked from Contact) |

A Cloudflare Pages Function ([`functions/_middleware.js`](functions/_middleware.js)) returns `/site.md` when a request to an HTML route sends `Accept: text/markdown` or a known AI bot `User-Agent`. Browsers still get the SPA. Facts are identical; only the format changes.

**Verify after deploy** (replace the host with your domain or Pages preview URL):

```bash
curl -sL https://franpandol.com/site.md | head
curl -sL https://franpandol.com/llms.txt
curl -sI -H "Accept: text/markdown" https://franpandol.com/ | grep -i content-type
curl -sI -A "ClaudeBot" https://franpandol.com/ | grep -i content-type
curl -sI https://franpandol.com/ | grep -i content-type
```

Expect `text/markdown` for the Accept / ClaudeBot checks, and `text/html` for a normal browser request.

**Local middleware testing:** Vite preview only serves the static files. To exercise the Pages Function locally, use Wrangler after a build:

```bash
pnpm dev:cf
```

## Deployment (Cloudflare Pages)

Hosting is on **Cloudflare Pages** (connected to this GitHub repository).

**Build settings** (Dashboard → Workers & Pages → your project → Settings → Builds):

| Setting | Value |
|--------|--------|
| Framework preset | None, or Vite (if offered) |
| Build command | `pnpm build` |
| Build output directory | `dist` |
| Root directory | `/` (repository root) |

**Node version:** set **Environment variable** `NODE_VERSION` to `22` (matches `.nvmrc`; pnpm 11 needs a recent Node). Pages detects pnpm from `pnpm-lock.yaml` and the `packageManager` field.

**Prerendering:** `pnpm build` runs [`scripts/prerender.mjs`](scripts/prerender.mjs) after `vite build`. It renders every page in English and Spanish (`src/entry-server.jsx`) into flat files (`dist/skills.html`, `dist/es/skills.html`, …), which Pages serves at `/skills` and `/es/skills` without a trailing-slash redirect. Each file carries its own title, description, canonical, `hreflang`, Open Graph tags, and Person JSON-LD (`src/seo/pageMeta.js`). The build also writes `dist/404.html`, which Pages returns with a real 404 status for unknown paths, and `dist/sitemap.xml`. The browser hydrates the prerendered HTML and React Router takes over from there.

**Redirects:** [`public/_redirects`](public/_redirects) only holds 301s for old URLs (`/work`, `/about`). Pages Functions in [`functions/`](functions/) run before static assets for matching requests.

**Adding a page:** add the route in `src/App.jsx` and an entry in `PAGES` (`src/seo/pageMeta.js`) with `<key>.page.title` / `.description` in both locale files; prerendering and the sitemap pick it up.

**Environment variables:** add any `VITE_*` build-time variables under **Settings → Environment variables** for Production and Preview as needed.

**Custom domain:** attach your domain in **Custom domains**; DNS can stay on Cloudflare or follow their docs for external registrars.

## Analytics

- **Page views:** Cloudflare Web Analytics. Enable it once in the dashboard (**Workers & Pages → this project → Metrics → Web Analytics → Enable**); Pages then injects the beacon into every HTML response. No code or cookies involved.
- **CV downloads:** the "Download CV" link goes to `/cv` ([`functions/cv.js`](functions/cv.js)), which writes one data point to the `cv_downloads` Analytics Engine dataset (binding `CV_DOWNLOADS` in `wrangler.jsonc`) and redirects to the PDF. Query it with the [SQL API](https://developers.cloudflare.com/analytics/analytics-engine/sql-api/):

  ```sql
  SELECT blob1 AS page, blob2 AS country, SUM(_sample_interval) AS downloads
  FROM cv_downloads
  WHERE timestamp > NOW() - INTERVAL '30' DAY
  GROUP BY page, country
  ORDER BY downloads DESC
  ```

## Built with

- [React](https://reactjs.org/)
- [Vite](https://vitejs.dev/)
- [Tailwind CSS](https://tailwindcss.com/)

## License

MIT (see repository if a `LICENSE` file is added).
