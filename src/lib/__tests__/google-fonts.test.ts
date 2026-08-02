import { describe, it, expect } from "vitest";
import { ALL_FONTS, FONT_CATEGORIES } from "@/lib/google-fonts";

describe("FONT_CATEGORIES", () => {
  it("has expected categories", () => {
    expect(FONT_CATEGORIES).toHaveProperty("Serif");
    expect(FONT_CATEGORIES).toHaveProperty("SansSerif");
    expect(FONT_CATEGORIES).toHaveProperty("Display");
    expect(FONT_CATEGORIES).toHaveProperty("Handwriting");
    expect(FONT_CATEGORIES).toHaveProperty("Monospace");
  });

  it("each category is a non-empty array of strings", () => {
    Object.values(FONT_CATEGORIES).forEach((fonts) => {
      expect(Array.isArray(fonts)).toBe(true);
      expect(fonts.length).toBeGreaterThan(0);
      fonts.forEach((f) => {
        expect(typeof f).toBe("string");
        expect(f.length).toBeGreaterThan(0);
      });
    });
  });

  it("SansSerif includes common fonts", () => {
    expect(FONT_CATEGORIES.SansSerif).toContain("Inter");
    expect(FONT_CATEGORIES.SansSerif).toContain("Roboto");
    expect(FONT_CATEGORIES.SansSerif).toContain("Open Sans");
    expect(FONT_CATEGORIES.SansSerif).toContain("Montserrat");
    expect(FONT_CATEGORIES.SansSerif).toContain("Poppins");
  });

  it("Serif includes common fonts", () => {
    expect(FONT_CATEGORIES.Serif).toContain("Playfair Display");
    expect(FONT_CATEGORIES.Serif).toContain("Merriweather");
    expect(FONT_CATEGORIES.Serif).toContain("Lora");
  });

  it("Monospace includes common fonts", () => {
    expect(FONT_CATEGORIES.Monospace).toContain("Fira Code");
    expect(FONT_CATEGORIES.Monospace).toContain("JetBrains Mono");
    expect(FONT_CATEGORIES.Monospace).toContain("Roboto Mono");
  });

  it("has no empty strings", () => {
    Object.values(FONT_CATEGORIES).forEach((fonts) => {
      fonts.forEach((f) => {
        expect(f.trim().length).toBeGreaterThan(0);
      });
    });
  });
});

describe("ALL_FONTS", () => {
  it("is a non-empty sorted array", () => {
    expect(ALL_FONTS.length).toBeGreaterThan(0);
    const sorted = [...ALL_FONTS].sort();
    expect(ALL_FONTS).toEqual(sorted);
  });

  it("contains unique entries", () => {
    const unique = new Set(ALL_FONTS);
    expect(unique.size).toBe(ALL_FONTS.length);
  });

  it("includes fonts from all categories", () => {
    expect(ALL_FONTS).toContain("Inter");
    expect(ALL_FONTS).toContain("Playfair Display");
    expect(ALL_FONTS).toContain("Fira Code");
    expect(ALL_FONTS).toContain("Caveat");
  });

  it("has more than 100 fonts", () => {
    expect(ALL_FONTS.length).toBeGreaterThan(100);
  });
});
