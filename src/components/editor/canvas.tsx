"use client";

import { useRef, useState, useCallback, useEffect } from "react";
import type { Design, Layer, CreateLayer } from "@/types/database";

type Tool = "select" | "rectangle" | "ellipse" | "text" | "line";

interface CanvasProps {
  design: Design;
  layers: Layer[];
  selectedLayerId: string | null;
  activeTool: Tool;
  onSelectLayer: (id: string | null) => void;
  onAddLayer: (input: Omit<CreateLayer, "design_id">) => Promise<Layer>;
  onUpdateLayer: (id: string, updates: Partial<Layer>) => Promise<void>;
}

export function Canvas({
  design,
  layers,
  selectedLayerId,
  activeTool,
  onSelectLayer,
  onAddLayer,
  onUpdateLayer,
}: CanvasProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [viewBox, setViewBox] = useState({ x: 0, y: 0, zoom: 1 });
  const [isPanning, setIsPanning] = useState(false);
  const [panStart, setPanStart] = useState({ x: 0, y: 0 });
  const [isDrawing, setIsDrawing] = useState(false);
  const [drawStart, setDrawStart] = useState({ x: 0, y: 0 });
  const [drawPreview, setDrawPreview] = useState<{
    type: string;
    x: number;
    y: number;
    w: number;
    h: number;
  } | null>(null);
  const [dragging, setDragging] = useState<{
    layerId: string;
    startX: number;
    startY: number;
    layerStartX: number;
    layerStartY: number;
  } | null>(null);

  // Convert screen coords to canvas coords
  const screenToCanvas = useCallback(
    (sx: number, sy: number) => {
      const rect = containerRef.current?.getBoundingClientRect();
      if (!rect) return { x: 0, y: 0 };
      return {
        x: (sx - rect.left) / viewBox.zoom + viewBox.x,
        y: (sy - rect.top) / viewBox.zoom + viewBox.y,
      };
    },
    [viewBox]
  );

  // Wheel zoom
  const handleWheel = useCallback((e: React.WheelEvent) => {
    e.preventDefault();
    const delta = e.deltaY > 0 ? 0.9 : 1.1;
    setViewBox((prev) => ({
      x: prev.x,
      y: prev.y,
      zoom: Math.min(10, Math.max(0.1, prev.zoom * delta)),
    }));
  }, []);

  // Mouse down
  const handleMouseDown = useCallback(
    (e: React.MouseEvent) => {
      if (e.button === 1 || (e.button === 0 && e.altKey)) {
        // Middle click or Alt+click = pan
        setIsPanning(true);
        setPanStart({ x: e.clientX, y: e.clientY });
        return;
      }

      if (e.button !== 0) return;

      const pos = screenToCanvas(e.clientX, e.clientY);

      if (activeTool === "select") {
        // Check if clicking on a layer (reverse order for top-most first)
        const sorted = [...layers].sort((a, b) => b.z_index - a.z_index);
        const hit = sorted.find((l) => {
          if (!l.visible) return false;
          return (
            pos.x >= l.x &&
            pos.x <= l.x + l.width &&
            pos.y >= l.y &&
            pos.y <= l.y + l.height
          );
        });

        if (hit) {
          onSelectLayer(hit.id);
          setDragging({
            layerId: hit.id,
            startX: pos.x,
            startY: pos.y,
            layerStartX: hit.x,
            layerStartY: hit.y,
          });
        } else {
          onSelectLayer(null);
        }
      } else {
        // Drawing tool
        setIsDrawing(true);
        setDrawStart(pos);
        setDrawPreview(null);
      }
    },
    [activeTool, layers, screenToCanvas, onSelectLayer]
  );

  // Mouse move
  const handleMouseMove = useCallback(
    (e: React.MouseEvent) => {
      if (isPanning) {
        const dx = (e.clientX - panStart.x) / viewBox.zoom;
        const dy = (e.clientY - panStart.y) / viewBox.zoom;
        setViewBox((prev) => ({ ...prev, x: prev.x - dx, y: prev.y - dy }));
        setPanStart({ x: e.clientX, y: e.clientY });
        return;
      }

      if (dragging) {
        const pos = screenToCanvas(e.clientX, e.clientY);
        const dx = pos.x - dragging.startX;
        const dy = pos.y - dragging.startY;
        onUpdateLayer(dragging.layerId, {
          x: dragging.layerStartX + dx,
          y: dragging.layerStartY + dy,
        });
        return;
      }

      if (isDrawing) {
        const pos = screenToCanvas(e.clientX, e.clientY);
        const x = Math.min(drawStart.x, pos.x);
        const y = Math.min(drawStart.y, pos.y);
        const w = Math.abs(pos.x - drawStart.x);
        const h = Math.abs(pos.y - drawStart.y);
        setDrawPreview({
          type: activeTool,
          x,
          y,
          w,
          h,
        });
      }
    },
    [isPanning, panStart, viewBox.zoom, dragging, isDrawing, drawStart, activeTool, screenToCanvas, onUpdateLayer]
  );

  // Mouse up
  const handleMouseUp = useCallback(
    async (e: React.MouseEvent) => {
      if (isPanning) {
        setIsPanning(false);
        return;
      }

      if (dragging) {
        setDragging(null);
        return;
      }

      if (isDrawing && drawPreview && drawPreview.w > 2 && drawPreview.h > 2) {
        const typeMap: Record<string, string> = {
          rectangle: "rectangle",
          ellipse: "ellipse",
          text: "text",
          line: "line",
        };

        await onAddLayer({
          name: `${drawPreview.type} ${layers.length + 1}`,
          layer_type: typeMap[drawPreview.type] || "rectangle",
          x: drawPreview.x,
          y: drawPreview.y,
          width: drawPreview.w,
          height: drawPreview.h,
          fill_color: drawPreview.type === "line" ? undefined : "#6c63ff",
          stroke_color: "#000000",
        });
      }

      setIsDrawing(false);
      setDrawPreview(null);
    },
    [isPanning, dragging, isDrawing, drawPreview, onAddLayer, layers.length]
  );

  // Keyboard shortcuts
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Delete" || e.key === "Backspace") {
        if (selectedLayerId) {
          // Delete handled by parent
        }
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [selectedLayerId]);

  const sortedLayers = [...layers].sort((a, b) => a.z_index - b.z_index);

  return (
    <div
      ref={containerRef}
      className="flex-1 overflow-hidden bg-[#1a1a1a] cursor-crosshair"
      onMouseDown={handleMouseDown}
      onMouseMove={handleMouseMove}
      onMouseUp={handleMouseUp}
      onMouseLeave={handleMouseUp}
      onWheel={handleWheel}
      style={{ cursor: activeTool === "select" ? "default" : "crosshair" }}
    >
      <svg
        width="100%"
        height="100%"
        className="block"
      >
        {/* Grid pattern */}
        <defs>
          <pattern
            id="grid"
            width={50 * viewBox.zoom}
            height={50 * viewBox.zoom}
            patternUnits="userSpaceOnUse"
            x={-viewBox.x * viewBox.zoom}
            y={-viewBox.y * viewBox.zoom}
          >
            <path
              d={`M ${50 * viewBox.zoom} 0 L 0 0 0 ${50 * viewBox.zoom}`}
              fill="none"
              stroke="#2a2a2a"
              strokeWidth={0.5}
            />
          </pattern>
        </defs>
        <rect width="100%" height="100%" fill="url(#grid)" />

        {/* Canvas transform */}
        <g transform={`translate(${-viewBox.x * viewBox.zoom}, ${-viewBox.y * viewBox.zoom}) scale(${viewBox.zoom})`}>
          {/* Design background */}
          <rect
            x={0}
            y={0}
            width={design.width}
            height={design.height}
            fill={design.background_color}
            stroke="#444"
            strokeWidth={1 / viewBox.zoom}
          />

          {/* Layers */}
          {sortedLayers.map((layer) => {
            if (!layer.visible) return null;

            const isSelected = layer.id === selectedLayerId;
            const commonProps = {
              key: layer.id,
              opacity: layer.opacity,
              transform: `rotate(${layer.rotation}, ${layer.x + layer.width / 2}, ${layer.y + layer.height / 2})`,
            };

            let element: React.ReactNode;

            switch (layer.layer_type) {
              case "ellipse":
                element = (
                  <ellipse
                    cx={layer.x + layer.width / 2}
                    cy={layer.y + layer.height / 2}
                    rx={layer.width / 2}
                    ry={layer.height / 2}
                    fill={layer.fill_color || "transparent"}
                    stroke={layer.stroke_color || "transparent"}
                    strokeWidth={layer.stroke_width}
                  />
                );
                break;
              case "text":
                element = (
                  <>
                    <rect
                      x={layer.x}
                      y={layer.y}
                      width={layer.width}
                      height={layer.height}
                      fill={layer.fill_color || "#6c63ff"}
                      rx={4}
                    />
                    <text
                      x={layer.x + layer.width / 2}
                      y={layer.y + layer.height / 2}
                      textAnchor="middle"
                      dominantBaseline="central"
                      fill="#fff"
                      fontSize={14}
                      fontFamily="sans-serif"
                    >
                      {layer.name}
                    </text>
                  </>
                );
                break;
              case "line":
                element = (
                  <line
                    x1={layer.x}
                    y1={layer.y}
                    x2={layer.x + layer.width}
                    y2={layer.y + layer.height}
                    stroke={layer.stroke_color || "#000"}
                    strokeWidth={layer.stroke_width || 2}
                  />
                );
                break;
              default:
                element = (
                  <rect
                    x={layer.x}
                    y={layer.y}
                    width={layer.width}
                    height={layer.height}
                    fill={layer.fill_color || "#6c63ff"}
                    stroke={layer.stroke_color || "transparent"}
                    strokeWidth={layer.stroke_width}
                    rx={4}
                  />
                );
            }

            return (
              <g {...commonProps}>
                {element}
                {isSelected && (
                  <rect
                    x={layer.x - 2}
                    y={layer.y - 2}
                    width={layer.width + 4}
                    height={layer.height + 4}
                    fill="none"
                    stroke="#6c63ff"
                    strokeWidth={2 / viewBox.zoom}
                    strokeDasharray={`${4 / viewBox.zoom}`}
                    pointerEvents="none"
                  />
                )}
              </g>
            );
          })}

          {/* Draw preview */}
          {drawPreview && (
            <rect
              x={drawPreview.x}
              y={drawPreview.y}
              width={drawPreview.w}
              height={drawPreview.h}
              fill="rgba(108, 99, 255, 0.15)"
              stroke="#6c63ff"
              strokeWidth={2 / viewBox.zoom}
              strokeDasharray={`${4 / viewBox.zoom}`}
              rx={drawPreview.type === "ellipse" ? 999 : 4}
              pointerEvents="none"
            />
          )}
        </g>
      </svg>

      {/* Zoom indicator */}
      <div className="absolute bottom-3 right-3 rounded-md bg-[#252525] border border-border px-2 py-1 text-[10px] text-muted-foreground">
        {Math.round(viewBox.zoom * 100)}%
      </div>
    </div>
  );
}
