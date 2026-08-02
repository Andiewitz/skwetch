"use client";

import { useEffect, useRef, useState } from "react";
import { Canvas as FabricCanvas, Rect, Ellipse, Textbox, Line, type FabricObject } from "fabric";
import type { Layer } from "@/types/database";
import { loadGoogleFont } from "@/lib/google-fonts";
import { ContextMenu, type ContextMenuItem } from "./context-menu";
import {
  Trash2,
  Copy,
  Clipboard,
  Scissors,
  CopyPlus,
  ArrowUpToLine,
  ArrowUp,
  ArrowDown,
  ArrowDownToLine,
  Lock,
  Unlock,
  Square,
  Circle,
  Type,
  Minus,
  Download,
} from "lucide-react";

interface CanvasProps {
  layers: Layer[];
  selectedLayerId: string | null;
  activeTool: string;
  onSelectLayer: (id: string | null) => void;
  onLayerCreated: (id: string) => void;
  onObjectMoved: (id: string, x: number, y: number) => void;
  onDeleteLayer: (id: string) => void;
  onDuplicateLayer: (id: string) => void;
  onReorder: (id: string, direction: "up" | "down" | "front" | "back") => void;
  onLockToggle: (id: string, locked: boolean) => void;
  onCopyLayer: (id: string) => void;
  onPasteLayer: (x: number, y: number) => void;
  onAddShape: (type: string, x: number, y: number) => void;
}

