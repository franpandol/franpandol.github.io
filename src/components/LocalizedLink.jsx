import React from "react";
import { Link, NavLink, Navigate } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { localizePath, normalizeLang } from "../routing/locale";

/** Returns a function that maps an unprefixed path to the current language's URL. */
export const useLocalizePath = () => {
  const { i18n } = useTranslation();
  const lang = normalizeLang(i18n.language);
  return (path) => localizePath(path, lang);
};

export const LocalizedLink = ({ to, ...props }) => {
  const localize = useLocalizePath();
  return <Link to={localize(to)} {...props} />;
};

export const LocalizedNavLink = ({ to, ...props }) => {
  const localize = useLocalizePath();
  // `end` on the home link so "/" (or "/es") is not active on every page.
  return <NavLink to={localize(to)} end={to === "/"} {...props} />;
};

export const LocalizedNavigate = ({ to, ...props }) => {
  const localize = useLocalizePath();
  return <Navigate to={localize(to)} {...props} />;
};
