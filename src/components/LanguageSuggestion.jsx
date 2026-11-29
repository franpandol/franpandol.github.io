import React, { useEffect, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import i18n from "../i18n";
import { PREFERENCE_KEY, langFromPath, localizePath, normalizeLang } from "../routing/locale";

const DISMISS_KEY = "langSuggestionDismissed";

const readPreference = () => {
  try {
    const stored = window.localStorage.getItem(PREFERENCE_KEY);
    if (stored) return normalizeLang(stored);
  } catch {
    /* ignore */
  }
  return normalizeLang(window.navigator.language);
};

const isDismissed = () => {
  try {
    return window.sessionStorage.getItem(DISMISS_KEY) === "1";
  } catch {
    return false;
  }
};

/**
 * Offers the other language when the visitor's preference differs from the URL's.
 * Never redirects. Decided after mount so prerendered HTML and hydration match.
 */
const LanguageSuggestion = () => {
  const { pathname, hash } = useLocation();
  const [preferred, setPreferred] = useState(null);

  useEffect(() => {
    setPreferred(isDismissed() ? null : readPreference());
  }, []);

  const current = langFromPath(pathname);
  if (!preferred || preferred === current) return null;

  // Copy is shown in the language being suggested, since that is the one the visitor reads.
  const t = i18n.getFixedT(preferred);
  const dismiss = () => {
    try {
      window.sessionStorage.setItem(DISMISS_KEY, "1");
    } catch {
      /* ignore */
    }
    setPreferred(null);
  };

  return (
    <div
      lang={preferred}
      className="flex items-center justify-center gap-3 border-b border-surface-border bg-surface-raised px-6 py-2 text-sm text-content-secondary"
    >
      <Link
        to={localizePath(pathname, preferred) + hash}
        className="font-medium text-accent underline-offset-4 hover:underline"
        onClick={dismiss}
      >
        {t("langSuggestion.action")}
      </Link>
      <button
        type="button"
        className="text-content-tertiary hover:text-accent"
        aria-label={t("langSuggestion.dismiss")}
        onClick={dismiss}
      >
        ×
      </button>
    </div>
  );
};

export default LanguageSuggestion;
