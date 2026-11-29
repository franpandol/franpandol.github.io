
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

The HTML site is a React SPA (empty shell without JS). Machine-readable copies of the same content:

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

**Client-side routing:** [`public/_redirects`](public/_redirects) sends all paths to `index.html` so React Router works on direct loads and refresh. Pages Functions in [`functions/`](functions/) run ahead of that fallback for matching requests.

**Environment variables:** add any `VITE_*` build-time variables under **Settings → Environment variables** for Production and Preview as needed.

**Custom domain:** attach your domain in **Custom domains**; DNS can stay on Cloudflare or follow their docs for external registrars.

## Built with

- [React](https://reactjs.org/)
- [Vite](https://vitejs.dev/)
- [Tailwind CSS](https://tailwindcss.com/)

## License

MIT (see repository if a `LICENSE` file is added).
