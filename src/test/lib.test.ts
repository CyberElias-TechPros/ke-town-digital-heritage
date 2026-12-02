import { describe, it, expect } from "vitest";
import { asList } from "@/lib/api";
import { pageMeta, routeMetadata } from "@/lib/seo";

describe("asList", () => {
  it("passes arrays through", () => {
    expect(asList([1, 2, 3])).toEqual([1, 2, 3]);
  });

  it("unwraps single-key collection envelopes", () => {
    expect(asList({ news: [{ id: "n1" }] })).toEqual([{ id: "n1" }]);
  });

  it("picks a named key when several arrays exist", () => {
    const data = { events: [1], past: [2, 3] };
    expect(asList(data, "past")).toEqual([2, 3]);
  });

  it("returns [] for non-collection shapes", () => {
    expect(asList({ error: "nope" })).toEqual([]);
    expect(asList(null)).toEqual([]);
    expect(asList(undefined)).toEqual([]);
  });
});

describe("seo registry", () => {
  it("serves the homepage metadata", () => {
    const meta = pageMeta("/");
    expect(meta.title).toContain("KE Kingdom");
    expect(meta.desc.length).toBeGreaterThan(20);
  });

  it("falls back to defaults for unknown routes", () => {
    const meta = pageMeta("/nope");
    expect(meta.title).toBeTruthy();
    expect(meta.keywords).toBeTruthy();
  });

  it("builds absolute canonical + OG URLs", () => {
    const meta = routeMetadata("/history");
    expect(meta.alternates?.canonical).toBe("https://ke.freegameplay.site/history");
    expect(meta.openGraph?.url).toBe("https://ke.freegameplay.site/history");
  });
});
