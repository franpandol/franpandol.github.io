/**
 * Language lives in the URL: English at "/", "/skills", …; Spanish under "/es".
 * These helpers are pure so they work in the browser, in tests and at prerender time.
 */

export const SUPPORTED_LANGS = ["en", "es"];
export const DEFAULT_LANG = "en";

/** localStorage key for the visitor's explicit choice (same key i18next used before). */
export const PREFERENCE_KEY = "i18nextLng";

const ES_PREFIX = /^\/es(?=\/|$)/;

export const normalizeLang = (value) =>
  String(value || "").toLowerCase().startsWith("es") ? "es" : DEFAULT_LANG;

export const langFromPath = (pathname = "/") => (ES_PREFIX.test(pathname) ? "es" : "en");

/** Remove the language prefix: "/es/skills" -> "/skills", "/es" -> "/". */
export const stripLang = (pathname = "/") => {
  const stripped = pathname.replace(ES_PREFIX, "");
  return stripped === "" || stripped === "/" ? "/" : stripped;
};

/** Build the URL of `path` (with or without a prefix, may include #hash) in `lang`. */
export const localizePath = (path, lang) => {
  const base = stripLang(path.startsWith("/") ? path : `/${path}`);
  if (lang !== "es") return base;
  if (base === "/") return "/es";
  return base.startsWith("/#") ? `/es${base.slice(1)}` : `/es${base}`;
};
