import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, expect, test } from "vitest";
import App from "../App";
import i18n from "../i18n";
import { PREFERENCE_KEY } from "./locale";

const visit = (path) => {
  window.history.pushState({}, "", path);
  return render(<App />);
};

beforeEach(async () => {
  window.localStorage.clear();
  window.sessionStorage.clear();
  await i18n.changeLanguage("en");
});

afterEach(() => {
  window.history.pushState({}, "", "/");
});

test("Spanish URLs render Spanish copy", async () => {
  visit("/es/skills");
  expect(await screen.findByRole("link", { name: "Experiencia" })).toBeInTheDocument();
  expect(document.documentElement.lang).toBe("es");
});

test("English URLs render English copy even if Spanish was stored", async () => {
  window.localStorage.setItem(PREFERENCE_KEY, "es");
  visit("/skills");
  expect(await screen.findByRole("link", { name: "Experience" })).toBeInTheDocument();
});

test("nav links keep the language prefix", async () => {
  visit("/es/skills");
  const link = await screen.findByRole("link", { name: "Proyectos" });
  expect(link).toHaveAttribute("href", "/es/projects");
});

test("language switcher moves to the same page in the other language", async () => {
  visit("/skills");
  fireEvent.click(screen.getByRole("button", { name: "ES" }));
  await waitFor(() => expect(window.location.pathname).toBe("/es/skills"));
  expect(await screen.findByRole("link", { name: "Experiencia" })).toBeInTheDocument();
  expect(window.localStorage.getItem(PREFERENCE_KEY)).toBe("es");
});

test("old /work route redirects inside the Spanish tree", async () => {
  visit("/es/work");
  await waitFor(() => expect(window.location.pathname).toBe("/es/projects"));
});

test("unknown paths render a 404 page instead of redirecting home", async () => {
  visit("/does-not-exist");
  expect(
    await screen.findByRole("heading", { level: 1, name: /page not found/i })
  ).toBeInTheDocument();
  expect(window.location.pathname).toBe("/does-not-exist");
});

test("unknown Spanish paths render the Spanish 404 page", async () => {
  visit("/es/no-existe");
  expect(
    await screen.findByRole("heading", { level: 1, name: /página no encontrada/i })
  ).toBeInTheDocument();
});

test("suggests the Spanish version when the visitor prefers Spanish", async () => {
  window.localStorage.setItem(PREFERENCE_KEY, "es");
  visit("/skills");
  const suggestion = await screen.findByRole("link", { name: /ver en español/i });
  expect(suggestion).toHaveAttribute("href", "/es/skills");
});

test("no suggestion when the URL already matches the preference", async () => {
  window.localStorage.setItem(PREFERENCE_KEY, "es");
  visit("/es/skills");
  await screen.findByRole("link", { name: "Experiencia" });
  expect(screen.queryByRole("link", { name: /view in english|ver en español/i })).toBeNull();
});
