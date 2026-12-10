import { useEffect } from "react";
import { useLocation } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { getPageMeta, OG_IMAGE, SITE_URL } from "../seo/pageMeta";
import { buildPersonJsonLd, serializeJsonLd } from "../seo/personJsonLd";

const setMeta = (attr, name, content) => {
  let el = document.head.querySelector(`meta[${attr}="${name}"]`);
  if (content == null) {
    el?.remove();
    return;
  }
  if (!el) {
    el = document.createElement("meta");
    el.setAttribute(attr, name);
    document.head.appendChild(el);
  }
  el.setAttribute("content", content);
};

const setLink = (selector, attrs) => {
  let el = document.head.querySelector(selector);
  if (!attrs) {
    el?.remove();
    return;
  }
  if (!el) {
    el = document.createElement("link");
    document.head.appendChild(el);
  }
  Object.entries(attrs).forEach(([k, v]) => el.setAttribute(k, v));
};

/**
 * Keeps <html lang> and the page's <head> tags in sync during client-side navigation.
 * The prerendered HTML already has the same tags (see src/seo/pageMeta.js).
 */
const DocumentMeta = () => {
  const { pathname } = useLocation();
  const { i18n } = useTranslation();

  useEffect(() => {
    const meta = getPageMeta(pathname);
    document.documentElement.lang = meta.lang;
    document.title = meta.title;
    setMeta("name", "description", meta.description);
    setMeta("property", "og:title", meta.title);
    setMeta("property", "og:description", meta.description);
    setMeta("property", "og:locale", meta.ogLocale);
    setMeta("property", "og:url", meta.canonical);
    setMeta("name", "robots", meta.noindex ? "noindex" : null);
    setLink('link[rel="canonical"]', meta.canonical && { rel: "canonical", href: meta.canonical });
    const jsonLd = document.head.querySelector('script[data-seo="person"]');
    if (meta.noindex || !meta.canonical) {
      jsonLd?.remove();
    } else {
      const script = jsonLd ?? document.createElement("script");
      script.type = "application/ld+json";
      script.setAttribute("data-seo", "person");
      script.textContent = serializeJsonLd(buildPersonJsonLd(meta, SITE_URL, OG_IMAGE));
      if (!jsonLd) document.head.appendChild(script);
    }
    ["en", "es", "x-default"].forEach((lang) => {
      const href = meta.alternates && (meta.alternates[lang] || meta.alternates.en);
      setLink(
        `link[rel="alternate"][hreflang="${lang}"]`,
        href && { rel: "alternate", hreflang: lang, href }
      );
    });
  }, [pathname, i18n.language]);

  return null;
};

export default DocumentMeta;