export function Canvas({
  layers,
  selectedLayerId,
  activeTool,
  onSelectLayer,
  onLayerCreated,
  onObjectMoved,
  onDeleteLayer,
  onDuplicateLayer,
  onReorder,
  onLockToggle,
  onCopyLayer,
  onPasteLayer,
  onAddShape,
}: CanvasProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const fabricRef = useRef<FabricCanvas | null>(null);

  // Expose fabric instance globally so properties panel can update active object directly
  useEffect(() => {
    (window as any).__fabricCanvas = fabricRef;
    return () => { (window as any).__fabricCanvas = null; };
  }, []);
  const [ready, setReady] = useState(false);
  const layersRef = useRef(layers);
  layersRef.current = layers;
  const setContextMenuRef = useRef<React.Dispatch<React.SetStateAction<{
    x: number;
    y: number;
    layerId?: string;
    locked?: boolean;
  } | null>> | null>(null);
  const [contextMenu, _setContextMenu] = useState<{
    x: number;
    y: number;
    layerId?: string;
    locked?: boolean;
  } | null>(null);
  setContextMenuRef.current = _setContextMenu;

  // Initialize Fabric canvas
  useEffect(() => {
    if (!canvasRef.current || !containerRef.current) return;

    const container = containerRef.current;
    const fabric = new FabricCanvas(canvasRef.current, {
      width: container.clientWidth,
      height: container.clientHeight,
      backgroundColor: "#1a1a1a",
      selection: true,
      preserveObjectStacking: true,
    });

    fabricRef.current = fabric;
    setReady(true);

    // Mouse wheel zoom
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    fabric.on("mouse:wheel", (opt: any) => {
      const delta = opt.e.deltaY;
      let zoom = fabric.getZoom();
      zoom *= 0.999 ** delta;
      zoom = Math.min(Math.max(zoom, 0.01), 32);
      fabric.zoomToPoint({ x: opt.e.offsetX, y: opt.e.offsetY } as any, zoom);
      opt.e.preventDefault();
      opt.e.stopPropagation();
    });

    const resizeObserver = new ResizeObserver(() => {
      fabric.setDimensions({
        width: container.clientWidth,
        height: container.clientHeight,
      });
      fabric.renderAll();
    });
    resizeObserver.observe(container);

    fabric.on("selection:created", (e) => {
      const obj = e.selected?.[0];
      if (obj?.id) onSelectLayer(obj.id);
    });
    fabric.on("selection:updated", (e) => {
      const obj = e.selected?.[0];
      if (obj?.id) onSelectLayer(obj.id);
    });
    fabric.on("selection:cleared", () => {
      onSelectLayer(null);
    });

    fabric.on("object:modified", (e) => {
      const obj = e.target;
      if (obj?.id) {
        onObjectMoved(obj.id, obj.left || 0, obj.top || 0);
      }
    });

    // Right-click handler via native contextmenu event
    const handleContextMenu = (e: MouseEvent) => {
      e.preventDefault();
      e.stopPropagation();

      let hit: FabricObject | null = null;
      try {
        const pointer = fabric.getScenePoint(e);
        const objects = fabric.getObjects();
        for (let i = objects.length - 1; i >= 0; i--) {
          const obj = objects[i];
          if (obj.visible && obj.containsPoint(pointer)) {
            hit = obj;
            break;
          }
        }
      } catch {
        // fallback: just show empty context menu
      }

      if (hit?.id) {
        const layer = layersRef.current.find((l) => l.id === hit!.id);
        setContextMenuRef.current?.({
          x: e.clientX,
          y: e.clientY,
          layerId: hit.id,
          locked: layer?.locked ?? false,
        });
        if (!layer?.locked) {
          fabric.setActiveObject(hit);
          fabric.renderAll();
        }
      } else {
        setContextMenuRef.current?.({
          x: e.clientX,
          y: e.clientY,
        });
      }
    };
    container.addEventListener("contextmenu", handleContextMenu, true);

    const handleFontLoaded = () => {
      const f = fabricRef.current;
      if (f) f.renderAll();
    };
    document.fonts.addEventListener("loadingdone", handleFontLoaded);

    return () => {
      resizeObserver.disconnect();
      container.removeEventListener("contextmenu", handleContextMenu, true);
      document.fonts.removeEventListener("loadingdone", handleFontLoaded);
      fabric.dispose();
      fabricRef.current = null;
    };
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  // Sync layers to canvas
  useEffect(() => {
    const fabric = fabricRef.current;
    if (!fabric || !ready) return;

    const layerIds = new Set(layers.map((l) => l.id));

    // Remove orphaned objects (real id not in layers) and temp objects
    fabric.getObjects().forEach((obj) => {
      if (obj.id && !obj.id.startsWith("temp-") && !layerIds.has(obj.id)) {
        fabric.remove(obj);
      }
    });

    // Clean up adopted temp objects
    const allObjects = fabric.getObjects();
    const tempObjects = allObjects.filter((o) => o.id?.startsWith("temp-"));
    const adoptedTempIds = new Set<string>();

    layers.forEach((layer) => {
      const existing = fabric.getObjects().find((o) => o.id === layer.id);

      if (existing) {
        const isTextbox = existing instanceof Textbox;
        const isEditing = isTextbox && (existing as Textbox).isEditing;

        existing.set({
          left: layer.x,
          top: layer.y,
          opacity: layer.opacity,
          angle: layer.rotation,
          visible: layer.visible,
          selectable: !layer.locked,
          evented: !layer.locked,
        });

        if (isTextbox) {
          try {
            const props = JSON.parse(layer.properties || "{}");
            const textUpdate: Record<string, unknown> = {};
            if (props.fontSize) textUpdate.fontSize = props.fontSize;
            if (props.fontFamily) {
              textUpdate.fontFamily = `"${props.fontFamily}", sans-serif`;
              loadGoogleFont(props.fontFamily).then(() => {
                const obj = fabric.getObjects().find((o) => o.id === layer.id);
                if (obj instanceof Textbox) {
                  obj.set({ fontFamily: `"${props.fontFamily}", sans-serif` });
                  fabric.renderAll();
                }
              });
            }
            if (props.fontWeight) textUpdate.fontWeight = props.fontWeight;
            if (props.textAlign) textUpdate.textAlign = props.textAlign;
            if (Object.keys(textUpdate).length > 0) {
              (existing as Textbox).set(textUpdate);
            }
          } catch {}
        } else {
          existing.set({
            width: layer.width,
            height: layer.height,
          });
        }

        existing.set({
          fill: layer.fill_color || undefined,
          stroke: layer.stroke_color || undefined,
          strokeWidth: layer.stroke_width,
        });
      } else {
        // Try to adopt a temp object of the same type
        const typeMap: Record<string, string> = {
          rectangle: "rect",
          ellipse: "ellipse",
          text: "textbox",
          line: "line",
        };
        const fabricType = typeMap[layer.layer_type] || "rect";
        const adoptable = tempObjects.find(
          (o) =>
            !adoptedTempIds.has(o.id!) &&
            o.isType(fabricType)
        );

        if (adoptable) {
          adoptable.id = layer.id;
          adoptedTempIds.add(adoptable.id);
          const isAdoptTextbox = adoptable instanceof Textbox;
          adoptable.set({
            left: layer.x,
            top: layer.y,
            opacity: layer.opacity,
            angle: layer.rotation,
            visible: layer.visible,
            selectable: !layer.locked,
            evented: !layer.locked,
            fill: layer.fill_color || undefined,
            stroke: layer.stroke_color || undefined,
            strokeWidth: layer.stroke_width,
          });
          if (isAdoptTextbox) {
            try {
              const props = JSON.parse(layer.properties || "{}");
              const textUpdate: Record<string, unknown> = {};
              if (props.fontSize) textUpdate.fontSize = props.fontSize;
              if (props.fontFamily) {
                textUpdate.fontFamily = `"${props.fontFamily}", sans-serif`;
                loadGoogleFont(props.fontFamily).then(() => {
                  const obj = fabric.getObjects().find((o) => o.id === layer.id);
                  if (obj instanceof Textbox) {
                    obj.set({ fontFamily: `"${props.fontFamily}", sans-serif` });
                    fabric.renderAll();
                  }
                });
              }
              if (props.fontWeight) textUpdate.fontWeight = props.fontWeight;
              if (props.textAlign) textUpdate.textAlign = props.textAlign;
              if (Object.keys(textUpdate).length > 0) {
                (adoptable as Textbox).set(textUpdate);
              }
            } catch {}
          } else {
            adoptable.set({
              width: layer.width,
              height: layer.height,
            });
          }
        } else {
        let fabricObj: FabricObject | null = null;

        switch (layer.layer_type) {
          case "ellipse":
            fabricObj = new Ellipse({
              left: layer.x,
              top: layer.y,
              rx: layer.width / 2,
              ry: layer.height / 2,
              fill: layer.fill_color || "#6c63ff",
              stroke: layer.stroke_color || undefined,
              strokeWidth: layer.stroke_width,
              opacity: layer.opacity,
              angle: layer.rotation,
              selectable: true,
              id: layer.id,
            });
            break;
          case "text": {
            let ff = "DM Sans";
            let fs = 32;
            let fw = "400";
            try {
              const props = JSON.parse(layer.properties || "{}");
              if (props.fontFamily) ff = props.fontFamily;
              if (props.fontSize) fs = props.fontSize;
              if (props.fontWeight) fw = props.fontWeight;
            } catch {}
            loadGoogleFont(ff);
            fabricObj = new Textbox(layer.name, {
              left: layer.x,
              top: layer.y,
              width: layer.width || 200,
              height: layer.height,
              fill: layer.fill_color || "#ffffff",
              fontSize: fs,
              fontFamily: `"${ff}", sans-serif`,
              fontWeight: fw,
              lineHeight: 1.3,
              padding: 0,
              opacity: layer.opacity,
              angle: layer.rotation,
              selectable: true,
              editable: true,
              id: layer.id,
            });
            break;
          }
            break;
          case "line":
            fabricObj = new Line(
              [layer.x, layer.y, layer.x + layer.width, layer.y + layer.height],
              {
                stroke: layer.stroke_color || "#ffffff",
                strokeWidth: layer.stroke_width || 2,
                opacity: layer.opacity,
                angle: layer.rotation,
                selectable: true,
                id: layer.id,
              }
            );
            break;
          default:
            fabricObj = new Rect({
              left: layer.x,
              top: layer.y,
              width: layer.width,
              height: layer.height,
              fill: layer.fill_color || "#6c63ff",
              stroke: layer.stroke_color || undefined,
              strokeWidth: layer.stroke_width,
              opacity: layer.opacity,
              angle: layer.rotation,
              selectable: true,
              id: layer.id,
            });
        }

        if (fabricObj) {
          fabric.add(fabricObj);
        }
        }
      }
    });

    // Enforce z-order: reorder all objects to match layer z_index
    const sortedLayers = [...layers].sort((a, b) => a.z_index - b.z_index);
    const canvasObjects = fabric.getObjects();
    const orderedIds = new Set(
      sortedLayers.map((l) => l.id).filter(Boolean)
    );

    // Only reorder if we have layers with IDs (avoids reordering on init with no data)
    if (orderedIds.size > 0) {
      const ordered: FabricObject[] = [];
      const unordered: FabricObject[] = [];

      canvasObjects.forEach((obj) => {
        if (obj.id && orderedIds.has(obj.id)) {
          ordered.push(obj);
        } else {
          unordered.push(obj);
        }
      });

      // Sort ordered objects by their layer's z_index
      ordered.sort((a, b) => {
        const layerA = sortedLayers.find((l) => l.id === a.id);
        const layerB = sortedLayers.find((l) => l.id === b.id);
        return (layerA?.z_index ?? 0) - (layerB?.z_index ?? 0);
      });

      // Remove all, re-add in correct order
      canvasObjects.forEach((obj) => fabric.remove(obj));
      [...ordered, ...unordered].forEach((obj) => fabric.add(obj));
    }

    if (selectedLayerId) {
      const obj = fabric.getObjects().find((o) => o.id === selectedLayerId);
      if (obj) {
        fabric.setActiveObject(obj);
      }
    } else {
      fabric.discardActiveObject();
    }

    fabric.renderAll();
  }, [layers, selectedLayerId, ready]);

  // Handle canvas clicks for creating shapes
  useEffect(() => {
    const fabric = fabricRef.current;
    if (!fabric || !ready || activeTool === "select") return;

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const handleMouseDown = (e: any) => {
      if (activeTool === "select") return;
      if (e.target) return; // Clicked on existing object, don't create new one

      const pointer = e.scenePoint;
      const colors = ["#6c63ff", "#f25c54", "#4fc3f7", "#ff9800", "#66bb6a", "#e91e63"];
      const color = colors[layers.length % colors.length];

      let fabricObj: FabricObject | null = null;

      switch (activeTool) {
        case "ellipse":
          fabricObj = new Ellipse({
            left: pointer.x,
            top: pointer.y,
            rx: 60,
            ry: 50,
            fill: color,
            selectable: true,
          });
          break;
        case "text": {
          loadGoogleFont("DM Sans");
          const tb = new Textbox("Type something...", {
            left: pointer.x,
            top: pointer.y,
            width: 200,
            fill: "#ffffff",
            fontSize: 32,
            fontFamily: "DM Sans, sans-serif",
            lineHeight: 1.3,
            padding: 0,
            editable: true,
            selectable: true,
          });
          fabricObj = tb;
          setTimeout(() => {
            fabric.setActiveObject(tb);
            tb.enterEditing();
            tb.selectAll();
            fabric.renderAll();
          }, 50);
          break;
        }
        case "line":
          fabricObj = new Line(
            [pointer.x, pointer.y, pointer.x + 120, pointer.y],
            {
              stroke: color,
              strokeWidth: 2,
              selectable: true,
            }
          );
          break;
        default:
          fabricObj = new Rect({
            left: pointer.x,
            top: pointer.y,
            width: 120,
            height: 100,
            fill: color,
            selectable: true,
          });
      }

      if (fabricObj) {
        const tempId = `temp-${Date.now()}-${Math.random()}`;
        (fabricObj as any).id = tempId;
        fabric.add(fabricObj);
        fabric.setActiveObject(fabricObj);
        fabric.renderAll();

        const layerData = {
          name: `${activeTool} ${layers.length + 1}`,
          layer_type: activeTool,
          x: fabricObj.left || 0,
          y: fabricObj.top || 0,
          width: fabricObj.width || 120,
          height: fabricObj.height || 100,
          fill_color: color,
        };

        window.dispatchEvent(
          new CustomEvent("fabric:create-layer", { detail: layerData })
        );
      }
    };

    fabric.on("mouse:down", handleMouseDown);
    return () => {
      fabric.off("mouse:down", handleMouseDown);
    };
  }, [activeTool, layers.length, ready]);

  // Keyboard shortcuts
  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if (!selectedLayerId) return;
      const target = fabricRef.current?.getObjects().find((o) => o.id === selectedLayerId);
      const isEditing = target instanceof Textbox && target.isEditing;
      if (isEditing) return;

      if (e.key === "Delete" || e.key === "Backspace") {
        e.preventDefault();
        onDeleteLayer(selectedLayerId);
      }
      if (e.key === "d" && (e.ctrlKey || e.metaKey)) {
        e.preventDefault();
        onDuplicateLayer(selectedLayerId);
      }
      if (e.key === "c" && (e.ctrlKey || e.metaKey)) {
        e.preventDefault();
        onCopyLayer(selectedLayerId);
      }
      if (e.key === "v" && (e.ctrlKey || e.metaKey)) {
        e.preventDefault();
        const fabric = fabricRef.current;
        if (fabric) {
          const pointer = fabric.getScenePoint(new MouseEvent("click"));
          onPasteLayer(pointer.x, pointer.y);
        }
      }
      if (e.key === "x" && (e.ctrlKey || e.metaKey)) {
        e.preventDefault();
        onCopyLayer(selectedLayerId);
        onDeleteLayer(selectedLayerId);
      }
      if (e.key === "e" && (e.ctrlKey || e.metaKey) && e.shiftKey) {
        e.preventDefault();
        const fabric = fabricRef.current;
        if (!fabric) return;
        const layer = layers.find((l) => l.id === selectedLayerId);
        if (layer && layer.layer_type === "rectangle" && layer.fill_color === "#ffffff") {
          import("@/lib/export").then(({ exportPageAs }) => {
            exportPageAs(layer, fabric, layers, "png");
          });
        }
      }
    };
    document.addEventListener("keydown", handler);
    return () => document.removeEventListener("keydown", handler);
  }, [selectedLayerId, onDeleteLayer, onDuplicateLayer, onCopyLayer, onPasteLayer, layers]);

  // Build context menu items
  const contextMenuItems: ContextMenuItem[] = [];

  if (contextMenu?.layerId) {
    // Object context menu
    const layer = layers.find((l) => l.id === contextMenu.layerId);
    const layerIdx = layers.findIndex((l) => l.id === contextMenu.layerId);
    const isTop = layerIdx === layers.length - 1;
    const isBottom = layerIdx === 0;

    contextMenuItems.push(
      {
        label: "Cut",
        icon: <Scissors className="w-3.5 h-3.5" />,
        shortcut: "Ctrl+X",
        action: () => {
          onCopyLayer(contextMenu.layerId!);
          onDeleteLayer(contextMenu.layerId!);
        },
      },
      {
        label: "Copy",
        icon: <Copy className="w-3.5 h-3.5" />,
        shortcut: "Ctrl+C",
        action: () => onCopyLayer(contextMenu.layerId!),
      },
      {
        label: "Paste",
        icon: <Clipboard className="w-3.5 h-3.5" />,
        shortcut: "Ctrl+V",
        disabled: !(window as any).__skwetchClipboard,
        action: () => onPasteLayer(layer?.x ?? 0, layer?.y ?? 0),
      },
      {
        label: "Duplicate",
        icon: <CopyPlus className="w-3.5 h-3.5" />,
        shortcut: "Ctrl+D",
        action: () => onDuplicateLayer(contextMenu.layerId!),
      },
      { label: "", icon: undefined, divider: true, action: () => {} },
      {
        label: "Bring to Front",
        icon: <ArrowUpToLine className="w-3.5 h-3.5" />,
        shortcut: "}]",
        disabled: isTop,
        action: () => onReorder(contextMenu.layerId!, "front"),
      },
      {
        label: "Bring Forward",
        icon: <ArrowUp className="w-3.5 h-3.5" />,
        shortcut: "]",
        disabled: isTop,
        action: () => onReorder(contextMenu.layerId!, "up"),
      },
      {
        label: "Send Backward",
        icon: <ArrowDown className="w-3.5 h-3.5" />,
        shortcut: "[",
        disabled: isBottom,
        action: () => onReorder(contextMenu.layerId!, "down"),
      },
      {
        label: "Send to Back",
        icon: <ArrowDownToLine className="w-3.5 h-3.5" />,
        shortcut: "{",
        disabled: isBottom,
        action: () => onReorder(contextMenu.layerId!, "back"),
      },
      { label: "", icon: undefined, divider: true, action: () => {} },
      {
        label: layer?.locked ? "Unlock" : "Lock",
        icon: layer?.locked
          ? <Unlock className="w-3.5 h-3.5" />
          : <Lock className="w-3.5 h-3.5" />,
        shortcut: "Ctrl+L",
        action: () => onLockToggle(contextMenu.layerId!, !(layer?.locked ?? false)),
      },
      ...(layer && layer.layer_type === "rectangle" && layer.fill_color === "#ffffff"
        ? [
            { label: "", icon: undefined, divider: true, action: () => {} },
            {
              label: "Export as PNG",
              icon: <Download className="w-3.5 h-3.5" />,
              shortcut: "Ctrl+Shift+E",
              action: () => {
                const fabricInst = (window as any).__fabricCanvas?.current;
                if (!fabricInst || !layer) return;
                import("@/lib/export").then(({ exportPageAs }) => {
                  exportPageAs(layer, fabricInst, layers, "png");
                });
              },
            },
            {
              label: "Export as JPEG",
              icon: <Download className="w-3.5 h-3.5" />,
              action: () => {
                const fabricInst = (window as any).__fabricCanvas?.current;
                if (!fabricInst || !layer) return;
                import("@/lib/export").then(({ exportPageAs }) => {
                  exportPageAs(layer, fabricInst, layers, "jpeg");
                });
              },
            },
            {
              label: "Export All Pages",
              icon: <Download className="w-3.5 h-3.5" />,
              action: () => {
                const fabricInst = (window as any).__fabricCanvas?.current;
                if (!fabricInst) return;
                import("@/lib/export").then(({ exportAllPagesAs }) => {
                  exportAllPagesAs(layers, fabricInst, "png");
                });
              },
            },
          ]
        : []),
      {
        label: "Delete",
        icon: <Trash2 className="w-3.5 h-3.5" />,
        shortcut: "Del",
        danger: true,
        action: () => onDeleteLayer(contextMenu.layerId!),
      }
    );
  } else if (contextMenu) {
    // Canvas context menu (right-click on empty space)
    contextMenuItems.push(
      {
        label: "Paste",
        icon: <Clipboard className="w-3.5 h-3.5" />,
        shortcut: "Ctrl+V",
        disabled: !(window as any).__skwetchClipboard,
        action: () => onPasteLayer(0, 0),
      },
      { label: "", icon: undefined, divider: true, action: () => {} },
      {
        label: "Add Rectangle",
        icon: <Square className="w-3.5 h-3.5" />,
        action: () => onAddShape("rectangle", 100, 100),
      },
      {
        label: "Add Ellipse",
        icon: <Circle className="w-3.5 h-3.5" />,
        action: () => onAddShape("ellipse", 100, 100),
      },
      {
        label: "Add Text",
        icon: <Type className="w-3.5 h-3.5" />,
        action: () => onAddShape("text", 100, 100),
      },
      {
        label: "Add Line",
        icon: <Minus className="w-3.5 h-3.5" />,
        action: () => onAddShape("line", 100, 100),
      }
    );
  }

  return (
    <div
      ref={containerRef}
      data-editor-canvas
      className="flex-1 bg-[#1a1a1a]"
    >
      <canvas ref={canvasRef} />
      {contextMenu && (
        <ContextMenu
          x={contextMenu.x}
          y={contextMenu.y}
          items={contextMenuItems}
          onClose={() => _setContextMenu(null)}
        />
      )}
    </div>
  );
}

declare module "fabric" {
  interface FabricObject {
    id?: string;
  }
}
