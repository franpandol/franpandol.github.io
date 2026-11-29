import { describe, expect, test, vi } from "vitest";
import { onRequestGet, CV_PATH } from "./cv.js";

const request = (headers = {}) =>
  new Request("https://franpandol.com/cv", { headers });

describe("GET /cv", () => {
  test("redirects to the PDF", async () => {
    const res = await onRequestGet({ request: request(), env: {} });
    expect(res.status).toBe(302);
    expect(res.headers.get("Location")).toBe(`https://franpandol.com${CV_PATH}`);
    expect(res.headers.get("Cache-Control")).toBe("no-store");
  });

  test("records a download in Analytics Engine when bound", async () => {
    const writeDataPoint = vi.fn();
    const req = request({ Referer: "https://franpandol.com/es/contact" });
    req.cf = { country: "AR" };

    await onRequestGet({ request: req, env: { CV_DOWNLOADS: { writeDataPoint } } });

    expect(writeDataPoint).toHaveBeenCalledWith({
      indexes: ["cv"],
      blobs: ["/es/contact", "AR"],
      doubles: [1],
    });
  });

  test("ignores referers from other sites and missing country", async () => {
    const writeDataPoint = vi.fn();
    await onRequestGet({
      request: request({ Referer: "https://elsewhere.example/page" }),
      env: { CV_DOWNLOADS: { writeDataPoint } },
    });
    expect(writeDataPoint).toHaveBeenCalledWith({
      indexes: ["cv"],
      blobs: ["", ""],
      doubles: [1],
    });
  });

  test("still redirects if recording fails", async () => {
    const writeDataPoint = vi.fn(() => {
      throw new Error("boom");
    });
    const res = await onRequestGet({
      request: request(),
      env: { CV_DOWNLOADS: { writeDataPoint } },
    });
    expect(res.status).toBe(302);
  });
});
