"use client";

import type { Layer } from "@/types/database";
import {
  Eye,
  EyeOff,
  Lock,
  Unlock,
  Trash2,
  ChevronUp,
  ChevronDown,
  Square,
  Circle,
  Type,
  Minus,
} from "lucide-react";

const layerIcons: Record<string, typeof Square> = {
  rectangle: Square,
  ellipse: Circle,
  text: Type,
  line: Minus,
};

interface LayersPanelProps {
  layers: Layer[];
  selectedId: string | null;
  onSelect: (id: string) => void;
  onDelete: (id: string) => void;
  onReorder: (id: string, direction: "up" | "down") => void;
}

export function LayersPanel({
  layers,
  selectedId,
  onSelect,
  onDelete,
  onReorder,
}: LayersPanelProps) {
  const sorted = [...layers].sort((a, b) => b.z_index - a.z_index);

  return (
    <aside className="flex w-[220px] shrink-0 flex-col border-r border-border bg-[#252525]">
      <div className="flex items-center justify-between border-b border-border px-3 py-2">
        <span className="text-xs font-medium text-foreground">Layers</span>
        <span className="text-[10px] text-muted-foreground">{layers.length}</span>
      </div>

      <div className="flex-1 overflow-y-auto">
        {sorted.length === 0 ? (
          <div className="px-3 py-8 text-center">
            <p className="text-[11px] text-muted-foreground">No layers yet</p>
            <p className="mt-1 text-[10px] text-muted-foreground/60">
              Select a tool and click on the canvas
            </p>
          </div>
        ) : (
          <div className="py-1 stagger-children">
            {sorted.map((layer) => {
              const Icon = layerIcons[layer.layer_type] || Square;
              const isSelected = layer.id === selectedId;

              return (
                <div
                  key={layer.id}
                  onClick={() => onSelect(layer.id)}
                  className={`group flex items-center gap-2 px-3 py-1.5 cursor-pointer transition-all duration-150 ${
                    isSelected
                      ? "bg-[#3a3a3a] text-foreground"
                      : "text-muted-foreground hover:bg-[#2c2c2c] hover:text-foreground"
                  }`}
                >
                  <Icon className={`h-3.5 w-3.5 shrink-0 transition-transform duration-150 ${isSelected ? "scale-110" : ""}`} />
                  <span className="flex-1 truncate text-xs">{layer.name}</span>

                  <div className="flex items-center gap-0.5 opacity-0 group-hover:opacity-100 transition-opacity duration-150">
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        onReorder(layer.id, "up");
                      }}
                      className="p-0.5 rounded hover:bg-[#444]"
                    >
                      <ChevronUp className="h-3 w-3" />
                    </button>
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        onReorder(layer.id, "down");
                      }}
                      className="p-0.5 rounded hover:bg-[#444]"
                    >
                      <ChevronDown className="h-3 w-3" />
                    </button>
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        onDelete(layer.id);
                      }}
                      className="p-0.5 rounded hover:bg-red-900/50 hover:text-red-400"
                    >
                      <Trash2 className="h-3 w-3" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </aside>
  );
}
