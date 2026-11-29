/**
 * Prerender every page (EN + ES) into static HTML after `vite build`.
 *
 * Output uses flat files (dist/skills.html, dist/es.html, dist/es/skills.html) because
 * Cloudflare Pages serves those at /skills, /es, /es/skills with no trailing-slash
 * redirect, whereas dist/skills/index.html would 308 to /skills/.
 * Also writes 404.html (served with a real 404 status) and sitemap.xml.
 */
import { mkdir, readFile, rm, writeFile } from "node:fs/promises";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const dist = join(root, "dist");
const ssrDir = join(root, "dist-ssr");

const { render, PAGES, buildSitemap } = await import(pathToFileURL(join(ssrDir, "entry-server.js")).href);
const template = await readFile(join(dist, "index.html"), "utf8");

const HEAD_REGION = /<!--page-head:start-->[\s\S]*?<!--page-head:end-->/;
if (!HEAD_REGION.test(template) || !template.includes('<div id="root"></div>')) {
  throw new Error("dist/index.html is missing the page-head markers or the empty #root");
}

const fileFor = (url) => (url === "/" ? "index.html" : `${url.slice(1)}.html`);

async function writePage(url, file, renderUrl = url) {
  const { html, head, lang } = await render(renderUrl);
  const page = template
    .replace(/<html lang="[^"]*">/, `<html lang="${lang}">`)
    .replace(HEAD_REGION, head)
    .replace(
      '<div id="root"></div>',
      `<div id="root" data-path="${url}">${html}</div>`
    );
  const out = join(dist, file);
  await mkdir(dirname(out), { recursive: true });
  await writeFile(out, page);
  return file;
}

const written = [];
for (const { path } of PAGES) {
  for (const prefix of ["", "/es"]) {
    const url = prefix && path === "/" ? prefix : `${prefix}${path}`;
    written.push(await writePage(url, fileFor(url)));
  }
}
// Rendered for a path that matches no page; data-path never equals a real URL, so the
// browser re-renders it client-side (in the visitor's language) instead of hydrating.
written.push(await writePage("/404", "404.html"));

await writeFile(join(dist, "sitemap.xml"), buildSitemap());

await rm(ssrDir, { recursive: true, force: true });
console.log(`prerendered ${written.length} pages: ${written.join(", ")}`);
