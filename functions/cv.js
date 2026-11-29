/**
 * GET /cv — count a CV download, then redirect to the PDF.
 *
 * Web Analytics only sees HTML page views, so the site's "Download CV" link goes
 * through here and writes one Analytics Engine data point per click:
 *   index: "cv", blobs: [referring path on this site, visitor country], doubles: [1]
 * The CV_DOWNLOADS binding is declared in wrangler.jsonc; it does not exist in local
 * dev, so recording is skipped there. Query with the Analytics Engine SQL API, e.g.
 *   SELECT blob1 AS page, blob2 AS country, SUM(_sample_interval) AS downloads
 *   FROM cv_downloads WHERE timestamp > NOW() - INTERVAL '30' DAY GROUP BY page, country
 */
export const CV_PATH = "/CV_Francisco_Pandol.pdf";

function sameSiteReferrerPath(request) {
  const referer = request.headers.get("Referer");
  if (!referer) return "";
  try {
    const ref = new URL(referer);
    return ref.host === new URL(request.url).host ? ref.pathname : "";
  } catch {
    return "";
  }
}

export async function onRequestGet({ request, env }) {
  try {
    env.CV_DOWNLOADS?.writeDataPoint({
      indexes: ["cv"],
      blobs: [sameSiteReferrerPath(request), request.cf?.country || ""],
      doubles: [1],
    });
  } catch {
    // Analytics must never block the download.
  }

  return new Response(null, {
    status: 302,
    headers: {
      Location: new URL(CV_PATH, request.url).toString(),
      "Cache-Control": "no-store",
    },
  });
}
