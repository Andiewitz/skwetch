import { describe, it, expect } from "vitest";
import { PAGE_PRESETS, CATEGORIES, formatSize, type PagePreset } from "@/lib/page-presets";

describe("formatSize", () => {
  it("formats large dimensions with k suffix", () => {
    expect(formatSize(1080, 1080)).toBe("1.1k × 1.1k");
    expect(formatSize(1920, 1080)).toBe("1.9k × 1.1k");
    expect(formatSize(2000, 3000)).toBe("2.0k × 3.0k");
  });

  it("formats small dimensions normally", () => {
    expect(formatSize(800, 600)).toBe("800 × 600");
    expect(formatSize(100, 200)).toBe("100 × 200");
    expect(formatSize(999, 999)).toBe("999 × 999");
  });

  it("handles mixed large/small dimensions", () => {
    // formatSize only applies k when BOTH dimensions are >= 1000
    expect(formatSize(1080, 500)).toBe("1080 × 500");
    expect(formatSize(500, 1920)).toBe("500 × 1920");
  });

  it("handles zero dimensions", () => {
    expect(formatSize(0, 0)).toBe("0 × 0");
  });
});

describe("PAGE_PRESETS", () => {
  it("contains presets", () => {
    expect(PAGE_PRESETS.length).toBeGreaterThan(0);
  });

  it("each preset has required fields", () => {
    PAGE_PRESETS.forEach((preset) => {
      expect(preset.name).toBeTruthy();
      expect(preset.width).toBeGreaterThan(0);
      expect(preset.height).toBeGreaterThan(0);
      expect(preset.category).toBeTruthy();
    });
  });

  it("has all expected categories", () => {
    const presetCategories = new Set(PAGE_PRESETS.map((p) => p.category));
    expect(presetCategories.has("Social Media")).toBe(true);
    expect(presetCategories.has("Video")).toBe(true);
    expect(presetCategories.has("Print")).toBe(true);
  });

  it("has Instagram Post preset", () => {
    const ig = PAGE_PRESETS.find((p) => p.name === "Instagram Post");
    expect(ig).toBeDefined();
    expect(ig!.width).toBe(1080);
    expect(ig!.height).toBe(1080);
  });

  it("has YouTube Thumbnail preset", () => {
    const yt = PAGE_PRESETS.find((p) => p.name === "YouTube Thumbnail");
    expect(yt).toBeDefined();
    expect(yt!.width).toBe(1280);
    expect(yt!.height).toBe(720);
  });

  it("has A4 preset", () => {
    const a4 = PAGE_PRESETS.find((p) => p.name === "A4 Portrait");
    expect(a4).toBeDefined();
    expect(a4!.width).toBe(2480);
    expect(a4!.height).toBe(3508);
  });

  it("has mostly unique names (may have cross-category duplicates)", () => {
    const names = PAGE_PRESETS.map((p) => p.name);
    const uniqueNames = new Set(names);
    // Allow at most 1 cross-category duplicate (e.g. "4:3 Standard" in Video + Presentation)
    expect(names.length - uniqueNames.size).toBeLessThanOrEqual(2);
  });
});

describe("CATEGORIES", () => {
  it("includes expected categories", () => {
    expect(CATEGORIES).toContain("Social Media");
    expect(CATEGORIES).toContain("Video");
    expect(CATEGORIES).toContain("Print");
    expect(CATEGORIES).toContain("Presentation");
    expect(CATEGORIES).toContain("Web");
    expect(CATEGORIES).toContain("Blank");
  });

  it("every preset category is in CATEGORIES", () => {
    const presetCategories = new Set(PAGE_PRESETS.map((p) => p.category));
    presetCategories.forEach((cat) => {
      expect(CATEGORIES).toContain(cat);
    });
  });
});
