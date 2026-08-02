import { describe, it, expect } from "vitest";
import { getPageLayers, findChildLayers } from "@/lib/export";
import type { Layer } from "@/types/database";

function makeLayer(overrides: Partial<Layer> & { id: string }): Layer {
  return {
    design_id: "design-1",
    name: "Layer",
    layer_type: "rectangle",
    x: 0,
    y: 0,
    width: 100,
    height: 100,
    rotation: 0,
    opacity: 1,
    fill_color: "#6c63ff",
    stroke_color: null,
    stroke_width: 0,
    visible: true,
    locked: false,
    z_index: 0,
    properties: null,
    created_at: "2025-01-01",
    updated_at: "2025-01-01",
    ...overrides,
  };
}

describe("getPageLayers", () => {
  it("returns white visible rectangles as pages", () => {
    const layers = [
      makeLayer({ id: "page-1", fill_color: "#ffffff", layer_type: "rectangle" }),
      makeLayer({ id: "rect-1", fill_color: "#ff0000", layer_type: "rectangle" }),
    ];
    const pages = getPageLayers(layers);
    expect(pages).toHaveLength(1);
    expect(pages[0].id).toBe("page-1");
  });

  it("excludes non-white rectangles", () => {
    const layers = [
      makeLayer({ id: "rect-1", fill_color: "#ff0000", layer_type: "rectangle" }),
      makeLayer({ id: "rect-2", fill_color: "#00ff00", layer_type: "rectangle" }),
    ];
    expect(getPageLayers(layers)).toHaveLength(0);
  });

  it("excludes non-rectangle types", () => {
    const layers = [
      makeLayer({ id: "text-1", layer_type: "text", fill_color: "#ffffff" }),
      makeLayer({ id: "ellipse-1", layer_type: "ellipse", fill_color: "#ffffff" }),
    ];
    expect(getPageLayers(layers)).toHaveLength(0);
  });

  it("excludes invisible layers", () => {
    const layers = [
      makeLayer({ id: "page-1", fill_color: "#ffffff", visible: false }),
    ];
    expect(getPageLayers(layers)).toHaveLength(0);
  });

  it("returns multiple pages", () => {
    const layers = [
      makeLayer({ id: "page-1", fill_color: "#ffffff" }),
      makeLayer({ id: "page-2", fill_color: "#ffffff" }),
      makeLayer({ id: "page-3", fill_color: "#ffffff" }),
    ];
    expect(getPageLayers(layers)).toHaveLength(3);
  });

  it("returns empty array when no layers", () => {
    expect(getPageLayers([])).toHaveLength(0);
  });
});

describe("findChildLayers", () => {
  const page = makeLayer({
    id: "page-1",
    fill_color: "#ffffff",
    x: 100,
    y: 100,
    width: 500,
    height: 500,
  });

  it("excludes the page itself", () => {
    const result = findChildLayers(page, [page]);
    expect(result).toHaveLength(0);
  });

  it("finds objects fully inside the page", () => {
    const child = makeLayer({
      id: "child-1",
      layer_type: "ellipse",
      fill_color: "#ff0000",
      x: 200,
      y: 200,
      width: 50,
      height: 50,
    });
    const result = findChildLayers(page, [page, child]);
    expect(result).toHaveLength(1);
    expect(result[0].id).toBe("child-1");
  });

  it("finds objects partially overlapping the page", () => {
    const child = makeLayer({
      id: "child-1",
      layer_type: "text",
      fill_color: "#ffffff",
      x: 50,
      y: 50,
      width: 100,
      height: 100,
    });
    const result = findChildLayers(page, [page, child]);
    expect(result).toHaveLength(1);
  });

  it("excludes objects completely outside the page", () => {
    const child = makeLayer({
      id: "child-1",
      layer_type: "ellipse",
      fill_color: "#ff0000",
      x: 800,
      y: 800,
      width: 50,
      height: 50,
    });
    const result = findChildLayers(page, [page, child]);
    expect(result).toHaveLength(0);
  });

  it("excludes invisible children", () => {
    const child = makeLayer({
      id: "child-1",
      layer_type: "ellipse",
      fill_color: "#ff0000",
      x: 200,
      y: 200,
      width: 50,
      height: 50,
      visible: false,
    });
    const result = findChildLayers(page, [page, child]);
    expect(result).toHaveLength(0);
  });

  it("excludes other white rectangles (pages)", () => {
    const otherPage = makeLayer({
      id: "page-2",
      fill_color: "#ffffff",
      x: 200,
      y: 200,
      width: 50,
      height: 50,
    });
    const result = findChildLayers(page, [page, otherPage]);
    expect(result).toHaveLength(0);
  });

  it("sorts children by z_index ascending", () => {
    const child1 = makeLayer({
      id: "child-1",
      layer_type: "ellipse",
      fill_color: "#ff0000",
      x: 200,
      y: 200,
      width: 50,
      height: 50,
      z_index: 5,
    });
    const child2 = makeLayer({
      id: "child-2",
      layer_type: "ellipse",
      fill_color: "#00ff00",
      x: 300,
      y: 300,
      width: 50,
      height: 50,
      z_index: 1,
    });
    const child3 = makeLayer({
      id: "child-3",
      layer_type: "ellipse",
      fill_color: "#0000ff",
      x: 250,
      y: 250,
      width: 50,
      height: 50,
      z_index: 3,
    });
    const result = findChildLayers(page, [page, child1, child2, child3]);
    expect(result.map((l) => l.id)).toEqual(["child-2", "child-3", "child-1"]);
  });

  it("finds multiple children", () => {
    const children = [
      makeLayer({ id: "c1", layer_type: "ellipse", fill_color: "#ff0000", x: 150, y: 150, width: 50, height: 50 }),
      makeLayer({ id: "c2", layer_type: "ellipse", fill_color: "#00ff00", x: 300, y: 300, width: 50, height: 50 }),
      makeLayer({ id: "c3", layer_type: "ellipse", fill_color: "#0000ff", x: 400, y: 400, width: 50, height: 50 }),
    ];
    const result = findChildLayers(page, [page, ...children]);
    expect(result).toHaveLength(3);
  });

  it("handles edge-touching objects (just barely overlapping)", () => {
    const child = makeLayer({
      id: "child-1",
      layer_type: "ellipse",
      fill_color: "#ff0000",
      x: 599,
      y: 599,
      width: 100,
      height: 100,
    });
    const result = findChildLayers(page, [page, child]);
    expect(result).toHaveLength(1);
  });

  it("excludes objects exactly adjacent (not overlapping)", () => {
    const child = makeLayer({
      id: "child-1",
      layer_type: "ellipse",
      fill_color: "#ff0000",
      x: 600,
      y: 100,
      width: 50,
      height: 50,
    });
    const result = findChildLayers(page, [page, child]);
    expect(result).toHaveLength(0);
  });

  it("returns empty for empty layers array", () => {
    const result = findChildLayers(page, []);
    expect(result).toHaveLength(0);
  });
});
