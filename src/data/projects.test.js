import { describe, expect, test } from "vitest";
import { selectedProjects } from "./projects";
import en from "../locales/en.json";
import es from "../locales/es.json";

describe("selected projects", () => {
  test("ids are unique", () => {
    const ids = selectedProjects.map((p) => p.id);
    expect(new Set(ids).size).toBe(ids.length);
  });

  test.each(selectedProjects.map((p) => [p.id, p]))(
    "%s has a public repo or demo link and a stack",
    (_id, project) => {
      expect(project.repoUrl || project.demoUrl).toMatch(/^https:\/\//);
      expect(project.stack.length).toBeGreaterThan(0);
    }
  );

  test.each(
    selectedProjects.flatMap((p) => [
      [p.id, "en", en],
      [p.id, "es", es],
    ])
  )("%s has complete %s copy", (id, _lang, locale) => {
    const copy = locale.projects.items[id];
    expect(copy, `missing projects.items.${id}`).toBeDefined();
    for (const field of ["name", "problem", "solution", "impact"]) {
      expect(copy[field], `${id}.${field}`).toEqual(expect.any(String));
      expect(copy[field].trim().length).toBeGreaterThan(0);
    }
  });
});
