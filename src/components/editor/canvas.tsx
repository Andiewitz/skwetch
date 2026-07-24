"use client";

import { useCallback, useMemo } from "react";
import {
  ReactFlow,
  Background,
  Controls,
  type Node,
  type Edge,
  type OnNodesChange,
  applyNodeChanges,
  BackgroundVariant,
  Handle,
  Position,
} from "@xyflow/react";
import "@xyflow/react/dist/style.css";
import type { Layer } from "@/types/database";

interface CanvasProps {
  layers: Layer[];
  selectedLayerId: string | null;
  onSelectLayer: (id: string | null) => void;
  onNodeDragStop: (id: string, x: number, y: number) => void;
}

function LayerNode({ data }: { data: Record<string, unknown> }) {
  const layer = data.layer as Layer;
  const isSelected = data.isSelected as boolean;

  const style: React.CSSProperties = {
    width: layer.width,
    height: layer.height,
    opacity: layer.opacity,
    transform: `rotate(${layer.rotation}deg)`,
    borderRadius: layer.layer_type === "ellipse" ? "50%" : layer.layer_type === "text" ? "4px" : "4px",
    border: `${layer.stroke_width || 0}px solid ${layer.stroke_color || "transparent"}`,
    background: layer.fill_color || "#6c63ff",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    fontSize: 14,
    color: "#fff",
    fontFamily: "sans-serif",
    cursor: "move",
    boxShadow: isSelected ? "0 0 0 2px #6c63ff" : "none",
  };

  if (layer.layer_type === "line") {
    return (
      <div
        style={{
          width: layer.width,
          height: 2,
          background: layer.stroke_color || "#000",
          opacity: layer.opacity,
          transform: `rotate(${layer.rotation}deg)`,
          cursor: "move",
          boxShadow: isSelected ? "0 0 0 2px #6c63ff" : "none",
        }}
      >
        <Handle type="source" position={Position.Right} />
        <Handle type="target" position={Position.Left} />
      </div>
    );
  }

  return (
    <div style={style}>
      {layer.layer_type === "text" && layer.name}
      <Handle type="source" position={Position.Bottom} />
      <Handle type="target" position={Position.Top} />
    </div>
  );
}

const nodeTypes = { layerNode: LayerNode };

export function Canvas({
  layers,
  selectedLayerId,
  onSelectLayer,
  onNodeDragStop,
}: CanvasProps) {
  const nodes: Node[] = useMemo(
    () =>
      layers
        .filter((l) => l.visible)
        .map((layer) => ({
          id: layer.id,
          type: "layerNode",
          position: { x: layer.x, y: layer.y },
          data: { layer, isSelected: layer.id === selectedLayerId },
          selected: layer.id === selectedLayerId,
        })),
    [layers, selectedLayerId]
  );

  const edges: Edge[] = useMemo(() => [], []);

  const onNodesChange: OnNodesChange = useCallback(
    (changes) => {
      for (const change of changes) {
        if (change.type === "position" && change.position && !change.dragging) {
          onNodeDragStop(change.id, change.position.x, change.position.y);
        }
      }
    },
    [onNodeDragStop]
  );

  const handleNodeClick = useCallback(
    (_: React.MouseEvent, node: Node) => {
      onSelectLayer(node.id);
    },
    [onSelectLayer]
  );

  const handlePaneClick = useCallback(() => {
    onSelectLayer(null);
  }, [onSelectLayer]);

  return (
    <div className="flex-1 bg-[#1a1a1a]">
      <ReactFlow
        nodes={nodes}
        edges={edges}
        onNodesChange={onNodesChange}
        onNodeClick={handleNodeClick}
        onPaneClick={handlePaneClick}
        nodeTypes={nodeTypes}
        fitView
        snapToGrid
        snapGrid={[10, 10]}
        defaultEdgeOptions={{ type: "smoothstep" }}
        proOptions={{ hideAttribution: true }}
      >
        <Background variant={BackgroundVariant.Dots} gap={50} size={1} color="#2a2a2a" />
        <Controls
          showInteractive={false}
          className="!bg-[#252525] !border-border !rounded-lg !shadow-lg"
        />
      </ReactFlow>
    </div>
  );
}
