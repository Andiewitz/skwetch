import { invoke } from "@tauri-apps/api/core";
import { Canvas as FabricCanvas } from "fabric";
import type { Layer } from "@/types/database";

export function exportPageAsPNG(
  page: Layer,
  fabric: FabricCanvas,
  scale: number = 2
): void {
  renderPage(fabric, page, scale).then((dataUrl) => {
    const filename = `${sanitizeFilename(page.name)}.png`;
    invoke("save_png", { dataUrl, suggestedName: filename }).catch((err) => {
      if (err !== "Save cancelled") {
        console.error("Export failed:", err);
      }
    });
  });
}

export function exportAllPagesAsPNG(
  layers: Layer[],
  fabric: FabricCanvas,
  scale: number = 2
): void {
  const pages = getPageLayers(layers);
  if (pages.length === 0) {
    alert("No pages found. Add a page first using the Pages menu.");
    return;
  }

  pages.forEach((page, i) => {
    setTimeout(() => {
      renderPage(fabric, page, scale).then((dataUrl) => {
        const filename = `${sanitizeFilename(page.name)}.png`;
        invoke("save_png", { dataUrl, suggestedName: filename }).catch((err) => {
          if (err !== "Save cancelled") {
            console.error("Export failed:", err);
          }
        });
      });
    }, i * 500);
  });
}

function renderPage(
  fabric: FabricCanvas,
  page: Layer,
  scale: number
): Promise<string> {
  return new Promise((resolve) => {
    // Render the full canvas to a raw HTMLCanvasElement at high res
    const srcCanvas = fabric.toCanvasElement(scale);
    const ctx = srcCanvas.getContext("2d")!;

    // Convert page bounds from fabric coords to pixel coords in the exported image
    const vpt = fabric.viewportTransform;
    const zoom = fabric.getZoom();
    const a = vpt?.[0] ?? zoom;
    const e = vpt?.[4] ?? 0;
    const f = vpt?.[5] ?? 0;

    const px = Math.round((page.x * a + e) * scale);
    const py = Math.round((page.y * a + f) * scale);
    const pw = Math.round(page.width * a * scale);
    const ph = Math.round(page.height * a * scale);

    // Crop to page bounds onto a clean canvas
    const out = document.createElement("canvas");
    out.width = pw;
    out.height = ph;
    const outCtx = out.getContext("2d")!;
    outCtx.drawImage(srcCanvas, px, py, pw, ph, 0, 0, pw, ph);

    resolve(out.toDataURL("image/png"));
  });
}

export function getPageLayers(layers: Layer[]): Layer[] {
  return layers.filter(
    (l) => l.layer_type === "rectangle" && l.fill_color === "#ffffff" && l.visible
  );
}

export function findChildLayers(page: Layer, allLayers: Layer[]): Layer[] {
  const pageRight = page.x + page.width;
  const pageBottom = page.y + page.height;

  return allLayers
    .filter((l) => {
      if (l.id === page.id) return false;
      if (!l.visible) return false;
      if (l.layer_type === "rectangle" && l.fill_color === "#ffffff") return false;

      const overlaps =
        l.x < pageRight && l.x + l.width > page.x &&
        l.y < pageBottom && l.y + l.height > page.y;
      return overlaps;
    })
    .sort((a, b) => a.z_index - b.z_index);
}

function sanitizeFilename(name: string): string {
  return name.replace(/[<>:"/\\|?*]/g, "_").replace(/\s+/g, "_");
}
