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

  const handleAddLayer = useCallback(
    async (type: Tool) => {
      if (type === "select") return;
      const colors = ["#6c63ff", "#f25c54", "#4fc3f7", "#ff9800", "#66bb6a", "#e91e63"];
      const color = colors[layers.length % colors.length];
      const layer = await layerService.create({
        design_id: designId,
        name: `${type} ${layers.length + 1}`,
        layer_type: type,
        x: 100 + layers.length * 20,
        y: 100 + layers.length * 20,
        width: type === "text" ? 160 : 120,
        height: type === "text" ? 40 : type === "line" ? 2 : 100,
        fill_color: type === "line" ? undefined : color,
        stroke_color: type === "line" ? color : undefined,
      });
      setLayers((prev) => [...prev, layer]);
      setSelectedLayerId(layer.id);
      setActiveTool("select");
    },
    [designId, layers.length]
  );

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

  const handleReorder = useCallback(
    async (id: string, direction: "up" | "down") => {
      const idx = layers.findIndex((l) => l.id === id);
      if (idx === -1) return;
      const swapIdx = direction === "up" ? idx + 1 : idx - 1;
      if (swapIdx < 0 || swapIdx >= layers.length) return;

      const newLayers = [...layers];
      [newLayers[idx], newLayers[swapIdx]] = [newLayers[swapIdx], newLayers[idx]];

      for (let i = 0; i < newLayers.length; i++) {
        newLayers[i] = { ...newLayers[i], z_index: i };
      }
      setLayers(newLayers);

      const swapped = layers[idx];
      const target = layers[swapIdx];
      layerService.update(swapped.id, { z_index: swapIdx });
      layerService.update(target.id, { z_index: idx });
    },
    [layers]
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
        onToolChange={(tool) => {
          setActiveTool(tool);
          if (tool !== "select") {
            handleAddLayer(tool);
          }
        }}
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
          onSelectLayer={setSelectedLayerId}
          onNodeDragStop={handleNodeDragStop}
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
