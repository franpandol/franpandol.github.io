# Project progress

## Global status

LIVE — franpandol.com deployed from `main` (`ad84c83`) on Cloudflare Pages.

## Last checkpoint

2026-11-29 — PRs #1 and #2 merged to `main` (fast-forward) and deployed to production.
Smoke-tested: `/`, `/es/projects`, `/sitemap.xml` 200; `/cv` 302 → PDF; Task Manager API on `/projects`.

## Current milestone

— (none open)

## Last completed milestone

Portfolio overhaul + projects:
- pnpm, CI, `wrangler pages dev`
- Language-prefixed URLs (`/es/...`) and a real 404
- Prerendered pages with per-page meta and a sitemap
- Self-hosted fonts, lazy chat panel, lighter OG image
- CV download counter (`/cv` → Analytics Engine dataset `cv_downloads`)
- Projects: Task Manager API and this portfolio

## Blockers and decisions

- Pages deploy failed until Analytics Engine was enabled on the Cloudflare account (done 2026-11-29).
  Any new account-level binding needs enabling in the dashboard before its first deploy.
- Pages build env comes from `wrangler.jsonc` `vars` (`NODE_VERSION`, `PNPM_VERSION`), not the dashboard.
- `franpandol.github.io` (`gh-pages` branch) is now a JS redirect to franpandol.com, CV links → `/cv`. Keep the branch.
- Writing drafts (`ia_custom_response*.md`) are gitignored; they stay local.

## Next exact action

Review the EN/ES project copy on franpandol.com/projects and ask the chat about the Task Manager project.

## Session log

- 2026-11-29: diagnosed Pages failure (Analytics Engine not enabled), pinned pnpm 11, merged #1/#2,
  redirected franpandol.github.io, deleted merged branches, tidied working tree.
