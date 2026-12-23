/**
 * Returns `url` if it is a path on this site, otherwise `fallback`.
 * Use it on any redirect target that comes from the query string, so a crafted link
 * can't send users to another site.
 */
export function safeRedirectPath(url: unknown, fallback: string = "/"): string {
    if (typeof url !== "string" || !url.startsWith("/")) {
        return fallback;
    }

    // Parse like the browser does: "//evil.com", "/\evil.com" and "/<tab>/evil.com" all leave the site
    const base = "http://localhost";
    let parsed: URL;
    try {
        parsed = new URL(url, base);
    } catch {
        return fallback;
    }

    const path = parsed.pathname + parsed.search + parsed.hash;
    // "/.//evil.com" stays on the site when parsed, but normalizes to "//evil.com"
    if (parsed.origin !== base || path.startsWith("//")) {
        return fallback;
    }
    return path;
}
