/**
 * Per-page <head> metadata, shared by the browser (DocumentMeta) and the build-time
 * prerender (src/entry-server.jsx, scripts/prerender.mjs) so both always agree.
 */
import i18n from "../i18n";
import { SUPPORTED_LANGS, langFromPath, localizePath, stripLang } from "../routing/locale";
import { renderPersonJsonLd } from "./personJsonLd";

export const SITE_URL = "https://franpandol.com";
export const OG_IMAGE = `${SITE_URL}/og-franpandol.jpg`;

/** Indexable pages. `key` is the locale namespace holding `page.title` / `page.description`. */
export const PAGES = [
  { path: "/", key: "home" },
  { path: "/experience", key: "experience" },
  { path: "/skills", key: "skills" },
  { path: "/projects", key: "projects" },
  { path: "/contact", key: "contact" },
];

const OG_LOCALE = { en: "en_US", es: "es_AR" };

const absolute = (path, lang) => `${SITE_URL}${localizePath(path, lang)}`;

export const getPageMeta = (pathname) => {
  const lang = langFromPath(pathname);
  const path = stripLang(pathname);
  const t = i18n.getFixedT(lang);
  const page = PAGES.find((p) => p.path === path);

  let title;
  let description;
  if (!page) {
    title = `${t("notFound.title")} · ${t("nav.brand")}`;
    description = t("notFound.description");
  } else if (page.key === "home") {
    title = t("meta.title");
    description = t("meta.description");
  } else {
    title = `${t(`${page.key}.page.title`)} · ${t("nav.brand")}`;
    description = t(`${page.key}.page.description`);
  }

  return {
    lang,
    path,
    title,
    description,
    noindex: !page,
    canonical: page ? absolute(path, lang) : null,
    alternates: page
      ? Object.fromEntries(SUPPORTED_LANGS.map((l) => [l, absolute(path, l)]))
      : null,
    ogLocale: OG_LOCALE[lang],
    ogImage: OG_IMAGE,
  };
};

const escapeHtml = (value) =>
  String(value)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");

/** Page-specific <head> tags as an HTML string (used at prerender time). */
export const renderHeadTags = (meta) => {
  const e = escapeHtml;
  const tags = [
    `<title>${e(meta.title)}</title>`,
    `<meta name="description" content="${e(meta.description)}" />`,
    `<meta property="og:title" content="${e(meta.title)}" />`,
    `<meta property="og:description" content="${e(meta.description)}" />`,
    `<meta property="og:locale" content="${meta.ogLocale}" />`,
    `<meta property="og:image" content="${e(meta.ogImage)}" />`,
    `<meta name="twitter:image" content="${e(meta.ogImage)}" />`,
  ];
  if (meta.noindex) {
    tags.push('<meta name="robots" content="noindex" />');
  } else {
    tags.push(`<meta property="og:url" content="${e(meta.canonical)}" />`);
    tags.push(`<link rel="canonical" href="${e(meta.canonical)}" />`);
    for (const [lang, href] of Object.entries(meta.alternates)) {
      tags.push(`<link rel="alternate" hreflang="${lang}" href="${e(href)}" />`);
    }
    tags.push(
      `<link rel="alternate" hreflang="x-default" href="${e(meta.alternates.en)}" />`
    );
    const jsonLd = renderPersonJsonLd(meta, SITE_URL, OG_IMAGE);
    if (jsonLd) tags.push(jsonLd);
  }
  return tags.join("\n    ");
};

export const buildSitemap = () => {
  const urls = PAGES.flatMap(({ path }) =>
    SUPPORTED_LANGS.map((lang) => {
      const links = SUPPORTED_LANGS.map(
        (l) => `    <xhtml:link rel="alternate" hreflang="${l}" href="${absolute(path, l)}" />`
      ).join("\n");
      return `  <url>\n    <loc>${absolute(path, lang)}</loc>\n${links}\n  </url>`;
    })
  );
  return [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">',
    ...urls,
    "</urlset>",
    "",
  ].join("\n");
};
