import {safeRedirectPath} from "@/utils/urlUtils";

describe("safeRedirectPath", () => {
    it.each(["/", "/about", "/projects/1?tab=info#top", "/search?next=https://example.com"])("keeps %s", (url) => {
        expect(safeRedirectPath(url)).toBe(url);
    });

    it.each([
        "https://evil.com",
        "//evil.com",
        "/\\evil.com",
        "/\t/evil.com",
        "/.//evil.com",
        "/a/..//evil.com",
        "//",
        "javascript:alert(1)",
        "about",
        "",
        undefined,
        ["/about", "/other"],
    ])("rejects %j", (url) => {
        expect(safeRedirectPath(url)).toBe("/");
    });

    it("uses the given fallback", () => {
        expect(safeRedirectPath("https://evil.com", "/home")).toBe("/home");
    });
});
