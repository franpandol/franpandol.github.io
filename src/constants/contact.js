export const EMAIL = "hire@franpandol.com";

/** Public profiles linked from the site and used as Person `sameAs` URLs. */
export const GITHUB_URL = "https://github.com/franpandol";
export const LINKEDIN_URL = "https://www.linkedin.com/in/franciscopandol/en/";

/** Legal name used on the CV export. */
export const PROFILE_ALTERNATE_NAME = "Francisco Julio Pandol Avalos";

/** The CV PDF as served from public/. */
export const CV_PDF_PATH = "/CV_Francisco_Pandol.pdf";

/**
 * Link target for "Download CV". In production it goes through functions/cv.js, which
 * counts the download and redirects to the PDF; the Vite dev server has no Functions. (`env` is
 * undefined when scripts/generate-site-md.mjs imports this file in plain Node.)
 */
export const CV_DOWNLOAD_URL = import.meta.env?.DEV ? CV_PDF_PATH : "/cv";
