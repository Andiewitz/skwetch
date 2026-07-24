"use client";

import { useState, useEffect, useCallback } from "react";
import { WorkspaceView } from "@/components/workspace";
import { EditorView } from "@/components/editor/editor-layout";
import { workspaceService } from "@/services/workspace";

type View =
  | { type: "loading" }
  | { type: "create-workspace" }
  | { type: "workspace" }
  | { type: "editor"; designId: string };

export default function Home() {
  const [view, setView] = useState<View>({ type: "loading" });

  useEffect(() => {
    workspaceService
      .list()
      .then((list) => {
        if (list.length === 0) {
          setView({ type: "create-workspace" });
        } else {
          setView({ type: "workspace" });
        }
      })
      .catch(() => setView({ type: "create-workspace" }));
  }, []);

  const handleWorkspaceCreated = useCallback(() => {
    setView({ type: "workspace" });
  }, []);

  const handleOpenDesign = useCallback((designId: string) => {
    setView({ type: "editor", designId });
  }, []);

  const handleBackToWorkspace = useCallback(() => {
    setView({ type: "workspace" });
  }, []);

  if (view.type === "loading") {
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

  if (view.type === "create-workspace") {
    return <CreateWorkspace onComplete={handleWorkspaceCreated} />;
  }

  if (view.type === "editor") {
    return (
      <EditorView designId={view.designId} onBack={handleBackToWorkspace} />
    );
  }

  return <WorkspaceView onOpenDesign={handleOpenDesign} />;
}

function CreateWorkspace({ onComplete }: { onComplete: () => void }) {
  const [name, setName] = useState("");
  const [loading, setLoading] = useState(false);

  const handleCreate = async () => {
    if (!name.trim()) return;
    setLoading(true);
    try {
      await workspaceService.create({ name: name.trim() });
      onComplete();
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex h-screen items-center justify-center bg-background">
      <div className="w-full max-w-[400px] px-6">
        <div className="mb-10 flex flex-col items-center text-center">
          <div className="mb-5 flex h-12 w-12 items-center justify-center rounded-xl bg-[#6c63ff]">
            <span className="font-[family-name:var(--font-jakarta)] text-lg font-bold text-white">
              S
            </span>
          </div>
          <h1 className="font-[family-name:var(--font-jakarta)] text-xl font-bold text-foreground">
            Create a workspace
          </h1>
          <p className="mt-2 text-sm text-muted-foreground">
            Workspaces organize your projects and designs.
          </p>
        </div>
        <div className="space-y-4">
          <input
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && handleCreate()}
            placeholder="Workspace name"
            autoFocus
            className="w-full rounded-lg border border-border bg-card px-3.5 py-2.5 text-sm text-foreground outline-none placeholder:text-muted-foreground focus:border-[#6c63ff]"
          />
          <button
            onClick={handleCreate}
            disabled={!name.trim() || loading}
            className="w-full rounded-lg bg-[#6c63ff] py-2.5 text-sm font-medium text-white hover:bg-[#5a54e6] disabled:opacity-50"
          >
            {loading ? "Creating..." : "Create workspace"}
          </button>
        </div>
      </div>
    </div>
  );
}
