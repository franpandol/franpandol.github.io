/**
 * Build-time renderer used by scripts/prerender.mjs (never shipped to the browser).
 * Renders one URL to HTML plus that page's <head> tags.
 */
import React from "react";
import { renderToString } from "react-dom/server";
import { StaticRouter } from "react-router-dom/server";
import i18n from "./i18n";
import { AppShell } from "./App";
import { langFromPath } from "./routing/locale";
import { PAGES, buildSitemap, getPageMeta, renderHeadTags } from "./seo/pageMeta";

export { PAGES, buildSitemap };

export async function render(url) {
  const meta = getPageMeta(url);
  await i18n.changeLanguage(langFromPath(url));
  const html = renderToString(
    <React.StrictMode>
      <StaticRouter location={url}>
        <AppShell />
      </StaticRouter>
    </React.StrictMode>
  );
  return { html, head: renderHeadTags(meta), lang: meta.lang };
}
