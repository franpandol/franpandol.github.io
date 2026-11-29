import React, { useEffect } from "react";
import { Outlet } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { normalizeLang } from "./locale";

/**
 * Route wrapper for one language tree. Keeps i18n in sync with the URL (e.g. after the
 * back button crosses from /es/... to /...) and holds rendering until it matches, so
 * pages never render with the wrong language or build links with the wrong prefix.
 */
const LangLayout = ({ lang }) => {
  const { i18n } = useTranslation();
  const inSync = normalizeLang(i18n.language) === lang;

  useEffect(() => {
    if (!inSync) i18n.changeLanguage(lang);
  }, [i18n, lang, inSync]);

  return inSync ? <Outlet /> : null;
};

export default LangLayout;
