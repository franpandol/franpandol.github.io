import i18n from "i18next";
import { initReactI18next } from "react-i18next";
import en from "./locales/en.json";
import es from "./locales/es.json";
import { DEFAULT_LANG, SUPPORTED_LANGS, langFromPath } from "./routing/locale";

// The URL decides the language ("/es/..." is Spanish). Stored or browser preferences only
// drive the "view in your language" suggestion, never a redirect, so every URL is stable
// for crawlers and shared links.
const initialLang =
  typeof window === "undefined" ? DEFAULT_LANG : langFromPath(window.location.pathname);

i18n.use(initReactI18next).init({
  resources: {
    en: { translation: en },
    es: { translation: es },
  },
  lng: initialLang,
  fallbackLng: DEFAULT_LANG,
  supportedLngs: SUPPORTED_LANGS,
  interpolation: { escapeValue: false },
});

export default i18n;
