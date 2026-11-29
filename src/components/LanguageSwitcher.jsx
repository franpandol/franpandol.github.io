import React from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { PREFERENCE_KEY, langFromPath, localizePath } from "../routing/locale";

const btn =
  "rounded border border-surface-border px-2 py-1 text-xs font-medium transition hover:border-accent-muted hover:text-accent";
const active = "border-accent-muted bg-surface-raised text-accent";

const LanguageSwitcher = () => {
  const { t } = useTranslation();
  const { pathname, hash } = useLocation();
  const navigate = useNavigate();
  const current = langFromPath(pathname);

  // Navigating is enough: LangLayout switches i18n to match the new URL.
  const choose = (lang) => {
    try {
      window.localStorage.setItem(PREFERENCE_KEY, lang);
    } catch {
      /* storage unavailable (private mode): the URL still carries the language */
    }
    if (lang !== current) navigate(localizePath(pathname, lang) + hash);
  };

  return (
    <div className="flex items-center gap-1" role="group" aria-label={t("common.language")}>
      {["en", "es"].map((lang) => (
        <button
          key={lang}
          type="button"
          lang={lang}
          aria-pressed={current === lang}
          className={`${btn} ${current === lang ? active : "text-content-tertiary"}`}
          onClick={() => choose(lang)}
        >
          {lang.toUpperCase()}
        </button>
      ))}
    </div>
  );
};

export default LanguageSwitcher;
