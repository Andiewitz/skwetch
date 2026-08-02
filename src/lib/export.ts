import { invoke } from "@tauri-apps/api/core";
import { Canvas as FabricCanvas, util, FabricObject } from "fabric";
import type { Layer } from "@/types/database";

function sanitizeFilename(name: string): string {
  return name.replace(/[<>:"/\\|?*]/g, "_").replace(/\s+/g, "_");
}

async function exportSinglePage(
  page: Layer,
  fabric: FabricCanvas,
  allLayers: Layer[],
  format: "png" | "jpeg",
  scale: number = 2
): Promise<void> {
  const childLayers = findPageChildren(page, allLayers);
  const childIds = new Set(childLayers.map((l) => l.id));

  const childObjects = fabric.getObjects().filter((obj) => obj.id && childIds.has(obj.id));

  const bounds = [page, ...childLayers].reduce(
    (acc, l) => ({
      minX: Math.min(acc.minX, l.x),
      minY: Math.min(acc.minY, l.y),
      maxX: Math.max(acc.maxX, l.x + l.width),
      maxY: Math.max(acc.maxY, l.y + l.height),
    }),
    { minX: page.x, minY: page.y, maxX: page.x + page.width, maxY: page.y + page.height }
  );
  const originX = bounds.minX;
  const originY = bounds.minY;

  const serializedObjects = childObjects.map((obj) => {
    const s = obj.toObject(["id"]) as Record<string, unknown>;
    const left = (s.left as number) ?? 0;
    const top = (s.top as number) ?? 0;
    return {
      ...s,
      left: left - originX,
      top: top - originY,
    };
  });

  const el = document.createElement("canvas");
  const offscreen = new FabricCanvas(el, {
    width: Math.max(1, Math.round(bounds.maxX - bounds.minX)),
    height: Math.max(1, Math.round(bounds.maxY - bounds.minY)),
    backgroundColor: "#ffffff",
    renderOnAddRemove: false,
  });

  try {
    const enlivened = await util.enlivenObjects(serializedObjects);
    offscreen.add(...(enlivened as FabricObject[]));
    offscreen.renderAll();

    const dataUrl = offscreen.toDataURL({
      format,
      multiplier: scale,
      ...(format === "jpeg" && { quality: 0.92 }),
    });

    const ext = format === "png" ? "png" : "jpg";
    const filename = `${sanitizeFilename(page.name)}.${ext}`;
    const cmd = format === "png" ? "save_png" : "save_jpeg";

    await invoke(cmd, { dataUrl, suggestedName: filename }).catch((err) => {
      if (err !== "Save cancelled") {
        console.error("Export failed:", err);
      }
    });
  } finally {
    offscreen.dispose();
  }
}

export async function exportPageAs(
  page: Layer,
  fabric: FabricCanvas,
  allLayers: Layer[],
  format: "png" | "jpeg",
  scale: number = 2
): Promise<void> {
  await exportSinglePage(page, fabric, allLayers, format, scale);
}

export async function exportAllPagesAs(
  layers: Layer[],
  fabric: FabricCanvas,
  format: "png" | "jpeg",
  scale: number = 2
): Promise<void> {
  const pages = getPageLayers(layers);
  if (pages.length === 0) {
    alert("No pages to export.");
    return;
  }

  for (const page of pages) {
    await exportSinglePage(page, fabric, layers, format, scale);
  }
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

export function findPageChildren(page: Layer, allLayers: Layer[]): Layer[] {
  return allLayers
    .filter((l) => {
      if (l.id === page.id) return false;
      if (!l.visible) return false;
      if (l.layer_type === "rectangle" && l.fill_color === "#ffffff") return false;
      return l.z_index > page.z_index;
    })
    .sort((a, b) => a.z_index - b.z_index);
}