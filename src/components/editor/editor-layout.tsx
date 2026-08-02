"use client";

import { useState, useEffect, useCallback } from "react";
import { designService } from "@/services/design";
import { layerService } from "@/services/layer";
import type { Design, Layer } from "@/types/database";
import { Canvas } from "./canvas";
import { Toolbar } from "./toolbar";
import { LayersPanel } from "./layers-panel";
import { PropertiesPanel } from "./properties-panel";
import { ArrowLeft } from "lucide-react";

type Tool = "select" | "rectangle" | "ellipse" | "text" | "line";

interface EditorViewProps {
  designId: string;
  onBack: () => void;
}

export function EditorView({ designId, onBack }: EditorViewProps) {
  const [design, setDesign] = useState<Design | null>(null);
  const [layers, setLayers] = useState<Layer[]>([]);
  const [selectedLayerId, setSelectedLayerId] = useState<string | null>(null);
  const [activeTool, setActiveTool] = useState<Tool>("select");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      designService.get(designId),
      layerService.list(designId),
    ]).then(([d, l]) => {
      setDesign(d);
      setLayers(l);
    }).finally(() => setLoading(false));
  }, [designId]);

  const selectedLayer = layers.find((l) => l.id === selectedLayerId) || null;

  // Listen for fabric.js shape creation
  useEffect(() => {
    const handler = async (e: Event) => {
      const detail = (e as CustomEvent).detail;
      const layer = await layerService.create({
        design_id: designId,
        ...detail,
      });
      setLayers((prev) => [...prev, layer]);
      setSelectedLayerId(layer.id);
      setActiveTool("select");
    };
    window.addEventListener("fabric:create-layer", handler);
    return () => window.removeEventListener("fabric:create-layer", handler);
  }, [designId]);

  const handleUpdateLayer = useCallback(
    async (id: string, updates: Partial<Layer>) => {
      const cleaned: Record<string, unknown> = {};
      for (const [k, v] of Object.entries(updates)) {
        if (v !== undefined && v !== null) cleaned[k] = v;
      }
      const updated = await layerService.update(id, cleaned as any);
      setLayers((prev) => prev.map((l) => (l.id === id ? updated : l)));
    },
    []
  );

  const handleNodeDragStop = useCallback(
    async (id: string, x: number, y: number) => {
      await layerService.update(id, { x, y } as any);
      setLayers((prev) =>
        prev.map((l) => (l.id === id ? { ...l, x, y } : l))
      );
    },
    []
  );

  const handleDeleteLayer = useCallback(
    async (id: string) => {
      await layerService.delete(id);
      setLayers((prev) => prev.filter((l) => l.id !== id));
      if (selectedLayerId === id) setSelectedLayerId(null);
    },
    [selectedLayerId]
  );

  const handleDuplicateLayer = useCallback(
    async (id: string) => {
      const original = layers.find((l) => l.id === id);
      if (!original) return;
      const dupe = await layerService.create({
        design_id: designId,
        name: `${original.name} copy`,
        layer_type: original.layer_type,
        x: original.x + 20,
        y: original.y + 20,
        width: original.width,
        height: original.height,
        fill_color: original.fill_color ?? undefined,
        stroke_color: original.stroke_color ?? undefined,
      });
      if (original.stroke_width || original.opacity || original.rotation) {
        await layerService.update(dupe.id, {
          stroke_width: original.stroke_width ?? undefined,
          opacity: original.opacity ?? undefined,
          rotation: original.rotation ?? undefined,
        } as any);
      }
      setLayers((prev) => [...prev, dupe]);
      setSelectedLayerId(dupe.id);
    },
    [layers, designId]
  );

  const handleLockToggle = useCallback(
    async (id: string, locked: boolean) => {
      await layerService.update(id, { locked } as any);
      setLayers((prev) =>
        prev.map((l) => (l.id === id ? { ...l, locked } : l))
      );
    },
    []
  );

  const handleReorder = useCallback(
    async (id: string, direction: "up" | "down" | "front" | "back") => {
      const idx = layers.findIndex((l) => l.id === id);
      if (idx === -1) return;

      let newLayers = [...layers];

      if (direction === "front") {
        const [moved] = newLayers.splice(idx, 1);
        newLayers.push(moved);
      } else if (direction === "back") {
        const [moved] = newLayers.splice(idx, 1);
        newLayers.unshift(moved);
      } else {
        const swapIdx = direction === "up" ? idx + 1 : idx - 1;
        if (swapIdx < 0 || swapIdx >= layers.length) return;
        [newLayers[idx], newLayers[swapIdx]] = [newLayers[swapIdx], newLayers[idx]];
      }

      for (let i = 0; i < newLayers.length; i++) {
        newLayers[i] = { ...newLayers[i], z_index: i };
      }
      setLayers(newLayers);

      for (const layer of newLayers) {
        layerService.update(layer.id, { z_index: layer.z_index } as any);
      }
    },
    [layers]
  );

  const handleCopyLayer = useCallback(
    async (id: string) => {
      const layer = layers.find((l) => l.id === id);
      if (!layer) return;
      const { id: _, created_at: __, updated_at: ___, ...rest } = layer;
      (window as any).__skwetchClipboard = rest;
    },
    [layers]
  );

  const handlePasteLayer = useCallback(
    async (x: number, y: number) => {
      const copied = (window as any).__skwetchClipboard as Omit<Layer, "id" | "created_at" | "updated_at"> | undefined;
      if (!copied) return;
      const layer = await layerService.create({
        design_id: designId,
        name: copied.name,
        layer_type: copied.layer_type,
        x: x || copied.x + 20,
        y: y || copied.y + 20,
        width: copied.width,
        height: copied.height,
        fill_color: copied.fill_color ?? undefined,
        stroke_color: copied.stroke_color ?? undefined,
      });
      setLayers((prev) => [...prev, layer]);
      setSelectedLayerId(layer.id);
    },
    [designId]
  );

  const handleAddPage = useCallback(
    async (width: number, height: number, name: string) => {
      const layer = await layerService.create({
        design_id: designId,
        name,
        layer_type: "rectangle",
        x: 0,
        y: 0,
        width,
        height,
        fill_color: "#ffffff",
      });
      setLayers((prev) => [...prev, layer]);
      setSelectedLayerId(layer.id);
    },
    [designId]
  );

  const handleAddShape = useCallback(
    async (type: string, x: number, y: number) => {
      const colors = ["#6c63ff", "#f25c54", "#4fc3f7", "#ff9800", "#66bb6a", "#e91e63"];
      const color = colors[layers.length % colors.length];
      const name = `${type} ${layers.length + 1}`;
      const layer = await layerService.create({
        design_id: designId,
        name,
        layer_type: type,
        x,
        y,
        width: type === "text" ? 160 : 120,
        height: type === "text" ? 40 : 100,
        fill_color: color,
      });
      setLayers((prev) => [...prev, layer]);
      setSelectedLayerId(layer.id);
      setActiveTool("select");
    },
    [layers.length, designId]
  );

  if (loading || !design) {
    return (
      <div className="flex h-screen items-center justify-center bg-background">
        <div className="flex space-x-2">
          {[0, 1, 2].map((i) => (
            <div
              key={i}
              className="h-2 w-2 rounded-full bg-muted-foreground animate-wave"
              style={{ animationDelay: `${i * 0.2}s` }}
            />
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="flex h-screen flex-col bg-background animate-fade-in">
      {/* Top bar */}
      <div className="flex h-10 shrink-0 items-center gap-3 border-b border-border bg-[#252525] px-3 animate-fade-in">
        <button
          onClick={onBack}
          className="flex h-6 w-6 items-center justify-center rounded text-muted-foreground transition-all duration-150 hover:bg-[#3a3a3a] hover:text-foreground active:scale-90"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
        </button>
        <div className="h-4 w-px bg-border" />
        <span className="font-[family-name:var(--font-jakarta)] text-xs font-medium text-foreground">
          {design.name}
        </span>
        <span className="text-[10px] text-muted-foreground">
          {design.width} × {design.height}
        </span>
      </div>

      {/* Toolbar */}
      <Toolbar
        activeTool={activeTool}
        onToolChange={setActiveTool}
        onAddPage={handleAddPage}
      />

      {/* Main area */}
      <div className="flex flex-1 overflow-hidden">
        {/* Layers panel */}
        <div className="animate-slide-in-left">
          <LayersPanel
            layers={layers}
            selectedId={selectedLayerId}
            onSelect={setSelectedLayerId}
            onDelete={handleDeleteLayer}
            onReorder={handleReorder}
          />
        </div>

        {/* Canvas */}
        <Canvas
          layers={layers}
          selectedLayerId={selectedLayerId}
          activeTool={activeTool}
          onSelectLayer={setSelectedLayerId}
          onLayerCreated={() => {}}
          onObjectMoved={handleNodeDragStop}
          onDeleteLayer={handleDeleteLayer}
          onDuplicateLayer={handleDuplicateLayer}
          onReorder={handleReorder}
          onLockToggle={handleLockToggle}
          onCopyLayer={handleCopyLayer}
          onPasteLayer={handlePasteLayer}
          onAddShape={handleAddShape}
        />

        {/* Properties panel */}
        <div className="animate-slide-in-right">
          <PropertiesPanel
            layer={selectedLayer}
            onUpdate={(updates) => {
              if (selectedLayerId) {
                handleUpdateLayer(selectedLayerId, updates);
              }
            }}
          />
        </div>
      </div>
    </div>
  );
}
