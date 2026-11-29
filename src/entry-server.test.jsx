import React from "react";
import { act } from "@testing-library/react";
import { hydrateRoot } from "react-dom/client";
import { afterEach, describe, expect, test, vi } from "vitest";
import App from "./App";
import i18n from "./i18n";
import { render } from "./entry-server";

const hydrationErrors = (spy) =>
  spy.mock.calls
    .map((args) => args.map(String).join(" "))
    .filter((msg) => /hydrat|did not match|server rendered/i.test(msg));

afterEach(() => {
  window.history.pushState({}, "", "/");
  document.body.innerHTML = "";
});

describe("prerendered pages hydrate cleanly", () => {
  test.each(["/", "/es", "/experience", "/es/skills", "/projects", "/es/contact"])(
    "%s",
    async (url) => {
      const { html, lang } = await render(url);
      expect(html.length).toBeGreaterThan(500);

      window.history.pushState({}, "", url);
      await i18n.changeLanguage(lang);
      const container = document.createElement("div");
      container.innerHTML = html;
      document.body.appendChild(container);

      const spy = vi.spyOn(console, "error").mockImplementation(() => {});
      let root;
      await act(async () => {
        root = hydrateRoot(container, <App />);
      });
      const errors = hydrationErrors(spy);
      spy.mockRestore();
      act(() => root.unmount());

      expect(errors).toEqual([]);
    }
  );
});
