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

  test("404 pages omit Person JSON-LD", () => {
    const html = renderHeadTags(getPageMeta("/nope"));
    expect(html).not.toContain("application/ld+json");
  });
});

const readJsonLd = (html) => {
  const match = html.match(
    /<script type="application\/ld\+json" data-seo="person">([\s\S]*?)<\/script>/
  );
  expect(match).not.toBeNull();
  return JSON.parse(match[1]);
};

const graphNode = (data, type) => data["@graph"].find((node) => node["@type"] === type);

describe("Person JSON-LD", () => {
  test("home page describes Francisco Pandol from the profile sources", () => {
    const html = renderHeadTags(getPageMeta("/"));
    const data = readJsonLd(html);
    const person = graphNode(data, "Person");
    const page = graphNode(data, "ProfilePage");

    expect(data["@context"]).toBe("https://schema.org");
    expect(person["@id"]).toBe(`${SITE_URL}/#person`);
    expect(person.name).toBe("Francisco Pandol");
    expect(person.alternateName).toBe("Francisco Julio Pandol Avalos");
    expect(person.url).toBe(`${SITE_URL}/`);
    expect(person.email).toBe("hire@franpandol.com");
    expect(person.image).toBe(`${SITE_URL}/og-franpandol.jpg`);
    expect(person.jobTitle).toBe("Backend Tech Lead");
    expect(person.worksFor).toEqual({
      "@type": "Organization",
      name: "Dexter Development",
    });
    expect(person.description).toBe(getPageMeta("/").description);
    expect(person.sameAs).toEqual([
      "https://github.com/franpandol",
      "https://www.linkedin.com/in/franciscopandol/en/",
    ]);
    expect(person.knowsAbout).toContain("Python");
    expect(person.knowsAbout).toContain("Django");
    expect(page.url).toBe(`${SITE_URL}/`);
    expect(page.mainEntity).toEqual({ "@id": `${SITE_URL}/#person` });
    expect(page.inLanguage).toBe("en");
  });

  test("Spanish pages localize the person description and current role", () => {
    const data = readJsonLd(renderHeadTags(getPageMeta("/es")));
    const person = graphNode(data, "Person");
    const page = graphNode(data, "ProfilePage");

    expect(person.jobTitle).toBe("Líder técnico backend");
    expect(person.description).toBe(getPageMeta("/es").description);
    expect(person.knowsAbout).toContain("Sistemas distribuidos");
    expect(page.url).toBe(`${SITE_URL}/es`);
    expect(page.inLanguage).toBe("es");
  });

  test("inner pages keep the same Person and describe the current page", () => {
    const data = readJsonLd(renderHeadTags(getPageMeta("/skills")));
    const person = graphNode(data, "Person");
    const page = graphNode(data, "WebPage");

    expect(person["@id"]).toBe(`${SITE_URL}/#person`);
    expect(page.url).toBe(`${SITE_URL}/skills`);
    expect(page.name).toBe("Skills · Francisco Pandol");
    expect(page.about).toEqual({ "@id": `${SITE_URL}/#person` });
  });

  test("escapes markup so profile text cannot close the script tag", () => {
    const html = renderHeadTags({
      ...getPageMeta("/"),
      description: 'Uses </script><script>alert(1)</script> & "quotes"',
    });
    expect(html).not.toContain("</script><script>");
    expect(html).toContain("\\u003c/script\\u003e");
    const page = graphNode(readJsonLd(html), "ProfilePage");
    expect(page.description).toBe('Uses </script><script>alert(1)</script> & "quotes"');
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
