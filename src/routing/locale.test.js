import { describe, expect, test } from "vitest";
import { langFromPath, localizePath, stripLang, normalizeLang } from "./locale";

describe("langFromPath", () => {
  test.each([
    ["/", "en"],
    ["/experience", "en"],
    ["/es", "es"],
    ["/es/", "es"],
    ["/es/skills", "es"],
    ["/espresso", "en"],
  ])("%s -> %s", (path, lang) => {
    expect(langFromPath(path)).toBe(lang);
  });
});

describe("stripLang", () => {
  test.each([
    ["/", "/"],
    ["/skills", "/skills"],
    ["/es", "/"],
    ["/es/", "/"],
    ["/es/skills", "/skills"],
    ["/espresso", "/espresso"],
  ])("%s -> %s", (path, stripped) => {
    expect(stripLang(path)).toBe(stripped);
  });
});

describe("localizePath", () => {
  test.each([
    ["/", "en", "/"],
    ["/skills", "en", "/skills"],
    ["/", "es", "/es"],
    ["/skills", "es", "/es/skills"],
    ["/contact#recruiters", "es", "/es/contact#recruiters"],
    ["/es/skills", "en", "/skills"],
    ["/es/skills", "es", "/es/skills"],
  ])("%s in %s -> %s", (path, lang, expected) => {
    expect(localizePath(path, lang)).toBe(expected);
  });
});

describe("normalizeLang", () => {
  test.each([
    ["es-AR", "es"],
    ["ES", "es"],
    ["en-US", "en"],
    ["fr", "en"],
    [undefined, "en"],
  ])("%s -> %s", (input, expected) => {
    expect(normalizeLang(input)).toBe(expected);
  });
});
