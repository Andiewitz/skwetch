"use client";

import type { Layer } from "@/types/database";

interface PropertiesPanelProps {
  layer: Layer | null;
  onUpdate: (updates: Partial<Layer>) => void;
}

export function PropertiesPanel({ layer, onUpdate }: PropertiesPanelProps) {
  if (!layer) {
    return (
      <aside className="flex w-[240px] shrink-0 flex-col border-l border-border bg-[#252525]">
        <div className="flex items-center border-b border-border px-3 py-2">
          <span className="text-xs font-medium text-foreground">Properties</span>
        </div>
        <div className="flex flex-1 items-center justify-center">
          <p className="text-[11px] text-muted-foreground">Select a layer</p>
        </div>
      </aside>
    );
  }

  return (
    <aside className="flex w-[240px] shrink-0 flex-col border-l border-border bg-[#252525]">
      <div className="flex items-center border-b border-border px-3 py-2">
        <span className="text-xs font-medium text-foreground">Properties</span>
        <span className="ml-2 text-[10px] text-muted-foreground">{layer.name}</span>
      </div>

      <div className="flex-1 overflow-y-auto px-3 py-3 space-y-4">
        {/* Position */}
        <Section title="Position">
          <div className="grid grid-cols-2 gap-2">
            <NumberField
              label="X"
              value={layer.x}
              onChange={(v) => onUpdate({ x: v })}
            />
            <NumberField
              label="Y"
              value={layer.y}
              onChange={(v) => onUpdate({ y: v })}
            />
          </div>
        </Section>

        {/* Size */}
        <Section title="Size">
          <div className="grid grid-cols-2 gap-2">
            <NumberField
              label="W"
              value={layer.width}
              onChange={(v) => onUpdate({ width: v })}
            />
            <NumberField
              label="H"
              value={layer.height}
              onChange={(v) => onUpdate({ height: v })}
            />
          </div>
        </Section>

        {/* Rotation */}
        <Section title="Rotation">
          <NumberField
            label="°"
            value={layer.rotation}
            onChange={(v) => onUpdate({ rotation: v })}
          />
        </Section>

        {/* Appearance */}
        <Section title="Appearance">
          <div className="space-y-2">
            <div className="flex items-center gap-2">
              <label className="w-12 text-[10px] text-muted-foreground">Fill</label>
              <input
                type="color"
                value={layer.fill_color || "#6c63ff"}
                onChange={(e) => onUpdate({ fill_color: e.target.value })}
                className="h-6 w-6 cursor-pointer rounded border border-border bg-transparent transition-transform duration-150 hover:scale-110"
              />
              <span className="text-[10px] text-muted-foreground">
                {layer.fill_color || "none"}
              </span>
            </div>
            <div className="flex items-center gap-2">
              <label className="w-12 text-[10px] text-muted-foreground">Stroke</label>
              <input
                type="color"
                value={layer.stroke_color || "#000000"}
                onChange={(e) => onUpdate({ stroke_color: e.target.value })}
                className="h-6 w-6 cursor-pointer rounded border border-border bg-transparent"
              />
              <NumberField
                label=""
                value={layer.stroke_width}
                onChange={(v) => onUpdate({ stroke_width: v })}
                small
              />
            </div>
            <div className="flex items-center gap-2">
              <label className="w-12 text-[10px] text-muted-foreground">Opacity</label>
              <input
                type="range"
                min="0"
                max="1"
                step="0.01"
                value={layer.opacity}
                onChange={(e) => onUpdate({ opacity: parseFloat(e.target.value) })}
                className="flex-1 accent-[#6c63ff] transition-all duration-150"
              />
              <span className="w-8 text-right text-[10px] text-muted-foreground">
                {Math.round(layer.opacity * 100)}%
              </span>
            </div>
          </div>
        </Section>
      </div>
    </aside>
  );
}

function Section({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) {
  return (
    <div>
      <p className="mb-1.5 text-[10px] font-medium uppercase tracking-wider text-muted-foreground">
        {title}
      </p>
      {children}
    </div>
  );
}

function NumberField({
  label,
  value,
  onChange,
  small,
}: {
  label: string;
  value: number;
  onChange: (v: number) => void;
  small?: boolean;
}) {
  return (
    <div className={`flex items-center gap-1.5 ${small ? "" : ""}`}>
      {label && (
        <label className="text-[10px] text-muted-foreground">{label}</label>
      )}
      <input
        type="number"
        value={Math.round(value * 100) / 100}
        onChange={(e) => onChange(parseFloat(e.target.value) || 0)}
        className={`w-full rounded border border-border bg-background px-2 py-1 text-xs text-foreground outline-none focus:border-[#6c63ff] transition-colors duration-150 ${
          small ? "py-0.5" : ""
        }`}
      />
    </div>
  );
}
