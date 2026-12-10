/**
 * Person structured data for search engines and LLM retrieval.
 * Fields come from the same profile sources the pages and markdown exports use.
 */
import i18n from "../i18n";
import {
  EMAIL,
  GITHUB_URL,
  LINKEDIN_URL,
  PROFILE_ALTERNATE_NAME,
} from "../constants/contact";
import experienceEn from "../data/experience.json";
import experienceEs from "../data/experience.es.json";

const experienceFor = (lang) => (lang === "es" ? experienceEs : experienceEn);

const currentRole = (lang) =>
  experienceFor(lang).experiences.find((exp) => exp.current === true);

const knowsAbout = (lang) => {
  const groups = i18n.getFixedT(lang)("skills.groups", { returnObjects: true });
  if (!groups || typeof groups !== "object") return [];
  return Object.values(groups).flatMap((group) =>
    Array.isArray(group?.items) ? group.items : []
  );
};

/** JSON for a <script> tag: markup characters stay escaped so text cannot close the tag. */
export const serializeJsonLd = (data) =>
  JSON.stringify(data)
    .replace(/</g, "\\u003c")
    .replace(/>/g, "\\u003e")
    .replace(/&/g, "\\u0026")
    .replace(/\u2028/g, "\\u2028")
    .replace(/\u2029/g, "\\u2029");

export const buildPersonJsonLd = (meta, siteUrl, imageUrl) => {
  const lang = meta.lang === "es" ? "es" : "en";
  const t = i18n.getFixedT(lang);
  const role = currentRole(lang);
  const personId = `${siteUrl}/#person`;
  const websiteId = `${siteUrl}/#website`;
  const homeUrl = lang === "es" ? `${siteUrl}/es` : `${siteUrl}/`;
  const isHome = meta.path === "/";

  const person = {
    "@type": "Person",
    "@id": personId,
    name: t("nav.brand"),
    alternateName: PROFILE_ALTERNATE_NAME,
    givenName: "Francisco",
    familyName: "Pandol",
    url: `${siteUrl}/`,
    image: imageUrl,
    email: EMAIL,
    description: t("meta.description"),
    sameAs: [GITHUB_URL, LINKEDIN_URL],
    knowsAbout: knowsAbout(lang),
    mainEntityOfPage: homeUrl,
  };

  if (role?.role) person.jobTitle = role.role;
  if (role?.company) {
    person.worksFor = { "@type": "Organization", name: role.company };
  }

  const page = {
    "@type": isHome ? "ProfilePage" : "WebPage",
    "@id": `${meta.canonical}#webpage`,
    url: meta.canonical,
    name: meta.title,
    description: meta.description,
    inLanguage: lang,
    isPartOf: { "@id": websiteId },
    about: { "@id": personId },
  };
  if (isHome) page.mainEntity = { "@id": personId };

  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "WebSite",
        "@id": websiteId,
        url: `${siteUrl}/`,
        name: t("nav.brand"),
        inLanguage: ["en", "es"],
        publisher: { "@id": personId },
      },
      page,
      person,
    ],
  };
};

export const renderPersonJsonLd = (meta, siteUrl, imageUrl) => {
  if (meta.noindex || !meta.canonical) return "";
  const json = serializeJsonLd(buildPersonJsonLd(meta, siteUrl, imageUrl));
  return `<script type="application/ld+json" data-seo="person">${json}</script>`;
};
