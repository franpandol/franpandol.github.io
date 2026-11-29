import { describe, expect, test } from "vitest";
import { PAGES, SITE_URL, buildSitemap, getPageMeta, renderHeadTags } from "./pageMeta";

describe("getPageMeta", () => {
  test("home in English uses the site title and root canonical", () => {
    const meta = getPageMeta("/");
    expect(meta.lang).toBe("en");
    expect(meta.title).toBe("Francisco Pandol · Software Project Leader · Backend");
    expect(meta.canonical).toBe(`${SITE_URL}/`);
    expect(meta.alternates).toEqual({ en: `${SITE_URL}/`, es: `${SITE_URL}/es` });
    expect(meta.noindex).toBe(false);
  });

  test("inner pages get their own title and description", () => {
    const meta = getPageMeta("/skills");
    expect(meta.title).toBe("Skills · Francisco Pandol");
    expect(meta.description).toMatch(/^Backend, systems, cloud/);
    expect(meta.canonical).toBe(`${SITE_URL}/skills`);
  });

  test("Spanish pages are localized and point back to English", () => {
    const meta = getPageMeta("/es/experience");
    expect(meta.lang).toBe("es");
    expect(meta.title).toBe("Experiencia · Francisco Pandol");
    expect(meta.canonical).toBe(`${SITE_URL}/es/experience`);
    expect(meta.alternates).toEqual({
      en: `${SITE_URL}/experience`,
      es: `${SITE_URL}/es/experience`,
    });
  });

  test("unknown paths are 404 pages: noindex, no canonical", () => {
    const meta = getPageMeta("/nope");
    expect(meta.noindex).toBe(true);
    expect(meta.canonical).toBeNull();
    expect(meta.title).toBe("Page not found · Francisco Pandol");
  });
});

describe("renderHeadTags", () => {
  test("emits canonical, hreflang, OG and escapes content", () => {
    const html = renderHeadTags({
      ...getPageMeta("/es/skills"),
      description: 'Uses "quotes" & <tags>',
    });
    expect(html).toContain("<title>Habilidades · Francisco Pandol</title>");
    expect(html).toContain(`<link rel="canonical" href="${SITE_URL}/es/skills" />`);
    expect(html).toContain(`<link rel="alternate" hreflang="en" href="${SITE_URL}/skills" />`);
    expect(html).toContain(`<link rel="alternate" hreflang="es" href="${SITE_URL}/es/skills" />`);
    expect(html).toContain(
      `<link rel="alternate" hreflang="x-default" href="${SITE_URL}/skills" />`
    );
    expect(html).toContain('<meta property="og:locale" content="es_AR" />');
    expect(html).toContain("Uses &quot;quotes&quot; &amp; &lt;tags&gt;");
    expect(html).not.toContain("noindex");
  });

  test("404 pages are noindex", () => {
    const html = renderHeadTags(getPageMeta("/nope"));
    expect(html).toContain('<meta name="robots" content="noindex" />');
    expect(html).not.toContain('rel="canonical"');
  });
});

describe("buildSitemap", () => {
  test("lists every page in both languages with alternates", () => {
    const xml = buildSitemap();
    expect(xml.match(/<url>/g)).toHaveLength(PAGES.length * 2);
    expect(xml).toContain(`<loc>${SITE_URL}/es/contact</loc>`);
    expect(xml).toContain(
      `<xhtml:link rel="alternate" hreflang="es" href="${SITE_URL}/es/contact" />`
    );
  });
});
