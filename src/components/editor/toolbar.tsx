"use client";

import { 
  MousePointer2, 
  Square, 
  Circle, 
  Type, 
  Minus,
} from "lucide-react";

type Tool = "select" | "rectangle" | "ellipse" | "text" | "line";

const tools: { id: Tool; icon: typeof MousePointer2; label: string }[] = [
  { id: "select", icon: MousePointer2, label: "Select (V)" },
  { id: "rectangle", icon: Square, label: "Rectangle (R)" },
  { id: "ellipse", icon: Circle, label: "Ellipse (O)" },
  { id: "text", icon: Type, label: "Text (T)" },
  { id: "line", icon: Minus, label: "Line (L)" },
];

interface ToolbarProps {
  activeTool: Tool;
  onToolChange: (tool: Tool) => void;
}

export function Toolbar({ activeTool, onToolChange }: ToolbarProps) {
  return (
    <div className="flex h-10 shrink-0 items-center gap-1 border-b border-border bg-[#252525] px-3 animate-fade-in">
      {tools.map((tool) => (
        <button
          key={tool.id}
          onClick={() => onToolChange(tool.id)}
          title={tool.label}
          className={`flex h-7 w-7 items-center justify-center rounded transition-all duration-150 ${
            activeTool === tool.id
              ? "bg-[#3a3a3a] text-foreground scale-110"
              : "text-muted-foreground hover:bg-[#2c2c2c] hover:text-foreground active:scale-90"
          }`}
        >
          <tool.icon className="h-4 w-4" />
        </button>
      ))}
    </div>
  );
}
