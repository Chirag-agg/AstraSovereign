/** Set only for the static public website, which has no backend behind it. */
export const PUBLIC_SITE = process.env.NEXT_PUBLIC_PUBLIC_SITE === "true";

export const REPO_URL = "https://github.com/Chirag-agg/AstraSovereign";

const BASE_PATH = process.env.NEXT_PUBLIC_BASE_PATH || "";

/** Prefix a root-relative path for places Next.js does not do it: plain <a>, canvas images. */
export function withBase(path: string): string {
  return path.startsWith("/") ? `${BASE_PATH}${path}` : path;
}

/** Where a "sign in" link goes. The public website has nothing to sign in to. */
export function siteHref(path: string): string {
  return PUBLIC_SITE && path.includes("login=1") ? `${REPO_URL}#getting-started` : withBase(path);
}
